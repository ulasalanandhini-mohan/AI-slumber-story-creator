import { SiteHeader } from "@/components/SiteHeader";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Features } from "@/components/landing/Features";
import { StoryPreview } from "@/components/landing/StoryPreview";
import { Pricing } from "@/components/landing/Pricing";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <StoryPreview />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
