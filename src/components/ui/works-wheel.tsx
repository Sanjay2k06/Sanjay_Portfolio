"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

export interface WorksWheelItem {
  /** Project name. Shown beside the front card. */
  title: string;
  /** Optional subtitle / category shown under the active title. */
  meta?: string;
  /** Cover art. Any src an <img> takes. */
  image: string;
  /** Where the card links to. Omit for a wheel that only browses. */
  href?: string;
}

export interface WorksWheelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children"
> {
  items: WorksWheelItem[];
  /** Sits in the middle of the ring. */
  label?: string;
  /** Label on the card's hover affordance. Omit to drop it. */
  action?: string;
  /** Controlled continuous turn progress [0 .. items.length] from sticky scroll runway. */
  turnValue?: number;
  /** Callback when user drags or presses arrow keys to move to a discrete turn index. */
  onRequestTurn?: (nextTurn: number) => void;
}

const CARD_H = 0.72;
const CARD_MAX_W = 0.61;
const CARD_RATIO = 1.45;
const STEP = 40;
const DRUM = 2.22;
const LENS = 2.7;
const RING_R = 1.14;
const BOW = 1.82;
const TITLE = 0.085;
const CULL = 1.6;

const DRAG_UNITS = 420;
const EASE = 0.14;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Stage = { w: number; h: number };

const rad = (deg: number) => (deg * Math.PI) / 180;

const bowAt = (drumDeg: number, bow: number) =>
  -bow * (1 - Math.cos(rad(drumDeg)));

function place(
  ringDeg: number,
  drumDeg: number,
  ringR: number,
  drumR: number,
  bow: number,
  m: number,
) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  );
}

export function WorksWheel({
  items,
  label = "WORKS '26",
  action = "Visit",
  turnValue,
  onRequestTurn,
  className,
  ...props
}: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const labelRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);
  const mobileTitleRef = React.useRef<HTMLDivElement>(null);

  const turn = React.useRef(turnValue ?? 0);
  const target = React.useRef(turnValue ?? 0);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState<Stage>({ w: 0, h: 0 });

  const count = items.length;
  const last = Math.max(count - 1, 0);

  React.useEffect(() => {
    if (turnValue !== undefined) {
      target.current = clamp(turnValue, 0, last + 1);
    }
  }, [turnValue, last]);

  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = React.useMemo(() => {
    const { w, h } = stage;
    const isNarrow = w < 640;
    const maxW = isNarrow ? 0.86 : CARD_MAX_W;
    const hRatio = isNarrow ? 0.46 : CARD_H;
    const cardW = Math.min(h * hRatio * CARD_RATIO, w * maxW);
    const cardH = cardW / CARD_RATIO;
    const drumR = cardH * DRUM;
    // Constrain ring radius so all 8 ring cards fit completely inside the viewport below heading
    const maxRingRadius = Math.min(w * 0.32, Math.max(120, (h - 140) * 0.34));
    const ringR = Math.min(cardH * RING_R, maxRingRadius);
    const ringScale = count
      ? clamp((((2 * Math.PI * ringR) / count) * 0.78) / (cardW || 1), 0.14, 0.72)
      : 1;
    const drumShiftX = !isNarrow ? w * 0.14 : 0;
    return {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      drumShiftX,
      bow: cardH * BOW,
      depth: cardH * LENS,
      title: Math.max(22, Math.min(44, cardH * TITLE)),
    };
  }, [stage, count]);

  React.useEffect(() => {
    if (!stage.h) return;
    let frame = 0;
    const { ringR, ringScale, drumR, drumShiftX, bow } = metrics;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const gap = target.current - turn.current;
      if (Math.abs(gap) < 0.0005) turn.current = target.current;
      else turn.current += gap * (reduced ? 1 : EASE);

      const t = turn.current;
      const m = clamp(t, 0, 1);
      const pos = Math.max(0, t - 1);

      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateX(${(m * drumShiftX).toFixed(2)}px) translateZ(${(-m * drumR).toFixed(2)}px)`;
      }

      for (let i = 0; i < count; i++) {
        const d = i - pos;
        const drumDeg = d * STEP;
        const card = cardRefs.current[i];
        const hidden = m > 0.5 && Math.abs(d) > CULL;
        if (card) {
          card.style.transform = place(
            d * (360 / count),
            drumDeg,
            ringR,
            drumR,
            bow,
            m,
          );
          card.style.opacity = hidden ? "0" : "1";
          card.style.pointerEvents = hidden ? "none" : "auto";
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
        }
        const face = card?.firstElementChild as HTMLElement | null;
        if (face) face.style.transform = `scale(${lerp(ringScale, 1, m)})`;
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
      if (titleRef.current) titleRef.current.style.opacity = String(m);
      if (mobileTitleRef.current) mobileTitleRef.current.style.opacity = String(m);
      const near = clamp(Math.round(pos), 0, last);
      setActive((prev) => (prev === near ? prev : near));
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [metrics, stage.h, count, last, reduced]);

  const to = React.useCallback(
    (next: number) => {
      const clamped = clamp(next, 0, last + 1);
      target.current = clamped;
      onRequestTurn?.(clamped);
    },
    [last, onRequestTurn],
  );

  const drag = React.useRef<number | null>(null);
  const dragStartY = React.useRef<number>(0);
  const didDrag = React.useRef<boolean>(false);

  return (
    <section
      aria-label={label}
      className={cn(
        "relative h-full min-h-[32rem] w-full overflow-hidden bg-transparent text-[#1B1916] select-none",
        className,
      )}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`works-wheel-${active}`}
        className="focus-visible:outline-[#1B1916] absolute inset-0 cursor-grab touch-pan-y outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 active:cursor-grabbing"
        style={{ perspective: `${metrics.depth}px` }}
        onPointerDown={(event) => {
          drag.current = event.clientY;
          dragStartY.current = event.clientY;
          didDrag.current = false;
        }}
        onPointerMove={(event) => {
          if (drag.current === null) return;
          if (!didDrag.current && Math.abs(event.clientY - dragStartY.current) > 6) {
            didDrag.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (didDrag.current) {
            const next = clamp(target.current + (drag.current - event.clientY) / DRAG_UNITS, 0, last + 1);
            target.current = next;
          }
          drag.current = event.clientY;
        }}
        onPointerUp={() => {
          const moved = didDrag.current;
          drag.current = null;
          if (moved) to(Math.round(target.current));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") to(Math.round(target.current) + 1);
          else if (event.key === "ArrowUp") to(Math.round(target.current) - 1);
          else return;
          event.preventDefault();
        }}
      >
        <div
          ref={wheelRef}
          className="absolute top-[53%] left-1/2 [transform-style:preserve-3d]"
        >
          {items.map((item, i) => {
            const isExternal = Boolean(item.href && item.href.startsWith("http"));
            const Tag = (item.href ? "a" : "div") as "a";
            return (
              <React.Fragment key={item.title}>
                <Tag
                  id={`works-wheel-${i}`}
                  role="option"
                  aria-selected={i === active}
                  href={item.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  onClick={(e) => {
                    if (didDrag.current) {
                      e.preventDefault();
                      return;
                    }
                    if (item.href && isExternal) {
                      e.preventDefault();
                      window.open(item.href, "_blank", "noopener,noreferrer");
                    }
                  }}
                  ref={(node: HTMLElement | null) => {
                    cardRefs.current[i] = node;
                  }}
                  className="group absolute cursor-pointer [backface-visibility:hidden]"
                  style={{
                    width: metrics.cardW,
                    height: metrics.cardH,
                    marginLeft: -metrics.cardW / 2,
                    marginTop: -metrics.cardH / 2,
                  }}
                >
                  <span className="relative block size-full overflow-hidden rounded-xl bg-[#FAF9F5] shadow-[0_24px_48px_-20px_rgba(27,25,22,0.3)]">
                    <img
                      src={item.image}
                      alt={item.title}
                      draggable={false}
                      decoding="async"
                      className="size-full object-cover object-top"
                    />
                    {action && item.href ? (
                      <span className="bg-[#1B1916]/88 text-[#F3F2EC] pointer-events-none absolute right-3 bottom-3 flex translate-y-1 items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] opacity-0 backdrop-blur-sm transition group-hover:translate-y-0 group-hover:opacity-100">
                        <svg
                          viewBox="0 0 12 12"
                          className="size-2.5"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 9 9 3M4 3h5v5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {action}
                      </span>
                    ) : null}
                  </span>
                </Tag>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div
        ref={labelRef}
        className="pointer-events-none absolute inset-0 pt-6 grid place-items-center font-display font-bold uppercase tracking-tight text-[#1B1916]"
        style={{ fontSize: metrics.title }}
      >
        {label}
      </div>
      <div
        ref={titleRef}
        className="pointer-events-none absolute top-[54%] left-[4vw] -translate-y-1/2 max-w-[27vw] opacity-0 hidden sm:block"
      >
        <div
          className="font-display font-bold uppercase leading-[1.02] tracking-tight text-[#1B1916]"
          style={{ fontSize: metrics.title }}
        >
          {items[active]?.title}
        </div>
        {items[active]?.meta ? (
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#645E53]">
            {items[active].meta}
          </p>
        ) : null}
      </div>

      <div
        ref={mobileTitleRef}
        className="pointer-events-none absolute bottom-5 inset-x-4 z-20 text-center opacity-0 sm:hidden"
      >
        <div className="mx-auto inline-block max-w-full rounded-2xl bg-[#F3F2EC]/88 px-4 py-2.5 backdrop-blur-md border border-[#1B1916]/12 shadow-sm">
          <div className="font-display text-lg font-bold uppercase leading-tight tracking-tight text-[#1B1916] truncate">
            {items[active]?.title}
          </div>
          {items[active]?.meta ? (
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#645E53] truncate">
              {items[active].meta}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default WorksWheel;
