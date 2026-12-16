import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface FlipGalleryItem {
  title: string;
  url: string;
}

const DEFAULT_IMAGES: FlipGalleryItem[] = [
  {
    title: 'AI-Powered Phishing Detection System',
    url: '/projects/phishing-detection.jpg',
  },
  {
    title: 'AI-Powered Smart Blind Stick',
    url: '/projects/smart-blind-stick.jpg',
  },
  {
    title: 'Theatre Recording Detection & Security System',
    url: '/projects/theatre-security.jpg',
  },
];

const FLIP_SPEED = 750;
const flipTiming: KeyframeAnimationOptions = { duration: FLIP_SPEED, iterations: 1 };

const flipAnimationTop = [
  { transform: 'rotateX(0)' },
  { transform: 'rotateX(-90deg)' },
  { transform: 'rotateX(-90deg)' },
];
const flipAnimationBottom = [
  { transform: 'rotateX(90deg)' },
  { transform: 'rotateX(90deg)' },
  { transform: 'rotateX(0)' },
];

const flipAnimationTopReverse = [
  { transform: 'rotateX(-90deg)' },
  { transform: 'rotateX(-90deg)' },
  { transform: 'rotateX(0)' },
];
const flipAnimationBottomReverse = [
  { transform: 'rotateX(0)' },
  { transform: 'rotateX(90deg)' },
  { transform: 'rotateX(90deg)' },
];

export interface FlipGalleryProps {
  items?: FlipGalleryItem[];
}

export default function FlipGallery({ items = DEFAULT_IMAGES }: FlipGalleryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const uniteRef = useRef<HTMLDivElement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const safeItems = items.length > 0 ? items : DEFAULT_IMAGES;

  const setActiveImage = useCallback(
    (el: HTMLDivElement, idx: number) => {
      const target = safeItems[idx];
      if (!target) return;
      el.style.backgroundImage = `url('${target.url}')`;
    },
    [safeItems]
  );

  const setImageTitle = useCallback(
    (idx: number) => {
      const gallery = containerRef.current;
      const target = safeItems[idx];
      if (!gallery || !target) return;
      gallery.setAttribute('data-title', target.title);
      gallery.style.setProperty('--title-y', '0');
      gallery.style.setProperty('--title-opacity', '1');
    },
    [safeItems]
  );

  // Sync pixel-exact background size with full-bleed HD container
  useEffect(() => {
    const gallery = containerRef.current;
    if (!gallery) return;

    uniteRef.current = Array.from(gallery.querySelectorAll<HTMLDivElement>('.unite'));
    uniteRef.current.forEach((el) => setActiveImage(el, currentIndex));
    setImageTitle(currentIndex);

    const syncSize = () => {
      const w = gallery.offsetWidth;
      const h = gallery.offsetHeight;
      uniteRef.current.forEach((el) => {
        el.style.backgroundSize = `${w}px ${h}px`;
      });
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(gallery);
    return () => ro.disconnect();
  }, [currentIndex, setActiveImage, setImageTitle]);

  const updateGallery = (nextIndex: number, isReverse = false) => {
    const gallery = containerRef.current;
    if (!gallery) return;

    const topAnim = isReverse ? flipAnimationTopReverse : flipAnimationTop;
    const bottomAnim = isReverse ? flipAnimationBottomReverse : flipAnimationBottom;

    gallery.querySelector('.overlay-top')?.animate(topAnim, flipTiming);
    gallery.querySelector('.overlay-bottom')?.animate(bottomAnim, flipTiming);

    gallery.style.setProperty('--title-y', '-1rem');
    gallery.style.setProperty('--title-opacity', '0');
    gallery.setAttribute('data-title', '');

    uniteRef.current.forEach((el, idx) => {
      const delay =
        (isReverse && idx !== 1 && idx !== 2) || (!isReverse && (idx === 1 || idx === 2))
          ? FLIP_SPEED - 200
          : 0;

      window.setTimeout(() => setActiveImage(el, nextIndex), delay);
    });

    window.setTimeout(() => setImageTitle(nextIndex), FLIP_SPEED * 0.5);
  };

  const updateIndex = (increment: number) => {
    const newIndex = (currentIndex + increment + safeItems.length) % safeItems.length;
    const isReverse = increment < 0;
    setCurrentIndex(newIndex);
    updateGallery(newIndex, isReverse);
  };

  return (
    <div className="w-full min-h-[82vh] flex flex-col items-center justify-center bg-black text-white font-sans pb-16">
      <div className="relative w-full">
        {/* Full-bleed HD flip gallery */}
        <div
          id="flip-gallery"
          ref={containerRef}
          className="relative w-full h-[65vh] sm:h-[76vh] lg:h-[82vh] text-center"
          style={{ perspective: '1600px' }}
        >
          <div className="top unite bg-no-repeat" />
          <div className="bottom unite bg-no-repeat" />
          <div className="overlay-top unite bg-no-repeat" />
          <div className="overlay-bottom unite bg-no-repeat" />
        </div>

        {/* Navigation controls */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => updateIndex(-1)}
            title="Previous project"
            aria-label="Previous project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/80 hover:text-white hover:border-white hover:scale-110 transition cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => updateIndex(1)}
            title="Next project"
            aria-label="Next project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/80 hover:text-white hover:border-white hover:scale-110 transition cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <style>{`
        #flip-gallery::after {
          content: '';
          position: absolute;
          background-color: #000000;
          width: 100%;
          height: 3px;
          top: 50%;
          left: 0;
          transform: translateY(-50%);
          z-index: 4;
        }

        #flip-gallery::before {
          content: attr(data-title);
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.95rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          left: clamp(1.25rem, 4vw, 3rem);
          position: absolute;
          top: calc(100% + 1.35rem);
          line-height: 1.5;
          opacity: var(--title-opacity, 0);
          transform: translateY(var(--title-y, 0));
          transition: opacity 500ms ease-in-out, transform 500ms ease-in-out;
          pointer-events: none;
        }

        #flip-gallery > .unite {
          position: absolute;
          left: 0;
          width: 100%;
          height: 50%;
          overflow: hidden;
        }

        #flip-gallery .top,
        #flip-gallery .overlay-top {
          top: 0;
          transform-origin: bottom;
          background-position: top center;
        }

        #flip-gallery .bottom,
        #flip-gallery .overlay-bottom {
          bottom: 0;
          transform-origin: top;
          background-position: bottom center;
        }
      `}</style>
    </div>
  );
}
