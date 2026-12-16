import { useEffect, useRef, useState } from 'react';
import { ENGINEERING_PROJECTS } from '../data/portfolio';
import StaircaseCarousel, { type StaircaseItem } from './ui/staircase-carousel';

const PROJECT_STAIRCASE_ITEMS: StaircaseItem[] = ENGINEERING_PROJECTS.map((project) => ({
  title: project.title,
  subtitle: project.domainTag,
  description: project.description,
  badge: project.recognition ?? project.technologies.slice(0, 3).join(' · '),
  src: project.image,
  alt: project.imageAlt,
}));

export function Projects() {
  const runwayRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = PROJECT_STAIRCASE_ITEMS.length;

  // Pin the StaircaseCarousel across a 560svh runway so scrolling reveals each of the 8 cards one by one
  useEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    let raf = 0;

    const syncFromScroll = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      const next = Math.min(total - 1, Math.max(0, Math.floor(progress * total * 0.999)));
      setActiveIndex((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [total]);

  const handleManualSelect = (nextIdx: number) => {
    setActiveIndex(nextIdx);
    const el = runwayRef.current;
    if (!el) return;
    const travel = Math.max(1, el.offsetHeight - window.innerHeight);
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY = docTop + ((nextIdx + 0.5) / total) * travel;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section
      id="projects"
      ref={runwayRef}
      aria-label="Selected Works"
      className="relative z-10 bg-transparent text-[#1B1916] border-t border-[#1B1916]/12"
      style={{ height: `${total * 70}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden">
        <div className="pointer-events-none z-20 shrink-0 px-[4vw] pt-6 sm:pt-8 pb-3">
          <h2 className="font-display font-bold uppercase tracking-[-0.025em] leading-[1.0] text-2xl sm:text-4xl lg:text-5xl text-[#1B1916]">
            SELECTED WORKS.
          </h2>
        </div>

        <div className="relative flex-1 min-h-0 w-full">
          <StaircaseCarousel
            items={PROJECT_STAIRCASE_ITEMS}
            height="100%"
            slideWidth="min(82vw, max(38vw, 290px))"
            aspectRatio="4/3"
            step={0.94}
            inactiveScale={0.76}
            radius={16}
            titleSize="clamp(26px, 2.75vw, 44px)"
            background="transparent"
            color="#1B1916"
            index={activeIndex}
            onIndexChange={handleManualSelect}
            ariaLabel="Selected Works"
          />
        </div>
      </div>
    </section>
  );
}
