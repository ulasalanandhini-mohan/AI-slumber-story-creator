import { Logo } from "@/components/Logo";

export const Footer = () => (
  <footer className="border-t border-border/60 py-10">
    <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
      <Logo />
      <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} DreamNest. Sweet dreams, always.</p>
      <div className="flex gap-5 text-sm text-muted-foreground">
        <a href="#" className="hover:text-foreground">Privacy</a>
        <a href="#" className="hover:text-foreground">Terms</a>
        <a href="#" className="hover:text-foreground">Contact</a>
      </div>
    </div>
  </footer>
);
