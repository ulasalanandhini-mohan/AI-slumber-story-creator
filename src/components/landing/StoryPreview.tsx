import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const StoryPreview = () => {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="preview" className="relative py-28">
      <div className="container">
        <div className="mx-auto grid max-w-5xl gap-10 rounded-[2rem] border border-border bg-card-glass p-8 md:p-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16 shadow-elegant">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Tonight's story</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Mia and the Moonlit Library</h2>
            <p className="mt-5 text-muted-foreground">
              "Mia tiptoed past the sleeping owls and into a library carved from moonlight. Every book she touched whispered her name, and each page turned into a small, glowing star…"
            </p>
            <div className="mt-7 flex items-center gap-4">
              <Button
                variant="hero"
                size="lg"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause sample" : "Play sample"}
              >
                {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Play sample"}
              </Button>
              <span className="text-sm text-muted-foreground">4:32 · Grandma voice</span>
            </div>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full bg-gradient-to-r from-primary via-primary-glow to-accent transition-all duration-[60s] ease-linear`}
                style={{ width: playing ? "100%" : "12%" }}
              />
            </div>
          </div>

          <div className="relative grid place-items-center">
            <div className="absolute h-56 w-56 rounded-full bg-primary/30 blur-3xl" />
            <div className="relative grid h-56 w-56 place-items-center rounded-full border border-border bg-gradient-to-br from-secondary to-background animate-glow-pulse">
              <div className="grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-glow shadow-glow">
                <span className="font-display text-6xl text-primary-foreground">✦</span>
              </div>
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">Generated for Mia, age 6 · loves space &amp; bunnies</p>
          </div>
        </div>
      </div>
    </section>
  );
};
