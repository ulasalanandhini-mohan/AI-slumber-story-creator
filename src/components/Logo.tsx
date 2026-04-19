import { Moon, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export const Logo = ({ to = "/" }: { to?: string }) => (
  <Link to={to} className="group flex items-center gap-2">
    <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-glow shadow-glow">
      <Moon className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
      <Sparkles className="absolute -right-1 -top-1 h-3 w-3 text-accent animate-twinkle" />
    </span>
    <span className="font-display text-2xl tracking-tight">DreamNest</span>
  </Link>
);
