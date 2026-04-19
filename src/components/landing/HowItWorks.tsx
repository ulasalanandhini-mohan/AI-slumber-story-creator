import { Pencil, Sparkles, Headphones } from "lucide-react";

const steps = [
  {
    icon: Pencil,
    title: "Tell us about your night",
    desc: "Add your child's name, age, interests, and what made today special. Upload a family photo or two.",
  },
  {
    icon: Sparkles,
    title: "AI weaves the magic",
    desc: "DreamNest crafts a unique 3–5 minute story starring your child, family, and pets — every single night.",
  },
  {
    icon: Headphones,
    title: "Press play, drift away",
    desc: "Choose Gentle Mom, Storyteller, or Grandma. Lights off, voices on, sweet dreams begin.",
  },
];

export const HowItWorks = () => (
  <section id="how" className="relative py-28">
    <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">How it works</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl">A new bedtime ritual in three quiet steps.</h2>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <div
            key={s.title}
            className="group relative rounded-3xl border border-border bg-card-glass p-8 transition-smooth hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/30 to-lavender/20 text-primary-glow">
                <s.icon className="h-5 w-5" />
              </span>
              <span className="font-display text-3xl text-muted-foreground">0{i + 1}</span>
            </div>
            <h3 className="font-display text-2xl">{s.title}</h3>
            <p className="mt-3 text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
