import { useEffect, useRef, useState } from 'react';
import { CLIENT_WEBSITES } from '../data/portfolio';
import { WorksWheel, type WorksWheelItem } from './ui/works-wheel';

const CLIENT_WHEEL_ITEMS: WorksWheelItem[] = CLIENT_WEBSITES.map((site) => ({
  title: site.name,
  meta: `${site.category} · ${site.displayUrl}`,
  image: site.previewImage,
  href: site.url,
}));

export function ClientWork() {
  const runwayRef = useRef<HTMLElement>(null);
  const totalStops = CLIENT_WHEEL_ITEMS.length;
  const [turnValue, setTurnValue] = useState(0);

  // Pin ClientWork in a sticky scroll runway so scrolling opens the ring into the enlarged drum card by card
  useEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    let raf = 0;

    const syncFromScroll = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      const next = progress * totalStops;
      setTurnValue((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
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
  }, [totalStops]);

  const handleRequestTurn = (nextTurn: number) => {
    const el = runwayRef.current;
    if (!el) return;
    const travel = Math.max(1, el.offsetHeight - window.innerHeight);
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    const progress = Math.min(1, Math.max(0, nextTurn / totalStops));
    window.scrollTo({ top: docTop + progress * travel, behavior: 'smooth' });
  };

  return (
    <section
      id="client-work"
      ref={runwayRef}
      aria-label="Client Work"
      className="relative w-full bg-transparent text-[#1B1916]"
      style={{ height: `${(totalStops + 1) * 65}svh` }}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="pointer-events-none absolute top-6 sm:top-8 left-[4vw] z-20 flex flex-col gap-1 max-w-[82vw] sm:max-w-[48vw] lg:max-w-[34vw]">
          <h2 className="font-display font-bold uppercase tracking-[-0.025em] leading-[1.02] text-2xl sm:text-4xl lg:text-5xl text-[#1B1916]">
            CLIENT WORK.
          </h2>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#645E53]">
            Scroll to Reveal · Click Card to Open Website
          </p>
        </div>

        <WorksWheel
          items={CLIENT_WHEEL_ITEMS}
          label="WORKS '26"
          action="Visit Site"
          turnValue={turnValue}
          onRequestTurn={handleRequestTurn}
        />
      </div>
    </section>
  );
}
