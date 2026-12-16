"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Play, X } from "lucide-react";

const PAGE = "transparent";
const PANEL = "transparent";
const SERIF = 'var(--font-serif, "Playfair Display", Georgia, serif)';
const SANS = 'var(--font-sans, "Inter", ui-sans-serif, system-ui, sans-serif)';

type Tone = { surface: string; ink: string; dark: boolean };
const TONES = {
  paper: { surface: "#FAF9F5", ink: "#1B1916", dark: false },
  obsidian: { surface: "#24211D", ink: "#F3F2EC", dark: true },
  graphite: { surface: "#332E28", ink: "#F3F2EC", dark: true },
  charcoal: { surface: "#D8D4C7", ink: "#1B1916", dark: false },
  chalk: { surface: "#F3F2EC", ink: "#1B1916", dark: false },
} satisfies Record<string, Tone>;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.05' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncG type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncB type='linear' slope='2.2' intercept='-0.6'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const BEND_RADIUS = 14;
const round = (n: number) => Math.round(n * 100) / 100;
function bentOutline(w: number, h: number) {
  const r = BEND_RADIUS;
  const b = Math.min(6, Math.max(2, w * 0.009));
  const i = 1;
  const [l, t, rt, bt] = [i, i + b, w - i, h - i - b];
  const pts = [
    `M ${l} ${round(t + r)}`,
    `A ${r} ${r} 0 0 1 ${l + r} ${round(t)}`,
    `Q ${round(w / 2)} ${round(i - b)} ${round(rt - r)} ${round(t)}`,
    `A ${r} ${r} 0 0 1 ${round(rt)} ${round(t + r)}`,
    `L ${round(rt)} ${round(bt - r)}`,
    `A ${r} ${r} 0 0 1 ${round(rt - r)} ${round(bt)}`,
    `Q ${round(w / 2)} ${round(h - i + b)} ${l + r} ${round(bt)}`,
    `A ${r} ${r} 0 0 1 ${l} ${round(bt - r)}`,
    "Z",
  ];
  return `path("${pts.join(" ")}")`;
}

const SHEEN =
  "linear-gradient(90deg, rgba(255,255,255,0) 6%, rgba(255,255,255,0.08) 32%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0) 66%)";
const SHADE =
  "linear-gradient(90deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.06) 78%, rgba(0,0,0,0.16) 100%)";

export type DriftReview = {
  kind: "photo" | "video" | "stat" | "quote";
  tone: keyof typeof TONES;
  badge?: string;
  headline?: string;
  quote: string;
  name: string;
  role: string;
  image?: string;
  videoSrc?: string;
  focus?: string;
  figure?: string;
  figureLabel?: string;
};

const DEFAULT_REVIEWS: DriftReview[] = [
  {
    kind: "video",
    tone: "paper",
    videoSrc: "/testimonials/mustard_works.mp4",
    quote: "End-to-end full-stack delivery shipped with precision and strong execution.",
    name: "MustardWorks",
    role: "Client Video Testimonial",
  },
  {
    kind: "stat",
    tone: "obsidian",
    figure: "1st Prize",
    figureLabel: "InnoClash '26 International Hackathon — SDG Winner",
    quote: "AI-powered URL, email & site threat intelligence presented live to jury.",
    name: "Rajalakshmi Institute of Technology",
    role: "Cybersecurity & ML",
  },
  {
    kind: "video",
    tone: "graphite",
    videoSrc: "/testimonials/jack_and_jane.mp4",
    quote: "Responsive web architecture and dependable collaboration from brief to launch.",
    name: "Jack & Jane",
    role: "Client Video Testimonial",
  },
  {
    kind: "photo",
    tone: "paper",
    image: "/achievements/alumni-appreciation-led-backdrop.jpg",
    focus: "50% 25%",
    quote: "Honored on Annual Day stage for designing and delivering the school’s digital web presence.",
    name: "Brotherhood Matric School",
    role: "Alumni Appreciation Award",
  },
  {
    kind: "video",
    tone: "chalk",
    videoSrc: "/testimonials/class_testimonials.mp4",
    quote: "Consistent ownership across software, hardware prototyping, and presentation.",
    name: "Class Testimonials",
    role: "Peer & Academic Feedback",
  },
  {
    kind: "quote",
    tone: "charcoal",
    quote: "Reliable full-stack implementation across responsive UI, backend APIs, and database flow.",
    name: "Transwagon",
    role: "Corporate & Transport Solutions",
  },
  {
    kind: "photo",
    tone: "paper",
    image: "/achievements/innoclash-26-first-prize-winner.jpg",
    focus: "50% 35%",
    quote: "Real-world engineering execution spanning cybersecurity, vision AI, and clean UI.",
    name: "Technical Jury",
    role: "InnoClash '26 Evaluation",
  },
  {
    kind: "quote",
    tone: "obsidian",
    quote: "Clean layout and intuitive digital storytelling tailored seamlessly for our brand.",
    name: "Isai Café",
    role: "Hospitality Website",
  },
];

const SLOPE = 0.62;
const SPEED = 1.05;
const HOLD = 0.05;
const TILT = 42;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const CARD_H = "h-[min(780px,82cqh,max(460px,76cqh))]";
const CARD_W = {
  photo: "w-[min(1280px,92cqw)] @min-[560px]:w-[min(1280px,90cqw)] @4xl:w-[min(1320px,86cqw)]",
  video: "w-[min(1280px,92cqw)] @min-[560px]:w-[min(1280px,90cqw)] @4xl:w-[min(1320px,86cqw)]",
  stat: "w-[min(1040px,88cqw)] @min-[560px]:w-[min(1040px,82cqw)]",
  quote: "w-[min(1040px,88cqw)] @min-[560px]:w-[min(1040px,82cqw)]",
} as const;

function useBentOutline() {
  const ref = useRef<HTMLElement>(null);
  const [clip, setClip] = useState<string>();
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setClip(bentOutline(el.offsetWidth, el.offsetHeight));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, clip] as const;
}

function ReviewCard({
  review,
  fill,
  onPlayVideo,
}: {
  review: DriftReview;
  fill: boolean;
  onPlayVideo?: (review: DriftReview) => void;
}) {
  const tone = TONES[review.tone];
  const [ref, clip] = useBentOutline();
  const muted = { opacity: tone.dark ? 0.72 : 0.62 };
  const byline = (
    <div className="text-sm sm:text-base leading-snug">
      <p className="font-semibold">{review.name}</p>
      <p style={muted}>{review.role}</p>
    </div>
  );

  const isMedia = review.kind === "photo" || review.kind === "video" || Boolean(review.image);

  return (
    <article
      ref={ref}
      className={`relative isolate flex overflow-hidden rounded-[16px] border border-white/15 ${
        fill ? "h-full w-full" : "min-h-[380px] w-full"
      } ${
        isMedia
          ? fill
            ? "flex-col p-2.5 @min-[560px]:flex-row-reverse"
            : "flex-col p-2.5"
          : "flex-col"
      }`}
      style={{ background: tone.surface, color: tone.ink, clipPath: clip }}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-10 ${
          tone.dark ? "opacity-[0.18] mix-blend-overlay" : "opacity-[0.05] mix-blend-multiply"
        }`}
        style={{ backgroundImage: GRAIN, backgroundSize: "160px" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ backgroundImage: SHEEN }}
      />

      {review.kind === "video" && review.videoSrc ? (
        <>
          <div
            className={`relative w-full shrink-0 overflow-hidden rounded-[12px] bg-black ${
              fill ? "h-[46%] @min-[560px]:h-full @min-[560px]:w-[50%]" : "aspect-[4/3]"
            }`}
          >
            <video
              src={review.videoSrc}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              className="size-full object-cover"
            />
            <button
              type="button"
              onClick={() => onPlayVideo?.(review)}
              aria-label={`Play video testimonial: ${review.name}`}
              className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-black shadow-md transition-transform hover:scale-105 cursor-pointer"
            >
              <Play className="size-3.5 fill-current" />
              Play Video
            </button>
          </div>
          <div className="flex flex-1 flex-col min-w-0 justify-between gap-4 p-4 sm:p-6 @4xl:p-10">
            <p
              className="text-[22px] leading-[1.2] tracking-[-0.01em] sm:text-[28px] @4xl:text-[36px]"
              style={{ fontFamily: SERIF }}
            >
              &ldquo;{review.quote}&rdquo;
            </p>
            {byline}
          </div>
        </>
      ) : review.kind === "photo" && review.image ? (
        <>
          <img
            src={review.image}
            alt={review.name}
            draggable={false}
            loading="eager"
            decoding="async"
            style={{ objectPosition: review.focus }}
            className={`w-full shrink-0 select-none rounded-[12px] object-cover ${
              fill ? "h-[44%] @min-[560px]:h-full @min-[560px]:w-[50%]" : "aspect-[4/3]"
            }`}
          />
          <div className="flex flex-1 flex-col min-w-0 justify-between gap-3 p-3.5 sm:p-6 @4xl:p-10">
            <p
              className="text-[17px] leading-[1.24] tracking-[-0.01em] sm:text-[26px] @4xl:text-[36px]"
              style={{ fontFamily: SERIF }}
            >
              &ldquo;{review.quote}&rdquo;
            </p>
            {byline}
          </div>
        </>
      ) : review.kind === "stat" && review.image ? (
        <>
          <img
            src={review.image}
            alt={review.figureLabel ?? review.name}
            draggable={false}
            loading="eager"
            decoding="async"
            style={{ objectPosition: review.focus ?? "50% 35%" }}
            className={`w-full shrink-0 select-none rounded-[12px] object-cover ${
              fill ? "h-[44%] @min-[560px]:h-full @min-[560px]:w-[52%]" : "aspect-[4/3]"
            }`}
          />
          <div className="flex flex-1 flex-col min-w-0 justify-between gap-2.5 p-3.5 sm:p-6 @4xl:p-10">
            <div>
              <p
                className="text-[36px] leading-none tracking-[-0.02em] sm:text-[64px] @4xl:text-[84px]"
                style={{ fontFamily: SERIF }}
              >
                {review.figure}
              </p>
              <p className="mt-2 max-w-[30ch] text-xs sm:text-base leading-snug" style={muted}>
                {review.figureLabel}
              </p>
              <p
                className="mt-2.5 text-[16px] leading-[1.24] sm:text-[24px] @4xl:text-[30px]"
                style={{ fontFamily: SERIF }}
              >
                &ldquo;{review.quote}&rdquo;
              </p>
            </div>
            {byline}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-10 @4xl:p-14">
          {review.kind === "stat" ? (
            <div>
              <p
                className="text-[42px] leading-none tracking-[-0.02em] sm:text-[72px] @4xl:text-[96px]"
                style={{ fontFamily: SERIF }}
              >
                {review.figure}
              </p>
              <p className="mt-2.5 max-w-[32ch] text-sm sm:text-lg leading-snug" style={muted}>
                {review.figureLabel}
              </p>
              <p
                className="mt-3.5 text-[18px] leading-[1.25] sm:text-[28px] @4xl:text-[34px]"
                style={{ fontFamily: SERIF }}
              >
                &ldquo;{review.quote}&rdquo;
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 sm:space-y-4">
              {review.badge ? (
                <p
                  className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em]"
                  style={muted}
                >
                  {review.badge}
                </p>
              ) : null}
              {review.headline ? (
                <p
                  className="text-[22px] leading-[1.14] tracking-[-0.015em] sm:text-[38px] @4xl:text-[46px]"
                  style={{ fontFamily: SERIF }}
                >
                  &ldquo;{review.headline}&rdquo;
                </p>
              ) : null}
              <p
                className={
                  review.headline
                    ? "text-[13.5px] leading-[1.48] sm:text-[19px] @4xl:text-[22px] max-w-[60ch]"
                    : "text-[20px] leading-[1.22] tracking-[-0.01em] sm:text-[34px] @4xl:text-[42px]"
                }
                style={{ fontFamily: review.headline ? SANS : SERIF, opacity: review.headline ? 0.88 : 1 }}
              >
                {review.headline ? review.quote : <>&ldquo;{review.quote}&rdquo;</>}
              </p>
            </div>
          )}
          {byline}
        </div>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: SHADE }}
      />
    </article>
  );
}

type Layout = {
  w: number;
  h: number;
  ux: number;
  uy: number;
  reach: number;
  depth: number;
  sizes: { w: number; h: number }[];
  starts: number[];
  total: number;
};

function measure(stage: HTMLElement, cards: (HTMLElement | null)[]): Layout {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const run = w;
  const rise = h * SLOPE;
  const len = Math.hypot(run, rise);
  const ux = run / len;
  const uy = -rise / len;
  const gap = Math.min(80, Math.max(28, w * 0.05));
  const sizes = cards.map((el) => ({ w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0 }));

  const starts = [0];
  for (let i = 1; i < sizes.length; i++) {
    const a = sizes[i - 1];
    const b = sizes[i];
    const sideways = ((a.w + b.w) / 2 + gap) / ux;
    const vertical = ((a.h + b.h) / 2 + gap) / -uy;
    starts.push(starts[i - 1] + Math.min(sideways, vertical));
  }
  return {
    w,
    h,
    ux,
    uy,
    reach: Math.max(360, w * 0.55),
    depth: Math.min(180, w * 0.12),
    sizes,
    starts,
    total: starts[starts.length - 1],
  };
}

function DriftingCard({
  review,
  index,
  shift,
  layout,
  cardRef,
  onPlayVideo,
}: {
  review: DriftReview;
  index: number;
  shift: MotionValue<number>;
  layout: Layout | null;
  cardRef: (el: HTMLDivElement | null) => void;
  onPlayVideo?: (review: DriftReview) => void;
}) {
  const along = useTransform(shift, (s) => (layout ? s - layout.starts[index] : 0));
  const x = useTransform(along, (a) =>
    layout ? layout.w / 2 - layout.sizes[index].w / 2 + a * layout.ux : 0
  );
  const y = useTransform(along, (a) =>
    layout ? layout.h / 2 - layout.sizes[index].h / 2 + a * layout.uy : 0
  );
  const rotateX = useTransform(along, (a) => {
    if (!layout) return 0;
    const t = Math.max(-1, Math.min(1, a / layout.reach));
    return TILT * t * (2 - Math.abs(t));
  });
  const z = useTransform(along, (a) => {
    if (!layout) return 0;
    const t = Math.min(1, Math.abs(a) / layout.reach);
    return -layout.depth * t;
  });

  return (
    <motion.div
      ref={cardRef}
      className={`absolute left-0 top-0 will-change-transform ${CARD_H} ${
        review.kind === "stat" && review.image ? CARD_W.photo : CARD_W[review.kind]
      }`}
      style={{ x, y, z, rotateX, opacity: layout ? 1 : 0 }}
    >
      <ReviewCard review={review} fill onPlayVideo={onPlayVideo} />
    </motion.div>
  );
}

export interface DiagonalReviewDriftProps {
  reviews?: DriftReview[];
  heading?: string;
  subheading?: string;
}

export function DiagonalReviewDrift({
  reviews = DEFAULT_REVIEWS,
  heading = "TESTIMONIALS.",
  subheading = "Client & Peer Feedback",
}: DiagonalReviewDriftProps) {
  const reduce = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [activeVideo, setActiveVideo] = useState<DriftReview | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const shift = useTransform(scrollYProgress, (p) => {
    if (!layout) return 0;
    const t = Math.max(0, Math.min(1, (p - HOLD) / (1 - 2 * HOLD)));
    return t * layout.total;
  });

  useIsoLayoutEffect(() => {
    if (reduce) return;
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => setLayout(measure(stage, cardRefs.current));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reduce, reviews.length]);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeVideo]);

  const trackHeight = layout
    ? Math.round(layout.h + layout.total / SPEED / (1 - 2 * HOLD))
    : undefined;

  const head = (
    <div className="text-center">
      {subheading ? (
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#645E53]">
          {subheading}
        </p>
      ) : null}
      <h2 className="mt-3 font-display font-bold uppercase tracking-tight text-3xl sm:text-5xl lg:text-6xl leading-[1.02] text-[#1B1916]">
        {heading}
      </h2>
    </div>
  );

  return (
    <div className="w-full" style={{ background: PAGE, fontFamily: SANS }}>
      {reduce ? (
        <div ref={trackRef} className="px-4 py-16 md:px-8 md:py-24" style={{ background: PANEL }}>
          {head}
          <div className="mx-auto mt-12 grid max-w-[1180px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <div key={i} style={{ containerType: "inline-size" }}>
                <ReviewCard review={r} fill={false} onPlayVideo={setActiveVideo} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative overflow-clip" style={{ background: PANEL }}>
          <div className="px-6 pt-16 sm:pt-20">{head}</div>
          <div
            ref={trackRef}
            className="relative"
            style={{ height: trackHeight ? `${trackHeight}px` : "480svh" }}
          >
            <div
              ref={stageRef}
              className="sticky top-0 h-[100svh] w-full"
              style={{
                containerType: "size",
                perspective: layout ? `${Math.max(1200, layout.w * 1.35)}px` : "1600px",
              }}
            >
              {reviews.map((r, i) => (
                <DriftingCard
                  key={i}
                  review={r}
                  index={i}
                  shift={shift}
                  layout={layout}
                  cardRef={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  onPlayVideo={setActiveVideo}
                />
              ))}
            </div>
            <ul className="sr-only">
              {reviews.map((r, i) => (
                <li key={i}>
                  {r.figure ? `${r.figure}, ${r.figureLabel}. ` : ""}
                  {r.quote} {r.name}, {r.role}.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Video Lightbox Modal */}
      {activeVideo?.videoSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Video testimonial: ${activeVideo.name}`}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 p-4 sm:p-8"
          onClick={() => setActiveVideo(null)}
        >
          <button
            type="button"
            onClick={() => setActiveVideo(null)}
            aria-label="Close video"
            className="fixed top-6 right-6 z-[130] inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-black hover:scale-105 transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              src={activeVideo.videoSrc}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[82vh] bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DiagonalReviewDrift;
