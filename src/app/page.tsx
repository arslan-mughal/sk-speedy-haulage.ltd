import { HeroSection } from "@/presentation/components/home/hero-section";
import { TrustBar } from "@/presentation/components/home/trust-bar";
import { HowItWorksSection } from "@/presentation/components/home/how-it-works-section";
import { ServicesPreviewSection } from "@/presentation/components/home/services-preview-section";
import { AreasTeaserSection } from "@/presentation/components/home/areas-teaser-section";
import { TestimonialsSection } from "@/presentation/components/marketing/testimonials-section";
import { CtaBand } from "@/presentation/components/marketing/cta-band";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustBar />
      <HowItWorksSection />
      <ServicesPreviewSection />
      <TestimonialsSection className="bg-cargo-dim/50" />
      <AreasTeaserSection />
      <CtaBand />
    </>
  );
}
