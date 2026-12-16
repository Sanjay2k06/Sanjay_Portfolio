'use client';

import { useEffect, useRef } from 'react';

const PAPER = '#F3F2EC';
const MAUVE = '#D8D4C7';
const BASE_ANGLE = 90;
const PAPER_POS = 23;
const MAUVE_POS = 100;
const SPEED = 0.24;
const AMOUNT = 0.21;
const DIR = 1;

const GRAIN_LAYER =
  `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.100'/></svg>")`;

export function silkBlendBackgroundImage(angle = BASE_ANGLE): string {
  return `${GRAIN_LAYER}, linear-gradient(${angle}deg, ${PAPER} ${PAPER_POS}%, ${MAUVE} ${MAUVE_POS}%)`;
}

/**
 * Full-bleed animated Silk Blend background layer.
 * Drives an un-quantised sway modulation (`angle + sin(spin * 0.6) * 24 * amt`)
 * anchored strictly to 0 displacement at ph = 0 over Paper (#F3F2EC) & Mauve (#D8D4C7).
 */
export function SilkBlendBackdrop() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      el.style.backgroundImage = silkBlendBackgroundImage(BASE_ANGLE);
      return;
    }

    let raf = 0;
    let start: number | null = null;

    const frame = (now: number) => {
      if (start === null) start = now;
      const t = (now - start) / 1000;
      const ph = t * SPEED;
      const spin = ph * DIR;
      const angle = BASE_ANGLE + Math.sin(spin * 0.6) * 24 * AMOUNT;

      el.style.backgroundImage = silkBlendBackgroundImage(angle);
      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        backgroundColor: PAPER,
        backgroundImage: silkBlendBackgroundImage(BASE_ANGLE),
        backgroundSize: '120px 120px, auto',
        backgroundBlendMode: 'overlay, normal',
      }}
    />
  );
}

export default SilkBlendBackdrop;
