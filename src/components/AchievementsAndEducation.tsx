import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Lock } from 'lucide-react';
import CylinderTunnelGallery, { type TunnelImage } from './ui/cylinder-tunnel-gallery';
import ScrollMorphHero, { type ScrollMorphCardItem } from './ui/scroll-morph-hero';
import { ZoomThrough, type ZoomPhoto } from './ui/zoom-through';

const ACHIEVEMENT_ZOOM_ITEMS: ZoomPhoto[] = [
  {
    src: '/achievements/innoclash-26-sdg-winner-ceremony.jpg',
    alt: "InnoClash '26 SDG Winner — 1st Prize International Hackathon Ceremony",
  },
  {
    src: '/achievements/alumni-appreciation-led-backdrop.jpg',
    alt: 'R. Sanjay Alumni Appreciation Award Backdrop',
  },
  {
    src: '/achievements/live-jury-product-demo.jpg',
    alt: 'Smart Panel Live Jury Demonstration',
  },
  {
    src: '/achievements/innoclash-26-first-prize-winner.jpg',
    alt: "InnoClash '26 1st Prize Winner Trophy and Cheque",
  },
  {
    src: '/achievements/technical-pitch-qa-session.jpg',
    alt: 'Technical Pitch and Live Q&A Presentation',
  },
  {
    src: '/achievements/hackathon-booth-showcase.jpg',
    alt: 'Hackathon Expo Booth Project Demonstration',
  },
  {
    src: '/achievements/plaque-portrait-alumni-mentor.jpg',
    alt: 'Token of Gratitude Plaque Portrait',
  },
  {
    src: '/achievements/annual-day-stage-award-01.jpg',
    alt: 'Annual Day Alumni Honor Presentation',
  },
  {
    src: '/achievements/annual-day-stage-award-02.jpg',
    alt: 'Annual Day Stage Recognition Moment',
  },
  {
    src: '/achievements/annual-day-stage-award-03.jpg',
    alt: 'Alumni Honor With School Leadership',
  },
  {
    src: '/achievements/auditorium-reception-guests-01.jpg',
    alt: 'Annual Gala Reception With Dignitaries',
  },
  {
    src: '/achievements/annual-day-stage-duo.jpg',
    alt: 'Alumni Felicitation Stage Recognition',
  },
  {
    src: '/achievements/annual-day-stage-group-01.jpg',
    alt: 'Faculty & Alumni Award Stage Group',
  },
];

const ACHIEVEMENT_TILES: TunnelImage[] = [
  { src: '/achievements/innoclash-26-first-prize-winner.jpg', alt: "InnoClash '26 SDG Winner — 1st Prize Cheque & Trophy" },
  { src: '/achievements/alumni-appreciation-led-backdrop.jpg', alt: 'R. Sanjay Alumni Appreciation Award Backdrop' },
  { src: '/achievements/live-jury-product-demo.jpg', alt: 'Smart Panel Live Jury Demonstration' },
  { src: '/achievements/technical-pitch-qa-session.jpg', alt: 'Technical Pitch & Live Q&A Presentation' },
  { src: '/achievements/hackathon-booth-showcase.jpg', alt: 'Hackathon Expo Booth Project Demonstration' },
  { src: '/achievements/plaque-portrait-alumni-mentor.jpg', alt: 'Token of Gratitude Plaque Celebration' },
  { src: '/achievements/annual-day-stage-award-01.jpg', alt: 'Annual Day Alumni Honor Presentation' },
  { src: '/achievements/auditorium-reception-guests-01.jpg', alt: 'Annual Gala Reception With Dignitaries' },
];

const MORPH_HERO_ITEMS: ScrollMorphCardItem[] = [
  { src: '/virtual-world/01-qa-session.jpg', title: 'Interactive Q&A Session', tag: 'Tech Talk' },
  { src: '/virtual-world/02-live-jury-demo.jpg', title: 'Live System Walkthrough', tag: 'Jury Demo' },
  { src: '/virtual-world/03-mentor-moment.jpg', title: 'Campus Mentor Moment', tag: 'Guidance' },
  { src: '/virtual-world/04-gala-reception.jpg', title: 'Annual Gala Reception', tag: 'Dignitaries' },
  { src: '/virtual-world/05-alumni-plaque.jpg', title: 'Alumni Appreciation', tag: 'Honor' },
  { src: '/virtual-world/06-annual-day-stage.jpg', title: 'Annual Day Main Stage', tag: 'Ceremony' },
  { src: '/virtual-world/07-gratitude-award.jpg', title: 'Token of Gratitude', tag: 'Milestone' },
  { src: '/virtual-world/08-faculty-felicitation.jpg', title: 'Faculty Felicitation', tag: 'Educators' },
  { src: '/achievements/innoclash-26-first-prize-winner.jpg', title: "InnoClash '26 Winner", tag: '1st Prize' },
  { src: '/achievements/innoclash-26-sdg-winner-ceremony.jpg', title: 'SDG Champion Stage', tag: 'Hackathon' },
  { src: '/achievements/hackathon-booth-showcase.jpg', title: 'Expo Booth Showcase', tag: 'Hardware' },
  { src: '/achievements/technical-pitch-qa-session.jpg', title: 'Technical Defense', tag: 'Pitch' },
  { src: '/achievements/live-jury-product-demo.jpg', title: 'Product Live Review', tag: 'Evaluation' },
  { src: '/achievements/plaque-portrait-alumni-mentor.jpg', title: 'Mentor Appreciation', tag: 'Campus' },
  { src: '/achievements/annual-day-stage-duo.jpg', title: 'Stage Recognition', tag: 'Alumni' },
  { src: '/achievements/annual-day-stage-group-01.jpg', title: 'Leadership Group', tag: 'Awards' },
  { src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=480&q=75&fm=webp', title: 'Embedded Hardware', tag: 'ESP32 · IoT' },
  { src: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=480&q=75&fm=webp', title: 'Cipher Security', tag: 'ML · Cyber' },
  { src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=480&q=75&fm=webp', title: 'Interface Craft', tag: 'React · TS' },
  { src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=480&q=75&fm=webp', title: 'System Engineering', tag: 'Full Stack' },
];

type AchievementsAndEducationProps = {
  tunnelUnlocked?: boolean;
  contactUnlocked?: boolean;
  onUnlockTunnel?: () => void;
  onUnlockContact?: () => void;
};

export function AchievementsAndEducation({
  tunnelUnlocked: _tunnelUnlocked = false,
  contactUnlocked = false,
  onUnlockTunnel,
  onUnlockContact,
}: AchievementsAndEducationProps) {
  const [pushSignal, setPushSignal] = useState(0);
  const [blinkKey, setBlinkKey] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [splashKey, setSplashKey] = useState(0);
  const [showContactSplash, setShowContactSplash] = useState(false);
  const [tunnelLocked, setTunnelLocked] = useState(false);
  const [tunnelActive, setTunnelActive] = useState(false);
  const [morphActive, setMorphActive] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      document.documentElement.style.overflowY = '';
      document.body.style.overflowY = '';
    };
  }, []);

  // Block manual document scroll while Tunnel Gallery is playing (ScrollMorphHero handles its own virtual wheel/touch scroll)
  useEffect(() => {
    if (!tunnelLocked || morphActive) return;
    const stopWheelOrTouch = (e: Event) => {
      e.preventDefault();
    };
    const stopKeys = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Space', ' ', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', stopWheelOrTouch, { passive: false, capture: true });
    window.addEventListener('touchmove', stopWheelOrTouch, { passive: false, capture: true });
    window.addEventListener('keydown', stopKeys, { capture: true });
    return () => {
      window.removeEventListener('wheel', stopWheelOrTouch, true);
      window.removeEventListener('touchmove', stopWheelOrTouch, true);
      window.removeEventListener('keydown', stopKeys, true);
    };
  }, [tunnelLocked, morphActive]);

  const setScrollLock = (locked: boolean) => {
    setTunnelLocked(locked);
    document.documentElement.style.overflowY = locked ? 'hidden' : '';
    document.body.style.overflowY = locked ? 'hidden' : '';
  };

  const pushToContact = () => {
    setShowContactSplash(true);
    setSplashKey((k) => k + 1);

    const tDoPush = window.setTimeout(() => {
      setTunnelActive(false);
      setMorphActive(false);
      onUnlockContact?.();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setScrollLock(false);
          document
            .getElementById('contact')
            ?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        });
      });
    }, 380);

    const tSplashDone = window.setTimeout(() => {
      setShowContactSplash(false);
    }, 1100);

    timersRef.current.push(tDoPush, tSplashDone);
  };

  const handleEnterVirtualWorld = () => {
    if (isBlinking || tunnelLocked || morphActive || showContactSplash) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    // Lock scroll as soon as user enters the Virtual Private World experience
    setScrollLock(true);
    setIsBlinking(true);
    setBlinkKey((k) => k + 1);

    // 1. At peak of blink (~240ms): open fullscreen locked tunnel gallery for 6 seconds
    const tEnterTunnel = window.setTimeout(() => {
      setMorphActive(false);
      setTunnelActive(true);
      onUnlockTunnel?.();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setPushSignal((n) => n + 1);
        });
      });
    }, 240);

    const tBlinkEnd = window.setTimeout(() => {
      setIsBlinking(false);
    }, 800);

    // 2. After tunnel plays for 6 seconds (~6240ms): transition into ScrollMorphHero
    const tEnterMorph = window.setTimeout(() => {
      setTunnelActive(false);
      setMorphActive(true);
    }, 6240);

    timersRef.current.push(tEnterTunnel, tBlinkEnd, tEnterMorph);
  };

  return (
    <section
      id="achievements"
      aria-label="Achievements"
      className="relative z-10 bg-transparent text-[#1B1916] border-t border-[#1B1916]/12"
    >
      {/* Blink Transition Shutter Overlay */}
      {isBlinking ? (
        <div
          key={blinkKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[150]"
        >
          <div className="virtual-blink-curtain absolute inset-0 bg-[#F3F2EC] origin-center" />
          <div className="virtual-blink-flash absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(27,25,22,0.22)_0%,rgba(216,212,199,0.4)_45%,transparent_75%)]" />
        </div>
      ) : null}

      {/* Small Contact Splash Screen Overlay Between Tunnel & Contact */}
      {showContactSplash ? (
        <div
          key={splashKey}
          aria-hidden="true"
          style={{ background: 'linear-gradient(90deg, #F3F2EC 23%, #D8D4C7 100%)' }}
          className="contact-splash-wrap pointer-events-none fixed inset-0 z-[160] flex flex-col items-center justify-center px-6 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#645E53]">
            OPENING DIRECT CHANNEL
          </p>
          <h3 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.03em] text-[#1B1916]">
            CONTACT.
          </h3>
          <div className="mt-6 h-[1px] w-44 sm:w-64 overflow-hidden bg-[#1B1916]/15">
            <div className="contact-splash-bar h-full w-full origin-left bg-[#1B1916]" />
          </div>
        </div>
      ) : null}

      {/* Achievements Zoom-Through Showcase */}
      <ZoomThrough
        items={ACHIEVEMENT_ZOOM_ITEMS}
        headline="MY ACHIEVEMENTS."
        length={2.4}
      >
        <div className="pointer-events-none flex size-full items-end bg-gradient-to-t from-black/90 via-black/45 to-black/25 px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
          <div className="w-full max-w-6xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-neutral-300">
              RECOGNITION &amp; MILESTONES
            </p>
            <h2 className="mt-2 font-display font-bold uppercase tracking-[-0.025em] leading-[1.02] text-3xl sm:text-5xl lg:text-6xl text-white">
              ACHIEVEMENTS.
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-white/20 pt-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  INTERNATIONAL HACKATHON
                </p>
                <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-white">
                  1st Prize — InnoClash &apos;26 SDG Winner
                </h3>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  INSTITUTIONAL HONOR
                </p>
                <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-white">
                  Alumni Appreciation Award
                </h3>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  INNOVATORS DAY
                </p>
                <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-white">
                  3rd Prize Hardware — Innovators Day
                </h3>
              </div>
            </div>
          </div>
        </div>
      </ZoomThrough>

      {/* Full-Screen Third Image Portal Gate — Scroll Locks Here Until User Clicks Button */}
      <div
        id="virtual-private-world-gate"
        className="relative w-full h-[100svh] min-h-screen overflow-hidden bg-[#F3F2EC]"
      >
        <button
          type="button"
          onClick={handleEnterVirtualWorld}
          aria-label="Click to unlock and enter Virtual Private World"
          className="group relative block size-full overflow-hidden bg-[#F3F2EC] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#1B1916]"
        >
          <img
            src="/achievements/virtual-private-world-gate.jpg"
            alt="Virtual Private World Portal"
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B1916]/85 via-transparent to-[#1B1916]/25" />
          <div className="absolute inset-x-0 bottom-10 sm:bottom-14 flex flex-col items-center gap-3.5 px-6">
            {!contactUnlocked ? (
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F3F2EC]/90">
                <Lock className="size-3.5" />
                TUNNEL LOCKED · CLICK TO ENTER VIRTUAL WORLD
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F3F2EC]/90">
                <Lock className="size-3.5" />
                TUNNEL LOCKED · CLICK BUTTON TO RE-ENTER
              </span>
            )}
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#F3F2EC] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#1B1916] shadow-2xl transition-transform duration-300 group-hover:scale-105">
              Virtual Private World
              <ArrowDownRight className="size-4" />
            </span>
          </div>
        </button>
      </div>

      {/* Tunnel Gallery — Strictly Button-Triggered Fullscreen Portal Overlay (Never Passively Exposed on Scroll Up or Scroll Down) */}
      {tunnelActive ? (
        <div
          id="achievements-tunnel"
          aria-label="Achievements Tunnel"
          className="fixed inset-0 z-[140] w-full bg-[#F3F2EC]"
        >
          <CylinderTunnelGallery
            images={ACHIEVEMENT_TILES}
            mode="auto"
            height="100svh"
            spin={1.4}
            pushSignal={pushSignal}
          />
        </div>
      ) : null}

      {/* ScrollMorphHero — Interactive Enlarged Scatter -> Line -> Circle -> Arch Transition Into Contact */}
      {morphActive ? (
        <div
          id="virtual-world-morph"
          aria-label="Scroll Morph Showcase"
          className="fixed inset-0 z-[145] h-[100svh] w-full"
        >
          <ScrollMorphHero
            items={MORPH_HERO_ITEMS}
            introTitle="Crafted through code, AI & hardware."
            arcHeading="Explore The Journey"
            arcDescription="Scroll through twenty milestones and live builds — advancing automatically into direct contact at completion."
            onComplete={pushToContact}
          />
        </div>
      ) : null}
    </section>
  );
}
