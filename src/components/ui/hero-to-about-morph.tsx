'use client';

import { useEffect, useRef } from 'react';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export interface HeroToAboutMorphProps {
  heroCutoutSrc?: string;
  aboutCutoutSrc?: string;
}

/**
 * Scroll-driven portrait flight bridging the Hero's miniature right-side cutout
 * (`[data-hero-morph-start]`) into the About section's left-side background-free 4K HDR
 * portrait (`[data-about-morph-target]`), bending and expanding mid-flight into position.
 */
export function HeroToAboutMorph({
  heroCutoutSrc = '/hero/sanjay-beach-cutout.webp',
  aboutCutoutSrc = '/about/sanjay-hdr-cutout.webp',
}: HeroToAboutMorphProps) {
  const flyerRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLImageElement>(null);
  const aboutLayerRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const flyer = flyerRef.current;
    const heroImg = heroLayerRef.current;
    const aboutImg = aboutLayerRef.current;
    if (!flyer || !heroImg || !aboutImg) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const startEl = document.querySelector<HTMLElement>('[data-hero-morph-start]');
      const endEl = document.querySelector<HTMLElement>('[data-about-morph-target]');
      const aboutEl = document.getElementById('about');
      if (!startEl || !endEl) return;

      const endRect = endEl.getBoundingClientRect();
      const scrollY = window.scrollY;
      const aboutDocTop = aboutEl ? aboutEl.getBoundingClientRect().top + scrollY : endRect.top + scrollY - 220;
      // Dock cleanly right as the About section reaches the viewport top
      const dockScrollY = Math.max(160, aboutDocTop);

      const p = clamp01(scrollY / dockScrollY);

      if (p <= 0.004) {
        flyer.style.opacity = '0';
        flyer.style.visibility = 'hidden';
        startEl.style.opacity = '1';
        endEl.style.opacity = '0';
        return;
      }

      if (p >= 0.996) {
        flyer.style.opacity = '0';
        flyer.style.visibility = 'hidden';
        startEl.style.opacity = '0';
        endEl.style.opacity = '1';
        return;
      }

      const startRectRaw = startEl.getBoundingClientRect();
      const startLeft = startRectRaw.left;
      const startTop = startRectRaw.top + scrollY;
      const startW = startRectRaw.width;
      const startH = startRectRaw.height;

      const e = easeInOut(p);
      const arc = Math.sin(p * Math.PI);
      const isDesktop = window.innerWidth >= 768;

      const curW = lerp(startW, endRect.width, e);
      const curH = lerp(startH, endRect.height, e);
      // Curve upward & left across mid-viewport so the bending, expanding portrait stays centered while flying
      const bendX = isDesktop ? -arc * Math.min(180, window.innerWidth * 0.12) : -arc * 24;
      const bendY = -arc * Math.min(340, window.innerHeight * 0.36);
      const curLeft = lerp(startLeft, endRect.left, e) + bendX;
      const curTop = lerp(startTop, endRect.top, e) + bendY;

      // Dynamic 3D bend & tilt peaking mid-flight (cleanly swaps Hero -> About portrait mid-arc)
      const rotZ = -arc * (isDesktop ? 12 : 6);
      const rotY = -arc * (isDesktop ? 32 : 18);
      const rotX = arc * 9;
      const skewX = -arc * (isDesktop ? 3.5 : 1.5);

      const aboutAlpha = smoothstep(0.45, 0.55, p);

      startEl.style.opacity = '0';
      endEl.style.opacity = '0';

      flyer.style.visibility = 'visible';
      flyer.style.opacity = '1';
      flyer.style.width = `${curW.toFixed(1)}px`;
      flyer.style.height = `${curH.toFixed(1)}px`;
      flyer.style.transform = `translate3d(${curLeft.toFixed(1)}px, ${curTop.toFixed(
        1
      )}px, 0) perspective(1100px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(
        2
      )}deg) rotateX(${rotX.toFixed(2)}deg) skewX(${skewX.toFixed(2)}deg)`;

      heroImg.style.opacity = (1 - aboutAlpha).toFixed(3);
      aboutImg.style.opacity = aboutAlpha.toFixed(3);
    };

    const onScrollOrResize = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  return (
    <div
      ref={flyerRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-30 overflow-visible will-change-transform"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      <img
        ref={heroLayerRef}
        src={heroCutoutSrc}
        alt=""
        decoding="async"
        className="absolute inset-0 size-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(27,25,22,0.16)]"
        style={{ opacity: 1 }}
      />
      <img
        ref={aboutLayerRef}
        src={aboutCutoutSrc}
        alt=""
        decoding="async"
        className="relative z-10 size-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(27,25,22,0.18)]"
        style={{ opacity: 0 }}
      />
    </div>
  );
}

export default HeroToAboutMorph;
