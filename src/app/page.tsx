import { PageTransition } from "@/components/PageTransition";
import { About } from "@/components/home/About";
import { Achievements } from "@/components/home/Achievements";
import { EducationSection } from "@/components/home/EducationSection";
import { ExperienceTimeline } from "@/components/home/ExperienceTimeline";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { Hero } from "@/components/home/Hero";
import { ProductionSupport } from "@/components/home/ProductionSupport";
import { getPortrait } from "@/lib/portrait";

// Contact lives in the site-wide footer (src/components/SiteFooter.tsx).
export default function HomePage() {
  return (
    <PageTransition>
      <Hero portrait={getPortrait()} />
      <About />
      <ExperienceTimeline />
      <ProductionSupport />
      <EducationSection />
      <Achievements />
      <FeaturedProjects />
    </PageTransition>
  );
}
