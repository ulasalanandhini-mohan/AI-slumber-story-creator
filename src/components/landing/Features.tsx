import { BookHeart, Mic2, Camera, Library, ShieldCheck, Moon } from "lucide-react";

const features = [
  { icon: BookHeart, title: "Truly personalized", desc: "Stories starring your child's name, friends, pets, and today's tiny victories." },
  { icon: Mic2, title: "Three calming voices", desc: "Gentle Mom, Storyteller, or Grandma — pick the voice that lulls them best." },
  { icon: Camera, title: "Family characters", desc: "Upload photos and we transform parents, pets, and toys into story heroes." },
  { icon: Library, title: "Personal story library", desc: "Every story saved, replayable, and shareable. Build a memory book over time." },
  { icon: ShieldCheck, title: "Safe by design", desc: "Age-appropriate, soothing, never scary. Reviewed for kids 3–10." },
  { icon: Moon, title: "Screen-free bedtime", desc: "Audio-first experience designed to ease the transition into sleep." },
];

export const Features = () => (
  <section id="features" className="relative py-28">
    <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Features</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl">Everything you need for a magical bedtime.</h2>
      </div>

      <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="group rounded-3xl border border-border bg-card-glass p-7 transition-smooth hover:-translate-y-1 hover:border-primary/40"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary-glow">
              <f.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-display text-2xl">{f.title}</h3>
            <p className="mt-2 text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
