import { ContactFooter } from "@/components/contact-footer";
import { EventTracker } from "@/components/event-tracker";
import { ExperienceSection } from "@/components/experience-section";
import { HeroSection } from "@/components/hero-section";
import { ProjectsSection } from "@/components/projects-section";
import { SiteHeader } from "@/components/site-header";
import { StackSection } from "@/components/stack-section";

export default function Home() {
  return (
    <>
      <EventTracker />
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <ExperienceSection />
        <ProjectsSection />
        <StackSection />
      </main>
      <ContactFooter />
    </>
  );
}
