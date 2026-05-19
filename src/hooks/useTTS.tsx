import { useCallback, useEffect, useRef, useState } from "react";

const LANG_MAP: Record<string, string> = {
  English: "en-US",
  Telugu: "te-IN",
  Tamil: "ta-IN",
  Hindi: "hi-IN",
  Malayalam: "ml-IN",
  Kannada: "kn-IN",
};

export type TTSStatus = "idle" | "loading" | "playing" | "paused";

export function useTTS() {
  const [status, setStatus] = useState<TTSStatus>("idle");
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const pickVoice = useCallback(
    (langCode: string) => {
      const base = langCode.split("-")[0];
      return (
        voices.find((v) => v.lang === langCode) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(base)) ||
        null
      );
    },
    [voices]
  );

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    utterRef.current = null;
    setStatus("idle");
  }, []);

  const play = useCallback(
    (text: string, language: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        return { ok: false, reason: "unsupported" as const };
      }
      window.speechSynthesis.cancel();

      const langCode = LANG_MAP[language] ?? "en-US";
      // Build utterance synchronously in user gesture
      const u = new SpeechSynthesisUtterance(text);
      u.lang = langCode;
      u.rate = 0.85;
      u.pitch = 1;
      u.volume = 1;
      const v = pickVoice(langCode);
      if (v) u.voice = v;

      u.onstart = () => setStatus("playing");
      u.onend = () => {
        utterRef.current = null;
        setStatus("idle");
      };
      u.onerror = () => {
        utterRef.current = null;
        setStatus("idle");
      };

      utterRef.current = u;
      setStatus("loading");
      window.speechSynthesis.speak(u);

      return {
        ok: true as const,
        hasVoice: !!v,
        langCode,
      };
    },
    [pickVoice]
  );

  const pause = useCallback(() => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.resume();
    setStatus("playing");
  }, []);

  return { status, play, pause, resume, stop, voices, pickVoice };
}
