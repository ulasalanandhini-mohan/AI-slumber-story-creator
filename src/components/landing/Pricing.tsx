import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const tiers = [
  {
    name: "Stardust",
    price: "Free",
    period: "forever",
    desc: "Perfect to try a few magical nights.",
    features: ["3 stories per month", "1 child profile", "Gentle Mom voice", "Story library"],
    cta: "Start free",
    variant: "glass" as const,
  },
  {
    name: "Moonlit",
    price: "$9",
    period: "/month",
    desc: "Most loved by bedtime families.",
    features: ["Unlimited stories", "Up to 3 child profiles", "All 3 voices", "Family photo characters", "Save & share library"],
    cta: "Begin tonight",
    variant: "hero" as const,
    featured: true,
  },
  {
    name: "Constellation",
    price: "$19",
    period: "/month",
    desc: "For grandparents, siblings & sitters.",
    features: ["Everything in Moonlit", "Up to 6 profiles", "Multi-account sharing", "Early access to new voices"],
    cta: "Choose Constellation",
    variant: "glass" as const,
  },
];

export const Pricing = () => (
  <section id="pricing" className="relative py-28">
    <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Pricing</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl">Simple plans for every bedtime.</h2>
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={`relative flex flex-col rounded-3xl border p-8 transition-smooth ${
              t.featured
                ? "border-primary/60 bg-gradient-to-b from-primary/15 to-card-glass shadow-glow lg:-translate-y-2"
                : "border-border bg-card-glass hover:-translate-y-1 hover:border-primary/40"
            }`}
          >
            {t.featured && (
              <span className="absolute -top-3 right-6 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                Most loved
              </span>
            )}
            <h3 className="font-display text-3xl">{t.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="font-display text-5xl">{t.price}</span>
              <span className="text-muted-foreground">{t.period}</span>
            </div>
            <ul className="mt-7 space-y-3 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-accent" />
                  <span className="text-foreground/90">{f}</span>
                </li>
              ))}
            </ul>
            <Button asChild variant={t.variant} size="lg" className="mt-8 w-full">
              <Link to="/auth?mode=signup">{t.cta}</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  </section>
);
