import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Starfield } from "@/components/Starfield";

export const FinalCta = () => (
  <section className="relative py-28">
    <div className="container">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-gradient-to-br from-primary/20 via-secondary to-background p-10 text-center md:p-20 shadow-elegant">
        <Starfield density={40} />
        <div className="relative">
          <h2 className="mx-auto max-w-3xl font-display text-4xl md:text-6xl">
            Tonight, give them a story <span className="text-gradient-moon italic">made just for them</span>.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Your first DreamNest story is on us. Three minutes to set up, a lifetime of bedtime magic.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/auth?mode=signup">Create your first story</Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <a href="#preview">Hear a sample first</a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </section>
);
