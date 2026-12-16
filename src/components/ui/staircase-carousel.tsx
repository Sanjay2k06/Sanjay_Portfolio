"use client";

import * as React from "react";

/**
 * Staircase Carousel — cards on an interactive staircase.
 * Active project card sits level at full size with its title alongside;
 * preceding cards step up and following cards step down smoothly.
 */

export type StaircaseItem = {
  title: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  src?: string;
  alt?: string;
};

export type StaircaseCarouselProps = {
  items: StaircaseItem[];
  height?: string;
  slideWidth?: string;
  aspectRatio?: string;
  inactiveScale?: number;
  step?: number;
  radius?: number;
  bounce?: number;
  duration?: number;
  stepDuration?: number;
  titles?: boolean;
  titleSize?: string;
  controls?: boolean;
  background?: string;
  color?: string;
  fontFamily?: string;
  fontHref?: string | null;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  onSelect?: (item: StaircaseItem, index: number) => void;
  ariaLabel?: string;
  className?: string;
};

export function stepOf(i: number, active: number): number {
  return i < active ? -1 : i > active ? 1 : 0;
}

export function slideTransform(
  i: number,
  active: number,
  step: number,
  inactiveScale: number
): string {
  const s = stepOf(i, active);
  return "translateY(" + s * step * 100 + "%) scale(" + (s === 0 ? 1 : inactiveScale) + ")";
}

export function springAt(t: number, bounce: number, duration: number): number {
  const zeta = 1 - Math.min(Math.max(bounce, 0), 0.9);
  const w = (2 * Math.PI) / Math.max(duration, 0.05);
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

export function springEasing(
  bounce: number,
  duration: number,
  samples = 48
): { easing: string; ms: number } {
  const zeta = 1 - Math.min(Math.max(bounce, 0), 0.9);
  const w = (2 * Math.PI) / Math.max(duration, 0.05);
  const T = Math.log(1000) / (zeta * w);
  const pts: string[] = [];
  for (let k = 0; k <= samples; k++) {
    const v = k === samples ? 1 : springAt((k / samples) * T, bounce, duration);
    pts.push(+v.toFixed(4) + "");
  }
  return { easing: "linear(" + pts.join(", ") + ")", ms: Math.round(T * 1000) };
}

export function clampIndex(i: number, n: number): number {
  return n <= 0 ? 0 : Math.min(Math.max(Math.round(i), 0), n - 1);
}

const CSS =
  ".stc-root{position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;width:100%;" +
  "color:var(--color-foreground,#1B1916);user-select:none;-webkit-user-select:none;touch-action:pan-y;" +
  "outline:none;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}" +
  ".stc-root:focus-visible{box-shadow:inset 0 0 0 2px #1B1916}" +
  ".stc-stage{position:relative}" +
  "@media (min-width:900px){.stc-stage{transform:translateX(-11vw)}}" +
  ".stc-strip{display:flex;width:max-content}" +
  ".stc-slide{flex-shrink:0;display:block;margin:0;padding:0;border:0;overflow:hidden;" +
  "cursor:pointer;will-change:transform;background:color-mix(in oklab,currentColor 10%,transparent);" +
  "-webkit-tap-highlight-color:transparent}" +
  ".stc-slide:focus-visible{outline:2px solid currentColor;outline-offset:4px}" +
  ".stc-slide>img{width:100%;height:100%;max-width:none;display:block;object-fit:cover;pointer-events:none}" +
  ".stc-titles{position:absolute;left:100%;top:0;bottom:0;width:clamp(290px,31vw,490px);margin-left:34px;z-index:5;pointer-events:none}" +
  ".stc-title{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:12px;" +
  "font-weight:800;text-transform:uppercase;letter-spacing:-0.025em;line-height:1.03;transform-origin:0 50%;text-shadow:0 2px 18px rgba(243,242,236,0.92)}" +
  ".stc-sub{font-size:clamp(13px,1.15vw,16px);font-weight:700;letter-spacing:0.2em;color:rgba(27,25,22,0.68)}" +
  ".stc-desc{margin-top:4px;font-family:var(--font-sans,'Inter',sans-serif);font-size:clamp(15px,1.25vw,19px);font-weight:400;line-height:1.55;letter-spacing:0;text-transform:none;color:rgba(27,25,22,0.86);text-shadow:none}" +
  ".stc-badge{display:inline-block;width:fit-content;margin-top:6px;padding:0;border:0;background:transparent;font-family:var(--font-sans,'Inter',sans-serif);font-size:clamp(12px,0.95vw,14px);font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#1B1916;text-shadow:none}" +
  "@media (max-width:899px){.stc-stage{transform:translateY(clamp(-110px,-12svh,-64px))}.stc-titles{left:50%;transform:translateX(-50%);width:min(90vw,520px);top:100%;bottom:auto;height:auto;margin:14px 0 0;z-index:5}" +
  ".stc-title{position:relative;text-align:center;align-items:center;gap:6px;transform-origin:50% 0%;font-size:21px;padding-bottom:8px}" +
  ".stc-desc{font-size:13.5px;line-height:1.42}.stc-title[data-out]{display:none}" +
  ".stc-controls{bottom:14px;gap:10px;padding:6px 12px}.stc-dots{min-width:130px;gap:7px}.stc-dot[aria-current]{width:24px}}" +
  "@keyframes stc-in{from{opacity:0;transform:scale(.92);filter:blur(2px)}to{opacity:1;transform:scale(1);filter:blur(0)}}" +
  "@keyframes stc-out{from{opacity:1;transform:scale(1);filter:blur(0)}to{opacity:0;transform:scale(.92);filter:blur(2px)}}" +
  ".stc-controls{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);z-index:10;display:flex;" +
  "align-items:center;gap:18px;padding:8px 16px;border-radius:999px;" +
  "background:rgba(243,242,236,0.82);border:1px solid rgba(27,25,22,0.16);" +
  "-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);" +
  "box-shadow:0 8px 24px rgba(27,25,22,.12)}" +
  ".stc-btn{display:grid;place-items:center;margin:0;padding:8px;border:0;border-radius:999px;background:none;" +
  "color:inherit;cursor:pointer;transition:opacity .2s,transform .2s}" +
  ".stc-btn:disabled{opacity:.3;cursor:default}" +
  ".stc-btn:not(:disabled):active{transform:scale(.88)}" +
  ".stc-btn:focus-visible,.stc-dot:focus-visible{outline:2px solid currentColor;outline-offset:2px}" +
  ".stc-dots{min-width:190px;display:flex;justify-content:center;align-items:center;gap:10px}" +
  ".stc-dot{position:relative;width:10px;height:10px;margin:0;padding:0;border:0;border-radius:999px;" +
  "background:currentColor;opacity:.32;cursor:pointer;transition:width .3s,opacity .3s}" +
  ".stc-dot::after{content:\"\";position:absolute;inset:-10px -4px}" +
  ".stc-dot[aria-current]{width:34px;opacity:1}" +
  ".stc-count{font-size:13px;font-variant-numeric:tabular-nums}" +
  ".stc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@media (prefers-reduced-motion:reduce){.stc-strip,.stc-slide{transition:none !important}" +
  ".stc-title{animation:none !important}.stc-title[data-out]{display:none}.stc-dot,.stc-btn{transition:none}}";

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ maxWidth: "none" }}
    >
      <path d={dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

const pad = (n: number) => (n < 10 ? "0" + n : "" + n);

const blank = (i: number) => {
  const h = (i * 47 + 200) % 360;
  return "linear-gradient(160deg, hsl(" + h + " 30% 18%), hsl(" + ((h + 40) % 360) + " 26% 8%))";
};

export default function StaircaseCarousel({
  items,
  height = "100svh",
  slideWidth = "clamp(300px, 37vw, 540px)",
  aspectRatio = "9/10",
  inactiveScale = 0.8,
  step = 0.82,
  radius = 16,
  bounce = 0.1,
  duration = 0.8,
  stepDuration = 0.6,
  titles = true,
  titleSize = "clamp(24px, 2.5vw, 42px)",
  controls = true,
  color = "#ffffff",
  background = "#000000",
  fontFamily = 'var(--font-display, "Manrope", "Inter", system-ui, sans-serif)',
  fontHref = null,
  index,
  defaultIndex = 1,
  onIndexChange,
  onSelect,
  ariaLabel = "Selected works carousel",
  className = "",
}: StaircaseCarouselProps) {
  const n = items.length;
  const [inner, setInner] = React.useState(clampIndex(index ?? defaultIndex, n));
  const active = index == null ? clampIndex(inner, n) : clampIndex(index, n);
  const strip = React.useMemo(() => springEasing(bounce, duration), [bounce, duration]);
  const pop = React.useMemo(() => springEasing(0.2, 0.7), []);
  const swipe = React.useRef({ id: -1, x: 0, done: false });

  const seq = React.useRef(0);
  const [shown, setShown] = React.useState([{ key: 0, i: active, out: false }]);
  React.useEffect(() => {
    setShown((list) => {
      const cur = list.find((t) => !t.out);
      if (cur && cur.i === active) return list;
      seq.current += 1;
      return [
        ...list.map((t) => ({ ...t, out: true })),
        { key: seq.current, i: active, out: false },
      ];
    });
    const t = window.setTimeout(() => setShown((list) => list.filter((x) => !x.out)), pop.ms);
    return () => window.clearTimeout(t);
  }, [active, pop.ms]);

  React.useEffect(() => {
    if (!fontHref) return;
    const exists = Array.from(document.querySelectorAll("link[rel=stylesheet]")).some(
      (l) => (l as HTMLLinkElement).href === fontHref
    );
    if (exists) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = fontHref;
    link.setAttribute("data-staircase-font", "");
    document.head.appendChild(link);
  }, [fontHref]);

  const go = (i: number) => {
    const next = clampIndex(i, n);
    if (next === active) return;
    setInner(next);
    onIndexChange?.(next);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = active + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = active - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else return;
    e.preventDefault();
    go(to);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { id: e.pointerId, x: e.clientX, done: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (s.id !== e.pointerId || s.done) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40) {
      s.done = true;
      go(active + (dx < 0 ? 1 : -1));
    }
  };
  const onPointerEnd = () => {
    swipe.current.id = -1;
    window.setTimeout(() => {
      swipe.current.done = false;
    }, 0);
  };

  const stepTransition = "transform " + stepDuration * 1000 + "ms ease-in-out";
  const current = items[active];

  return (
    <div
      className={"stc-root " + className}
      style={{ height, background, color, fontFamily }}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <style>{CSS}</style>

      <div
        className="stc-stage"
        style={{ width: slideWidth, ["--stc-w" as string]: slideWidth } as React.CSSProperties}
      >
        <div
          className="stc-strip"
          style={{
            transform: "translateX(calc(" + -active + " * var(--stc-w)))",
            transition: "transform " + strip.ms + "ms " + strip.easing,
          }}
        >
          {items.map((item, i) => {
            const isActive = i === active;
            return (
              <button
                key={i}
                type="button"
                className="stc-slide"
                aria-label={i + 1 + " of " + n + ": " + item.title}
                aria-current={isActive ? "true" : undefined}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  if (swipe.current.done) return;
                  if (isActive) onSelect?.(item, i);
                  else go(i);
                }}
                style={{
                  width: slideWidth,
                  aspectRatio,
                  borderRadius: radius,
                  transform: slideTransform(i, active, step, inactiveScale),
                  transition: stepTransition,
                  background: item.src ? undefined : blank(i),
                }}
              >
                {item.src ? (
                  <img
                    src={item.src}
                    alt={item.alt ?? item.title}
                    draggable={false}
                    decoding="async"
                    style={{ maxWidth: "none" }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {titles ? (
          <div className="stc-titles" aria-hidden="true" style={{ fontSize: titleSize }}>
            {shown.map((t) => {
              const entry = items[t.i];
              return (
                <div
                  key={t.key}
                  className="stc-title"
                  data-out={t.out ? "" : undefined}
                  style={{
                    animation:
                      (t.out ? "stc-out " : "stc-in ") + pop.ms + "ms " + pop.easing + " both",
                  }}
                >
                  {entry?.subtitle ? <span className="stc-sub">{entry.subtitle}</span> : null}
                  <span>{entry?.title}</span>
                  {entry?.description ? <p className="stc-desc">{entry.description}</p> : null}
                  {entry?.badge ? <span className="stc-badge">{entry.badge}</span> : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {controls && n > 1 ? (
        <div className="stc-controls" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="stc-btn"
            aria-label="Previous slide"
            disabled={active <= 0}
            onClick={() => go(active - 1)}
          >
            <Chevron dir={-1} />
          </button>
          <div className="stc-dots">
            {n > 14 ? (
              <span className="stc-count">
                {pad(active + 1)} / {pad(n)}
              </span>
            ) : (
              items.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  className="stc-dot"
                  aria-label={"Go to slide " + (i + 1) + ": " + item.title}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))
            )}
          </div>
          <button
            type="button"
            className="stc-btn"
            aria-label="Next slide"
            disabled={active >= n - 1}
            onClick={() => go(active + 1)}
          >
            <Chevron dir={1} />
          </button>
        </div>
      ) : null}

      <div className="stc-sr" aria-live="polite" aria-atomic="true">
        {current ? "Slide " + (active + 1) + " of " + n + ": " + current.title : ""}
      </div>
    </div>
  );
}
