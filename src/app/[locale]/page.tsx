
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

import Hero from "@/components/sections/hero";
import About from "@/components/sections/about";
import Skills from "@/components/sections/skills";
import Projects from "@/components/sections/projects";
import Education from "@/components/sections/education";
import Contact from "@/components/sections/contact";
import SkillsMarquee from "@/components/common/skills-marquee";
import ParticleSection from "@/components/common/particle-section";

export default function Home() {
  return (
    <main>
      <Navbar />

      <ParticleSection>
        <Hero />
      </ParticleSection>
      <SkillsMarquee />
      <ParticleSection>
        <About />
      </ParticleSection>

      <ParticleSection>
        <Skills />
      </ParticleSection>

      <ParticleSection>
        <Projects />
      </ParticleSection>

      <ParticleSection>
        <Education />
      </ParticleSection>

      <ParticleSection>
        <Contact />
      </ParticleSection>

      <Footer />
    </main>
  );
}
