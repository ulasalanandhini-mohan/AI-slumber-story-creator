import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/Logo";
import { Starfield } from "@/components/Starfield";
import { toast } from "sonner";
import { BookOpen, Loader2, LogOut, Mic2, Play, Save, Sparkles, Square, Upload, User as UserIcon, Pause } from "lucide-react";
import { useTTS } from "@/hooks/useTTS";

type Story = {
  id: string;
  title: string;
  content: string;
  voice_style: string;
  created_at: string;
};

const VOICES = [
  { id: "gentle_mom", label: "Gentle Mom", emoji: "🌸" },
  { id: "storyteller", label: "Storyteller", emoji: "🎭" },
  { id: "grandma", label: "Grandma", emoji: "👵" },
];

const LANGUAGES = ["English", "Telugu", "Tamil", "Hindi", "Malayalam", "Kannada", "Bengali"];

const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [childName, setChildName] = useState("");
  const [age, setAge] = useState<string>("5");
  const [interests, setInterests] = useState("");
  const [favoriteCharacter, setFavoriteCharacter] = useState("");
  const [todayActivity, setTodayActivity] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [voiceStyle, setVoiceStyle] = useState("gentle_mom");
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("");

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentStory, setCurrentStory] = useState<{ title: string; content: string } | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const tts = useTTS();

  useEffect(() => {
    if (!loading && !user) navigate("/auth", { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: profile }, { data: storyList }] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle(),
        supabase.from("stories").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      setDisplayName(profile?.display_name ?? "");
      setStories((storyList as Story[]) ?? []);
    })();
  }, [user]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const urls: string[] = [];
    Array.from(files).slice(0, 3).forEach((f) => urls.push(URL.createObjectURL(f)));
    setPhotos(urls);
    toast.success(`${urls.length} photo(s) added — characters ready!`);
  };

  const handleGenerate = async () => {
    if (!childName.trim()) {
      toast.error("Please add your child's name");
      return;
    }
    setGenerating(true);
    setCurrentStory(null);
    try {
      const { data, error } = await supabase.functions.invoke("generate-story", {
        body: {
          childName,
          age: Number(age) || 5,
          interests: interests || "adventures and imagination",
          favoriteCharacter: favoriteCharacter || "a brave dreamer",
          todayActivity: todayActivity || "a wonderful day",
          voiceStyle,
          language,
          theme,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setCurrentStory({ title: data.title, content: data.story });
      toast.success("Your story is ready ✨");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to generate story");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!currentStory || !user) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("stories")
        .insert({
          user_id: user.id,
          title: currentStory.title,
          content: currentStory.content,
          voice_style: voiceStyle,
          today_activity: todayActivity,
        })
        .select()
        .single();
      if (error) throw error;
      setStories((prev) => [data as Story, ...prev]);
      toast.success("Saved to your library");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const narrate = async (text: string, id: string | null) => {
    if (playingId === id && tts.status === "playing") {
      tts.pause();
      return;
    }
    if (playingId === id && tts.status === "paused") {
      tts.resume();
      return;
    }
    setPlayingId(id);
    const res = await tts.play(text, language);
    if (!res.ok) {
      toast.error(`Couldn't narrate in ${language}. ${res.error ?? ""}`.trim());
      setPlayingId(null);
    }
  };

  const stopNarration = () => {
    tts.stop();
    setPlayingId(null);
  };

  const handlePlayAudio = (id: string, content: string) => {
    narrate(content, id);
  };

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <Starfield density={50} />

      <header className="border-b border-border/60 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Logo to="/dashboard" />
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut /> Sign out
          </Button>
        </div>
      </header>

      <main className="container py-10">
        <div className="animate-fade-up">
          <p className="text-sm text-muted-foreground">Good evening{displayName ? `, ${displayName.split(" ")[0]}` : ""} 🌙</p>
          <h1 className="mt-1 font-display text-4xl md:text-5xl">Tonight's bedtime, made magical.</h1>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left: Story creation */}
          <div className="space-y-6">
            {/* Child profile */}
            <section className="rounded-3xl border border-border bg-card-glass p-7 shadow-elegant">
              <div className="mb-6 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary-glow">
                  <UserIcon className="h-4 w-4" />
                </span>
                <h2 className="font-display text-2xl">Child profile</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cname">Child name</Label>
                  <Input id="cname" value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="Mia" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cage">Age</Label>
                  <Input id="cage" type="number" min={2} max={12} value={age} onChange={(e) => setAge(e.target.value)} />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="ints">Interests</Label>
                  <Input id="ints" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Space, bunnies, dinosaurs…" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="fav">Favorite character</Label>
                  <Input id="fav" value={favoriteCharacter} onChange={(e) => setFavoriteCharacter(e.target.value)} placeholder="Luna the bunny" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="theme">Theme</Label>
                  <Input id="theme" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Friendship in a moonlit forest" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="act">Today's activity</Label>
                  <Textarea id="act" value={todayActivity} onChange={(e) => setTodayActivity(e.target.value)} placeholder="We went to the park and saw a butterfly…" rows={3} />
                </div>
              </div>

              {/* Photos */}
              <div className="mt-6">
                <Label>Family photos (optional)</Label>
                <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/30 px-4 py-6 text-sm text-muted-foreground transition-smooth hover:border-primary/60 hover:text-foreground">
                  <Upload className="h-4 w-4" />
                  <span>Upload up to 3 photos to bring family into the story</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                </label>
                {photos.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    {photos.map((p, i) => (
                      <img key={i} src={p} alt={`Family upload ${i + 1}`} className="h-16 w-16 rounded-xl object-cover ring-1 ring-border" />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Voice + Generate */}
            <section className="rounded-3xl border border-border bg-card-glass p-7 shadow-elegant">
              <div className="mb-6 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/20 text-accent">
                  <Mic2 className="h-4 w-4" />
                </span>
                <h2 className="font-display text-2xl">Voice style</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {VOICES.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVoiceStyle(v.id)}
                    className={`rounded-2xl border p-4 text-left transition-smooth ${
                      voiceStyle === v.id
                        ? "border-primary bg-primary/15 shadow-glow"
                        : "border-border bg-secondary/30 hover:border-primary/40"
                    }`}
                  >
                    <div className="text-2xl">{v.emoji}</div>
                    <div className="mt-2 font-medium">{v.label}</div>
                  </button>
                ))}
              </div>

              <div className="mt-7 space-y-1.5">
                <Label htmlFor="lang">Story language</Label>
                <select
                  id="lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              <Button variant="hero" size="xl" className="mt-4 w-full" onClick={handleGenerate} disabled={generating}>
                {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {generating ? "Weaving the magic…" : `Generate tonight's story in ${language}`}
              </Button>
            </section>

            {/* Current story */}
            {currentStory && (
              <section className="animate-fade-up rounded-3xl border border-primary/40 bg-gradient-to-b from-primary/10 to-card-glass p-7 shadow-glow">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-accent">Tonight's story</p>
                    <h3 className="mt-1 font-display text-3xl">{currentStory.title}</h3>
                  </div>
                  <Button variant="moonlight" size="sm" onClick={handleSave} disabled={saving}>
                    {saving ? <Loader2 className="animate-spin" /> : <Save />} Save
                  </Button>
                </div>
                <div className="mt-5 max-h-96 overflow-y-auto whitespace-pre-wrap text-foreground/90 leading-relaxed">
                  {currentStory.content}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {playingId === "current" && tts.status === "playing" ? (
                    <Button variant="glass" size="sm" onClick={() => narrate(currentStory.content, "current")}>
                      <Pause /> Pause
                    </Button>
                  ) : playingId === "current" && tts.status === "paused" ? (
                    <Button variant="glass" size="sm" onClick={() => narrate(currentStory.content, "current")}>
                      <Play /> Resume
                    </Button>
                  ) : (
                    <Button variant="glass" size="sm" onClick={() => narrate(currentStory.content, "current")} disabled={tts.status === "loading"}>
                      {tts.status === "loading" && playingId === "current" ? <Loader2 className="animate-spin" /> : <Play />}
                      Play audio
                    </Button>
                  )}
                  {playingId === "current" && (
                    <Button variant="ghost" size="sm" onClick={stopNarration}>
                      <Square /> Stop
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => tts.retry()}
                    disabled={tts.status === "loading"}
                    aria-label="Retry narration"
                  >
                    Retry
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {tts.status === "loading"
                      ? `Preparing ${language} voice…`
                      : `Narrated in ${language}${tts.engine === "cloud" ? " (cloud voice)" : ""}`}
                  </span>
                </div>
              </section>
            )}
          </div>

          {/* Right: Library */}
          <aside className="space-y-4">
            <div className="rounded-3xl border border-border bg-card-glass p-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-lavender/20 text-lavender">
                  <BookOpen className="h-4 w-4" />
                </span>
                <h2 className="font-display text-2xl">Story library</h2>
              </div>
              {stories.length === 0 ? (
                <p className="text-sm text-muted-foreground">No stories yet. Create your first one tonight ✨</p>
              ) : (
                <ul className="space-y-3">
                  {stories.map((s) => (
                    <li key={s.id} className="rounded-2xl border border-border bg-secondary/30 p-4 transition-smooth hover:border-primary/40">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate font-display text-lg">{s.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(s.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · {VOICES.find((v) => v.id === s.voice_style)?.label ?? "Voice"}
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(s.id, s.content)} aria-label="Play story">
                          {playingId === s.id ? <Pause /> : <Play />}
                        </Button>
                      </div>
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">Read</summary>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/85">{s.content}</p>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
