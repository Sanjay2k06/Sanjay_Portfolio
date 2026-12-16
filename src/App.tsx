import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Expertise } from './components/Expertise';
import { Projects } from './components/Projects';
import { ClientWork } from './components/ClientWork';
import { Testimonials } from './components/Testimonials';
import { AchievementsAndEducation } from './components/AchievementsAndEducation';
import { ContactAndFooter } from './components/ContactAndFooter';
import HeroToAboutMorph from './components/ui/hero-to-about-morph';
import SilkBlendBackdrop from './components/ui/silk-blend-background';
import { NAV_ITEMS } from './data/portfolio';

export function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [tunnelUnlocked, setTunnelUnlocked] = useState<boolean>(false);
  const [contactUnlocked, setContactUnlocked] = useState<boolean>(false);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tunnelUnlocked, contactUnlocked]);

  const handleExploreWork = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#F3F2EC] text-[#1B1916]">
        <SilkBlendBackdrop />
        <HeroToAboutMorph />
        <Navbar activeSection={activeSection} />
        <main className="relative z-10">
          <Hero onExploreClick={handleExploreWork} />
          <About />
          <Expertise />
          <Projects />
          <ClientWork />
          <Testimonials />
          <AchievementsAndEducation
            tunnelUnlocked={tunnelUnlocked}
            contactUnlocked={contactUnlocked}
            onUnlockTunnel={() => setTunnelUnlocked(true)}
            onUnlockContact={() => setContactUnlocked(true)}
          />
        </main>
        {contactUnlocked ? <ContactAndFooter /> : null}
      </div>
    </MotionConfig>
  );
}

export default App;
