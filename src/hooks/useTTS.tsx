import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const LANG_MAP: Record<string, string> = {
  English: "en-US",
  Telugu: "te-IN",
  Tamil: "ta-IN",
  Hindi: "hi-IN",
  Malayalam: "ml-IN",
  Kannada: "kn-IN",
  Bengali: "bn-IN",
};

export type TTSStatus = "idle" | "loading" | "playing" | "paused";
export type TTSEngine = "browser" | "cloud" | null;

export function useTTS() {
  const [status, setStatus] = useState<TTSStatus>("idle");
  const [engine, setEngine] = useState<TTSEngine>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastReqRef = useRef<{ text: string; language: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.cancel();
      audioRef.current?.pause();
    };
  }, []);

  const pickVoice = useCallback(
    (langCode: string) => {
      const base = langCode.split("-")[0];
      return (
        voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(base)) ||
        null
      );
    },
    [voices],
  );

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    utterRef.current = null;
    setStatus("idle");
    setEngine(null);
  }, []);

  const playCloud = useCallback(async (text: string, language: string) => {
    setStatus("loading");
    setEngine("cloud");
    try {
      const { data, error } = await supabase.functions.invoke("tts", {
        body: { text, language },
      });
      if (error) throw error;
      // supabase-js returns Blob for binary responses
      const blob =
        data instanceof Blob ? data : new Blob([data as ArrayBuffer], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onplay = () => setStatus("playing");
      audio.onpause = () => {
        if (!audio.ended) setStatus("paused");
      };
      audio.onended = () => {
        setStatus("idle");
        setEngine(null);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setStatus("idle");
        setEngine(null);
      };
      await audio.play();
      return { ok: true as const };
    } catch (e) {
      setStatus("idle");
      setEngine(null);
      return { ok: false as const, error: (e as Error).message };
    }
  }, []);

  const play = useCallback(
    async (text: string, language: string) => {
      lastReqRef.current = { text, language };
      // Stop any current playback
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      audioRef.current?.pause();
      audioRef.current = null;

      const langCode = LANG_MAP[language] ?? "en-US";
      const browserSupported =
        typeof window !== "undefined" && !!window.speechSynthesis;

      // Always try matching native voice first
      const voice = browserSupported ? pickVoice(langCode) : null;

      if (browserSupported && voice) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = langCode;
        u.voice = voice;
        u.rate = 0.9;
        u.pitch = 1;
        u.volume = 1;
        u.onstart = () => {
          setStatus("playing");
          setEngine("browser");
        };
        u.onend = () => {
          utterRef.current = null;
          setStatus("idle");
          setEngine(null);
        };
        u.onerror = async () => {
          // Browser failed mid-flight → try cloud
          utterRef.current = null;
          await playCloud(text, language);
        };
        utterRef.current = u;
        setStatus("loading");
        setEngine("browser");
        window.speechSynthesis.speak(u);
        return { ok: true as const, engine: "browser" as const, langCode };
      }

      // No native voice → cloud fallback
      const res = await playCloud(text, language);
      return res.ok
        ? { ok: true as const, engine: "cloud" as const, langCode }
        : { ok: false as const, error: res.error, langCode };
    },
    [pickVoice, playCloud],
  );

  const pause = useCallback(() => {
    if (engine === "browser" && window.speechSynthesis) {
      window.speechSynthesis.pause();
      setStatus("paused");
    } else if (engine === "cloud" && audioRef.current) {
      audioRef.current.pause();
      setStatus("paused");
    }
  }, [engine]);

  const resume = useCallback(() => {
    if (engine === "browser" && window.speechSynthesis) {
      window.speechSynthesis.resume();
      setStatus("playing");
    } else if (engine === "cloud" && audioRef.current) {
      audioRef.current.play();
      setStatus("playing");
    }
  }, [engine]);

  const retry = useCallback(() => {
    const last = lastReqRef.current;
    if (!last) return Promise.resolve({ ok: false as const });
    return play(last.text, last.language);
  }, [play]);

  return { status, engine, play, pause, resume, stop, retry, voices, pickVoice, LANG_MAP };
}
