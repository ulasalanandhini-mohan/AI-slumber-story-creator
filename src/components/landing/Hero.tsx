import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import heroImg from "@/assets/hero-dreamnest.jpg";
import { Starfield } from "@/components/Starfield";

export const Hero = () => (
  <section className="relative overflow-hidden pb-24 pt-36 md:pb-32 md:pt-44">
    <Starfield density={60} />
    <div className="absolute left-1/2 top-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[140px]" />

    <div className="container grid items-center gap-12 lg:grid-cols-2">
      <div className="animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card-glass px-4 py-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Personalized bedtime, powered by AI
        </span>
        <h1 className="mt-6 font-display text-5xl leading-[1.05] tracking-tight md:text-7xl">
          Bedtime stories from{" "}
          <span className="text-gradient-aurora italic">your child's</span>{" "}
          <span className="text-gradient-moon">world</span>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground md:text-xl">
          DreamNest weaves your little one's name, family, pets, and the day's adventures into magical bedtime stories — narrated in calming voices for a screen-free ritual you'll both treasure.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button asChild variant="hero" size="xl">
            <Link to="/auth?mode=signup">
              Start tonight free <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="glass" size="xl">
            <a href="#preview">Hear a sample</a>
          </Button>
        </div>
        <p className="mt-5 text-xs text-muted-foreground">
          No credit card · Story 1 free · Loved by 10,000+ families
        </p>
      </div>

      <div className="relative animate-fade-up" style={{ animationDelay: "120ms" }}>
        <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/30 via-lavender/20 to-accent/20 blur-2xl" />
        <div className="relative overflow-hidden rounded-[2rem] border border-border/60 shadow-elegant animate-float">
          <img
            src={heroImg}
            alt="Child sleeping under a glowing storybook with magical animals, stars, and family characters floating in a dreamy night sky"
            width={1024}
            height={1024}
            className="h-full w-full object-cover"
          />
        </div>
        {/* Floating chips */}
        <div className="absolute -left-4 top-10 hidden rounded-2xl border border-border bg-card-glass px-4 py-3 text-xs shadow-elegant md:block animate-float" style={{ animationDelay: "1s" }}>
          <div className="font-medium">🐰 Luna the bunny</div>
          <div className="text-muted-foreground">added to tonight's story</div>
        </div>
        <div className="absolute -right-4 bottom-12 hidden rounded-2xl border border-border bg-card-glass px-4 py-3 text-xs shadow-elegant md:block animate-float" style={{ animationDelay: "2s" }}>
          <div className="font-medium text-accent">🌙 4:32 of dreamy narration</div>
          <div className="text-muted-foreground">in Grandma's voice</div>
        </div>
      </div>
    </div>
  </section>
);
