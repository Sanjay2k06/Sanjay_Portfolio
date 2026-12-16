"use client";

import * as React from "react";

export type SealedContactLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type SealedPopupLetterProps = {
  /** Any CSS length. Keep it definite: the scene sizes itself against it. */
  height?: number | string;
  /** Printed on the card's cover and in the corner label. */
  name?: string;
  /** Small line under the name on the cover. */
  issue?: string;
  eyebrow?: string;
  headline?: string;
  body?: string;
  placeholder?: string;
  cta?: string;
  doneEyebrow?: string;
  doneHeadline?: string;
  doneLink?: { label: string; href: string };
  /** Direct contact links rendered inside the opened card & footer strip. */
  contactLinks?: SealedContactLink[];
  /** Called with the address. Throw (or reject) to show an error on the card. */
  onSubscribe?: (email: string) => void | Promise<void>;
  className?: string;
};

export const SITE = "/letter/";

export const ART = {
  sheet: { src: "sheet.webp", w: 1200, h: 758 },
  kraft: "kraft.webp",
  liner: "liner.webp",
  seal: { src: "seal.webp", w: 514, h: 514 },
  stars: [
    { src: "star-0.webp", w: 120, h: 116 },
    { src: "star-1.webp", w: 120, h: 119 },
    { src: "star-2.webp", w: 120, h: 119 },
    { src: "star-3.webp", w: 120, h: 120 },
    { src: "star-4.webp", w: 120, h: 121 },
  ],
  layers: [
    { src: "layer-hills.webp", w: 1400, h: 458, s: 0.04, x: 0.0, wf: 0.98, lift: 0.07 },
    { src: "layer-houses.webp", w: 1400, h: 537, s: 0.12, x: 0.0, wf: 0.95, lift: 0 },
    { src: "layer-quay.webp", w: 1500, h: 482, s: 0.22, x: 0.0, wf: 0.95, lift: 0 },
  ],
};

const STARS: [number, number, number, number, number][] = [
  [0.1, 0.12, 0.045, 0, 0.0],
  [0.22, 0.3, 0.03, 1, 1.1],
  [0.36, 0.09, 0.035, 2, 0.4],
  [0.5, 0.2, 0.05, 3, 1.8],
  [0.6, 0.06, 0.03, 4, 0.7],
  [0.68, 0.27, 0.04, 1, 2.3],
  [0.8, 0.1, 0.036, 0, 1.4],
  [0.88, 0.3, 0.028, 2, 0.2],
  [0.3, 0.17, 0.026, 3, 2.0],
  [0.44, 0.33, 0.024, 4, 0.9],
  [0.14, 0.4, 0.024, 3, 1.6],
];

const WALL_HI = "transparent";
const WALL_LO = "transparent";
const INK = "#1B1916";
const MUTED = "#645E53";
const PAPER = "#FAF9F5";
const HARBOUR = "#1B1916";
const GOLD = "#7C5840";
const ERROR = "#9b2c20";

export const END = 4.3;
export const FOLD_OPEN = 54;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (x: number) => {
  x = clamp01(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const out3 = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const spring = (x: number) => {
  x = clamp01(x);
  const c = 1.25;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

export function pose(t: number) {
  return {
    crack: out3(t / 0.3),
    flap: inOut((t - 0.15) / 0.6),
    slide: inOut((t - 0.95) / 1.05),
    exit: inOut((t - 1.95) / 0.8),
    tip: inOut((t - 2.4) / 0.65),
    open: inOut((t - 2.9) / 0.62),
    pop: [0, 1, 2].map((i) =>
      Math.min(spring((t - 3.05 - i * 0.09) / 0.6), inOut((t - 2.9) / 0.62))
    ),
    stars: out3((t - 3.4) / 0.6),
    copy: out3((t - 3.5) / 0.55),
    chrome: out3((t - 3.75) / 0.5),
  };
}

export function fold(open: number) {
  return 180 - (180 - FOLD_OPEN) * open;
}

export function lidTurn(phi: number) {
  return FOLD_OPEN - phi;
}

export function layerTilt(phi: number, k: number) {
  return -(1 - k) * (180 - phi);
}

export function cardWidth(cw: number, ch: number) {
  return Math.max(260, Math.min(cw * 0.88, ch * 1.06, 1140));
}

function tornEdge(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  n: number,
  amp: number,
  seed: number
) {
  const pts: string[] = [];
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < n; i++) {
    const f = i / n;
    const j = (rnd() - 0.5) * 2 * amp;
    pts.push(
      (x0 + dx * f + nx * j).toFixed(1) +
        "px " +
        (y0 + dy * f + ny * j).toFixed(1) +
        "px"
    );
  }
  return pts;
}

const CSS =
  ".spl-root{position:relative;width:100%;overflow:hidden;container-type:size;isolation:isolate;color:var(--spl-ink);font-family:'Inter',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none}" +
  ".spl-root *{box-sizing:border-box}" +
  ".spl-root img{max-width:none;display:block;pointer-events:none;-webkit-user-drag:none}" +
  ".spl-wall{position:absolute;inset:0;background:transparent}" +
  ".spl-grain{position:absolute;inset:0;width:100%;height:100%;opacity:.04;pointer-events:none}" +
  ".spl-stage{position:absolute;inset:0;touch-action:pan-y;cursor:grab}" +
  ".spl-stage[data-drag='1']{cursor:grabbing}" +
  ".spl-world,.spl-g{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}" +
  ".spl-world{left:50%;top:50%;pointer-events:none}" +
  ".spl-face{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}" +
  ".spl-g[data-live='1'] button,.spl-g[data-live='1'] input,.spl-g[data-live='1'] a,.spl-g[data-live='1'] form,.spl-world .spl-seal-btn{pointer-events:auto}" +
  ".spl-fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}" +
  ".spl-shade{position:absolute;inset:0;pointer-events:none}" +
  ".spl-shadow{position:absolute;background:rgba(24,16,12,.6);filter:blur(var(--spl-blur));border-radius:2px}" +
  ".spl-seal-btn{position:absolute;border:0;padding:0;margin:0;background:transparent;border-radius:50%;cursor:pointer;outline:none}" +
  ".spl-seal-btn::after{content:'';position:absolute;inset:-14%;border-radius:50%;border:1px solid rgba(239,231,216,.7);opacity:0;animation:spl-ping 2.6s cubic-bezier(.2,.7,.3,1) 1.2s infinite}" +
  ".spl-seal-btn:focus-visible{box-shadow:0 0 0 2px var(--spl-paper),0 0 0 4px var(--spl-harbour)}" +
  ".spl-seal-btn:hover::after{animation-duration:1.6s}" +
  "@keyframes spl-ping{0%{opacity:.85;transform:scale(.82)}70%{opacity:0;transform:scale(1.18)}100%{opacity:0;transform:scale(1.18)}}" +
  ".spl-star{position:absolute;animation:spl-twinkle 3.2s ease-in-out infinite}" +
  "@keyframes spl-twinkle{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35) saturate(1.1)}}" +
  ".spl-close{position:absolute;display:grid;place-items:center;border:0;background:transparent;color:var(--spl-muted);cursor:pointer;border-radius:50%;padding:0}" +
  ".spl-close:hover{color:var(--spl-ink);background:rgba(43,36,31,.07)}" +
  ".spl-close:focus-visible{outline:2px solid var(--spl-harbour);outline-offset:1px}" +
  ".spl-copy{position:absolute;left:8%;right:8%;display:grid;text-align:center}" +
  ".spl-panel{grid-area:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .38s ease,transform .5s cubic-bezier(.2,.7,.2,1)}" +
  ".spl-panel[data-on='0']{opacity:0;transform:translateY(6px);pointer-events:none;transition-delay:0s}" +
  ".spl-panel[data-on='1']{opacity:1;transform:none;transition-delay:.45s}" +
  ".spl-eyebrow{margin:0;font-family:'Inter',ui-sans-serif,sans-serif;font-size:max(9px,calc(var(--spl-u)*1.95));font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:var(--spl-gold)}" +
  ".spl-head{margin:calc(var(--spl-u)*0.9) 0 0;font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:calc(var(--spl-u)*4.9);line-height:1.06;letter-spacing:-.01em;color:var(--spl-ink);text-wrap:balance}" +
  ".spl-body{margin:calc(var(--spl-u)*0.9) 0 0;max-width:34em;font-size:max(10px,calc(var(--spl-u)*2.45));line-height:1.4;color:var(--spl-muted)}" +
  ".spl-contacts{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--spl-u)*1.1) calc(var(--spl-u)*2.6);margin-top:calc(var(--spl-u)*1.1)}" +
  ".spl-contact-link{font-size:max(9.5px,calc(var(--spl-u)*2.15));font-weight:500;color:var(--spl-harbour);text-decoration:underline;text-underline-offset:3px}" +
  ".spl-contact-link:hover{color:var(--spl-ink)}" +
  ".spl-form{display:flex;align-items:stretch;width:100%;margin-top:calc(var(--spl-u)*1.4);border:1.5px solid rgba(27,22,18,.68);background:rgba(255,253,248,.82)}" +
  ".spl-input{flex:1;min-width:0;border:0;margin:0;background:transparent;font:inherit;font-size:max(12px,calc(var(--spl-u)*2.75));line-height:1.35;padding:calc(var(--spl-u)*1.8) calc(var(--spl-u)*2.4);min-height:calc(var(--spl-u)*10);color:var(--spl-ink);outline:none;resize:none;user-select:text;-webkit-user-select:text}" +
  ".spl-input::placeholder{color:#786a5e}" +
  ".spl-form:focus-within{box-shadow:0 0 0 2px rgba(17,17,17,.25)}" +
  ".spl-go{flex:none;border:0;margin:0;font:inherit;font-size:max(11px,calc(var(--spl-u)*2.55));font-weight:700;letter-spacing:.03em;text-transform:uppercase;padding:0 calc(var(--spl-u)*3.4);background:#1B1916;color:#F3F2EC;cursor:pointer;transition:background .2s ease}" +
  ".spl-go:hover{background:#3A352F}" +
  ".spl-go:focus-visible{outline:2px solid var(--spl-gold);outline-offset:2px}" +
  ".spl-go[disabled]{cursor:progress;opacity:.8}" +
  ".spl-note{margin:calc(var(--spl-u)*1.2) 0 0;min-height:1.4em;font-size:max(9.5px,calc(var(--spl-u)*2.3));color:var(--spl-error)}" +
  ".spl-link{margin-top:calc(var(--spl-u)*2.2);font-size:max(10.5px,calc(var(--spl-u)*2.7));color:var(--spl-harbour);text-decoration:underline;text-underline-offset:3px}" +
  ".spl-cover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:calc(var(--spl-u)*1.2)}" +
  ".spl-mono{font-family:'Playfair Display',Georgia,serif;font-size:calc(var(--spl-u)*9);line-height:1;color:var(--spl-gold);font-style:italic}" +
  ".spl-name{font-family:'Manrope',sans-serif;font-weight:700;letter-spacing:0.06em;font-size:calc(var(--spl-u)*4.8);color:var(--spl-ink)}" +
  ".spl-issue{font-family:'Inter',ui-sans-serif,sans-serif;font-size:max(8.5px,calc(var(--spl-u)*2));letter-spacing:.26em;text-transform:uppercase;color:var(--spl-muted)}" +
  ".spl-chrome{position:absolute;inset:0;display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:auto 1fr auto;align-items:center;column-gap:12px;padding:var(--spl-g);pointer-events:none;font-family:'Inter',ui-sans-serif,sans-serif;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:rgba(27,25,22,.82)}" +
  ".spl-label{grid-row:3;grid-column:1/-1;justify-self:start;display:flex;flex-wrap:wrap;gap:16px;align-items:center;pointer-events:auto;max-width:100%;transition:opacity .5s ease}" +
  ".spl-chrome-link{color:#1B1916;text-decoration:underline;text-underline-offset:4px;transition:opacity .2s}" +
  ".spl-chrome-link:hover{opacity:.65}" +
  ".spl-hint{grid-row:1;grid-column:2;justify-self:center;max-width:100%;text-align:center;text-wrap:balance;transition:opacity .5s ease}" +
  ".spl-pill{grid-row:1;grid-column:3;justify-self:end;margin-right:64px;pointer-events:auto;white-space:nowrap;font:inherit;letter-spacing:inherit;text-transform:inherit;color:#1B1916;background:rgba(243,242,236,.78);border:1px solid rgba(27,25,22,.32);border-radius:999px;padding:7px 14px;cursor:pointer;transition:background .25s ease,color .25s ease,opacity .5s ease}" +
  ".spl-pill:hover{background:#1B1916;color:#F3F2EC}" +
  ".spl-pill:focus-visible{outline:2px solid #1B1916;outline-offset:2px}" +
  "@container (max-width:640px){.spl-hint{grid-row:2;grid-column:1/-1;align-self:start;margin-top:12px}}" +
  ".spl-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}" +
  "@media (prefers-reduced-motion:reduce){.spl-seal-btn::after,.spl-star{animation:none}.spl-panel,.spl-hint,.spl-pill,.spl-label{transition:none}}";

type Size = { cw: number; ch: number };

export default function SealedPopupLetter({
  height = "min(100svh, 900px)",
  name = "SANJAY R",
  issue = "Chennai, India · Direct Contact",
  eyebrow = "Direct Contact",
  headline = "Let's create something meaningful.",
  body = "Open to full-stack commissions, AI engineering collaborations, and product builds.",
  placeholder = "you@studio.com",
  cta = "Send message",
  doneEyebrow = "Sealed and sent",
  doneHeadline = "Your note is already on its way.",
  doneLink = { label: "Email Sanjay directly", href: "mailto:sanjayramesh3524@gmail.com" },
  contactLinks = [],
  onSubscribe,
  className,
}: SealedPopupLetterProps) {
  const uid = React.useId().replace(/:/g, "");
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const worldRef = React.useRef<HTMLDivElement | null>(null);
  const envRef = React.useRef<HTMLDivElement | null>(null);
  const flapRef = React.useRef<HTMLDivElement | null>(null);
  const sealLoRef = React.useRef<HTMLDivElement | null>(null);
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const shadowRef = React.useRef<HTMLDivElement | null>(null);
  const shadowCardRef = React.useRef<HTMLDivElement | null>(null);
  const shadowLidRef = React.useRef<HTMLDivElement | null>(null);
  const lidRef = React.useRef<HTMLDivElement | null>(null);
  const copyRef = React.useRef<HTMLDivElement | null>(null);
  const chromeRef = React.useRef<HTMLDivElement | null>(null);
  const layerRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const inputRef = React.useRef<HTMLTextAreaElement | null>(null);

  const [size, setSize] = React.useState<Size>({ cw: 0, ch: 0 });
  const [opened, setOpened] = React.useState(false);
  const [closer, setCloser] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "sending" | "done">("idle");
  const [note, setNote] = React.useState("");

  const live = React.useRef({
    t: 0,
    dir: 0,
    yaw: 0,
    pitch: 0,
    yawT: 0,
    pitchT: 0,
    hx: 0,
    hy: 0,
    view: 0,
    viewT: 0,
    drag: null as null | { id: number; x: number; y: number },
    reduced: false,
    visible: true,
    size: { cw: 0, ch: 0 } as Size,
    clock: 0,
  });

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const s = { cw: Math.round(r.width), ch: Math.round(r.height) };
      live.current.size = s;
      setSize((p) => (p.cw === s.cw && p.ch === s.ch ? p : s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      live.current.reduced = mq.matches;
    };
    onMq();
    mq.addEventListener("change", onMq);
    const pin = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.scrollTop || t.scrollLeft) {
        t.scrollTop = 0;
        t.scrollLeft = 0;
      }
    };
    el.addEventListener("scroll", pin, true);
    const io = new IntersectionObserver((es) => {
      live.current.visible = es[0]?.isIntersecting ?? true;
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("scroll", pin, true);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const W = cardWidth(size.cw || 1200, size.ch || 760);
  const h = W * 0.6;
  const EW = W * 1.08;
  const EH = W * 0.7;

  React.useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const L = live.current;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!L.visible) return;
      L.clock += dt;
      if (L.dir !== 0) {
        if (L.reduced) L.t = L.dir > 0 ? END : 0;
        else L.t += dt * (L.dir > 0 ? 1 : -1.35);
        if (L.t >= END) {
          L.t = END;
          L.dir = 0;
        } else if (L.t <= 0) {
          L.t = 0;
          L.dir = 0;
        }
      }
      const k = (rate: number) => 1 - Math.exp(-rate * dt);
      if (!L.drag && !L.reduced) {
        L.yaw += (L.yawT + L.hx * 5 - L.yaw) * k(5);
        L.pitch += (L.pitchT - L.hy * 4 - L.pitch) * k(5);
      } else {
        L.yaw += (L.yawT - L.yaw) * k(L.reduced ? 60 : 10);
        L.pitch += (L.pitchT - L.pitch) * k(L.reduced ? 60 : 10);
      }
      L.view += (L.viewT - L.view) * k(L.reduced ? 60 : 3.2);
      draw();
    };
    const draw = () => {
      const { cw, ch } = L.size;
      if (!cw || !ch) return;
      const cardW = cardWidth(cw, ch);
      const cardH = cardW * 0.6;
      const envH = cardW * 0.7;
      const p = pose(L.t);
      const phi = fold(p.open);
      const rad = (FOLD_OPEN * Math.PI) / 180;
      const sway = L.reduced ? 0 : 1;
      const idle = Math.sin(L.clock * 1.1) * sway;
      const oy = Math.min(28, ch * 0.032) * (1 - L.view);

      const P = cardW * 4.4;
      const mag = Math.max(
        0.42,
        Math.min(1.06, (cw - 64) / (cardW * 1.12), (ch * 0.72) / (cardW * 1.24))
      );
      const zoomZ = P * (1 - 1 / mag);
      const v = L.view;
      const yaw = L.yaw - v * (cw < cardW * 1.7 ? 0 : 14);
      const pitch = L.pitch - 4 + v * 9 + idle * 0.8 * (1 - p.exit);
      const world = worldRef.current;
      if (world) {
        world.style.transform =
          "translate3d(0," +
          (oy + v * cardH * 0.12).toFixed(2) +
          "px," +
          (v * zoomZ).toFixed(2) +
          "px) rotateX(" +
          pitch.toFixed(3) +
          "deg) rotateY(" +
          yaw.toFixed(3) +
          "deg)";
      }

      const envY0 = cardH * 0.12 + idle * 3 * (1 - p.flap);
      const envY = envY0 + p.slide * cardW * 0.3 + p.exit * (ch * 0.5 + cardW * 0.9);
      const envFade = 1 - clamp01((p.exit - 0.45) / 0.5);
      const env = envRef.current;
      if (env) {
        env.style.transform = "translate3d(0," + envY.toFixed(2) + "px,0)";
        env.style.setProperty("--spl-env-o", envFade.toFixed(3));
      }
      const flap = flapRef.current;
      if (flap) {
        flap.style.transform =
          "translate3d(0," +
          (-envH / 2).toFixed(2) +
          "px," +
          (4 - 6 * p.flap).toFixed(2) +
          "px) rotateX(" +
          (178 * p.flap).toFixed(2) +
          "deg)";
      }
      const sealLo = sealLoRef.current;
      if (sealLo) {
        sealLo.style.transform =
          "translate3d(0," +
          (p.crack * cardW * 0.012).toFixed(2) +
          "px,4.6px) rotate(" +
          (p.crack * 5).toFixed(2) +
          "deg)";
      }

      const cardPre =
        envY0 + p.slide * cardW * 0.3 - envH / 2 + cardW * 0.04 - p.slide * cardH * 0.97;
      const mid = -cardH * 0.5;
      const settled = cardH * 0.5 - cardH * Math.cos(rad) * 0.5 + cardH * 0.02;
      const cardY =
        cardPre + (mid - cardPre) * p.exit + (settled - mid) * (0.55 * p.tip + 0.45 * p.open);
      const cardZ = p.exit * cardW * 0.05;
      const tilt = -FOLD_OPEN * (1 - p.tip);
      const card = cardRef.current;
      const cardT =
        "translate3d(0," +
        cardY.toFixed(2) +
        "px," +
        cardZ.toFixed(2) +
        "px) rotateX(" +
        tilt.toFixed(3) +
        "deg)";
      if (card) card.style.transform = cardT;
      const lidT = "rotateX(" + lidTurn(phi).toFixed(3) + "deg) translateZ(-1.5px)";
      const lid = lidRef.current;
      if (lid) lid.style.transform = lidT;

      ART.layers.forEach((ly, i) => {
        const el = layerRefs.current[i];
        if (!el) return;
        const kk = p.pop[i];
        const s = ly.s * cardH;
        const py = s * Math.cos(rad);
        const pz = 0.6 + i * 0.3 + s * Math.sin(rad);
        el.style.transform =
          "translate3d(0," +
          py.toFixed(2) +
          "px," +
          pz.toFixed(2) +
          "px) rotateX(" +
          layerTilt(FOLD_OPEN, kk).toFixed(3) +
          "deg) translateY(" +
          (-ly.lift * cardH).toFixed(2) +
          "px)";
        el.style.opacity = clamp01(kk / 0.08).toFixed(3);
      });

      const sh = shadowRef.current;
      if (sh) {
        sh.style.transform =
          "translate3d(" +
          (cardW * 0.06).toFixed(2) +
          "px," +
          (cardW * 0.1).toFixed(2) +
          "px," +
          (-cardW * 0.2).toFixed(2) +
          "px) scale3d(1,1,0.02)";
        sh.style.opacity = (
          0.85 *
          (1 - v * 0.75) *
          Math.max(p.exit, 0.55 * p.slide)
        ).toFixed(3);
      }
      const sc = shadowCardRef.current;
      if (sc) sc.style.transform = cardT;
      const sl = shadowLidRef.current;
      if (sl) sl.style.transform = lidT;

      const cp = copyRef.current;
      if (cp) {
        cp.style.opacity = p.copy.toFixed(3);
        cp.style.transform = "translateY(" + ((1 - p.copy) * 8).toFixed(2) + "px)";
      }
      const cr = chromeRef.current;
      if (cr) cr.style.setProperty("--spl-chrome", p.chrome.toFixed(3));
      const root = rootRef.current;
      if (root) {
        root.style.setProperty("--spl-crease", (0.35 * p.open).toFixed(3));
        root.style.setProperty("--spl-stars", p.stars.toFixed(3));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const play = React.useCallback((dir: 1 | -1) => {
    live.current.dir = dir;
    setOpened(dir > 0);
    if (dir < 0) {
      setCloser(false);
      live.current.viewT = 0;
      live.current.yawT = 0;
      live.current.pitchT = 0;
    }
  }, []);

  React.useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") play(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, play]);

  const interactive = (t: EventTarget | null) =>
    !!(t as HTMLElement | null)?.closest?.("input,button,a,textarea,select,label");

  const onPointerDown = (e: React.PointerEvent) => {
    if (interactive(e.target) || e.button !== 0) return;
    live.current.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    stageRef.current?.setAttribute("data-drag", "1");
    stageRef.current?.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const L = live.current;
    const r = rootRef.current?.getBoundingClientRect();
    if (r && e.pointerType === "mouse") {
      L.hx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      L.hy = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }
    if (!L.drag || L.drag.id !== e.pointerId) return;
    const dx = e.clientX - L.drag.x;
    const dy = e.clientY - L.drag.y;
    L.drag.x = e.clientX;
    L.drag.y = e.clientY;
    L.yawT = Math.max(-32, Math.min(32, L.yawT + dx * 0.28));
    L.pitchT = Math.max(-18, Math.min(18, L.pitchT - dy * 0.2));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const L = live.current;
    if (L.drag && L.drag.id === e.pointerId) {
      L.drag = null;
      stageRef.current?.removeAttribute("data-drag");
    }
  };
  const onPointerLeave = () => {
    live.current.hx = 0;
    live.current.hy = 0;
  };
  const onDoubleClick = (e: React.MouseEvent) => {
    if (interactive(e.target)) return;
    live.current.yawT = 0;
    live.current.pitchT = 0;
  };

  const toggleCloser = () => {
    const next = !closer;
    setCloser(next);
    live.current.viewT = next ? 1 : 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = (inputRef.current?.value || "").trim();
    if (message.length < 3) {
      setNote("Please write a short project description or message.");
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    setNote("");
    setStatus("sending");
    try {
      await onSubscribe?.(message);
      setStatus("done");
    } catch {
      setStatus("idle");
      setNote("Could not open WhatsApp. Please try again.");
    }
  };

  const flapPoly = (inset: number) => {
    const tipY = EH * 0.6 - inset;
    const pts = ["0px 0px", EW.toFixed(1) + "px 0px"];
    pts.push(...tornEdge(EW - inset, inset * 0.3, EW / 2, tipY, 26, W * 0.004, 7));
    pts.push((EW / 2).toFixed(1) + "px " + tipY.toFixed(1) + "px");
    pts.push(...tornEdge(EW / 2, tipY, inset, inset * 0.3, 26, W * 0.004, 19));
    return "polygon(" + pts.join(",") + ")";
  };
  const pocketPoly =
    "polygon(0px 0px," +
    (EW / 2).toFixed(1) +
    "px " +
    (EH * 0.5).toFixed(1) +
    "px," +
    EW.toFixed(1) +
    "px 0px," +
    EW.toFixed(1) +
    "px " +
    EH.toFixed(1) +
    "px,0px " +
    EH.toFixed(1) +
    "px)";
  const sealD = W * 0.2;
  const sealY = -EH / 2 + EH * 0.56;
  const crack = (top: boolean) => {
    const pts = tornEdge(0, sealD * 0.46, sealD, sealD * 0.54, 9, sealD * 0.05, 31);
    const line = [
      "0px " + (sealD * 0.46).toFixed(1) + "px",
      ...pts,
      sealD.toFixed(1) + "px " + (sealD * 0.54).toFixed(1) + "px",
    ];
    return top
      ? "polygon(0px 0px," + sealD.toFixed(1) + "px 0px," + line.slice().reverse().join(",") + ")"
      : "polygon(" +
          line.join(",") +
          "," +
          sealD.toFixed(1) +
          "px " +
          sealD.toFixed(1) +
          "px,0px " +
          sealD.toFixed(1) +
          "px)";
  };

  const sheet = (bleed: "top" | "bottom") => (
    <img
      src={SITE + ART.sheet.src}
      alt=""
      width={Math.round(W)}
      height={Math.round(h * 1.1)}
      draggable={false}
      style={{
        position: "absolute",
        left: 0,
        width: W,
        height: h * 1.1,
        maxWidth: "none",
        top: bleed === "top" ? -h * 0.1 : 0,
      }}
    />
  );

  const vars = {
    "--spl-ink": INK,
    "--spl-muted": MUTED,
    "--spl-paper": PAPER,
    "--spl-harbour": HARBOUR,
    "--spl-gold": GOLD,
    "--spl-error": ERROR,
    "--spl-wall-hi": WALL_HI,
    "--spl-wall-lo": WALL_LO,
    "--spl-u": (W / 100).toFixed(3) + "px",
    "--spl-g": "clamp(16px, 3cqw, 32px)",
    "--spl-blur": Math.round(W * 0.04) + "px",
    "--color-background": WALL_LO,
    "--color-foreground": PAPER,
  } as React.CSSProperties;

  const leafEnv = { opacity: "var(--spl-env-o)" } as unknown as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className={"spl-root" + (className ? " " + className : "")}
      style={{
        height,
        width: "100%",
        ...vars,
      }}
    >
      <style>{CSS}</style>
      <div className="spl-wall" aria-hidden="true" />
      <svg className="spl-grain" aria-hidden="true">
        <filter id={uid + "g"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter={"url(#" + uid + "g)"} />
      </svg>

      <div
        ref={stageRef}
        className="spl-stage"
        style={{ perspective: Math.round(W * 4.4) + "px", perspectiveOrigin: "50% 42%" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        onDoubleClick={onDoubleClick}
      >
        <div ref={worldRef} className="spl-world">
          {/* Cast shadows */}
          <div ref={shadowRef} className="spl-g" aria-hidden="true">
            <div ref={shadowCardRef} className="spl-g">
              <div ref={shadowLidRef} className="spl-g">
                <div className="spl-shadow" style={{ left: -W / 2, top: -h, width: W, height: h }} />
              </div>
              <div className="spl-g" style={{ transform: "rotateX(" + FOLD_OPEN + "deg)" }}>
                <div className="spl-shadow" style={{ left: -W / 2, top: 0, width: W, height: h }} />
              </div>
            </div>
          </div>

          {/* Envelope */}
          <div ref={envRef} className="spl-g">
            <div
              className="spl-shadow"
              aria-hidden="true"
              style={{
                ...leafEnv,
                left: -EW / 2 + W * 0.05,
                top: -EH / 2 + W * 0.06,
                width: EW,
                height: EH,
                transform: "translateZ(" + (-W * 0.3).toFixed(1) + "px)",
              }}
            />
            <div
              className="spl-face"
              aria-hidden="true"
              style={{
                ...leafEnv,
                left: -EW / 2,
                top: -EH / 2,
                width: EW,
                height: EH,
                transform: "translateZ(-2px)",
              }}
            >
              <img className="spl-fill" src={SITE + ART.liner} alt="" draggable={false} />
              <div
                className="spl-shade"
                style={{ background: "linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.4))" }}
              />
            </div>
            <div
              className="spl-face"
              aria-hidden="true"
              style={{
                ...leafEnv,
                left: -EW / 2,
                top: -EH / 2,
                width: EW,
                height: EH,
                transform: "translateZ(3px)",
                clipPath: pocketPoly,
              }}
            >
              <img className="spl-fill" src={SITE + ART.kraft} alt="" draggable={false} />
              <div
                className="spl-shade"
                style={{
                  background:
                    "linear-gradient(" +
                    Math.round((Math.atan2(EH, EW / 2) * 180) / Math.PI) +
                    "deg,transparent 49.6%,rgba(70,48,30,.16) 50%,rgba(255,250,240,.12) 50.6%,transparent 52%)," +
                    "linear-gradient(-" +
                    Math.round((Math.atan2(EH, EW / 2) * 180) / Math.PI) +
                    "deg,transparent 49.6%,rgba(70,48,30,.16) 50%,rgba(255,250,240,.12) 50.6%,transparent 52%)," +
                    "radial-gradient(90% 70% at 35% 25%,rgba(255,248,236,.22),transparent 70%),linear-gradient(180deg,transparent 60%,rgba(40,26,16,.18))",
                }}
              />
            </div>

            <div ref={flapRef} className="spl-g">
              <div
                className="spl-face"
                aria-hidden="true"
                style={{ ...leafEnv, left: -EW / 2, top: 0, width: EW, height: EH * 0.62 }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    clipPath: flapPoly(0),
                    background:
                      "linear-gradient(135deg,#e6c27a,#9a6d2a 45%,#f1d796 70%,#a5762f)",
                  }}
                />
                <div style={{ position: "absolute", inset: 0, clipPath: flapPoly(W * 0.008) }}>
                  <img
                    className="spl-fill"
                    src={SITE + ART.kraft}
                    alt=""
                    draggable={false}
                    style={{ objectPosition: "50% 0%" }}
                  />
                  <div
                    className="spl-shade"
                    style={{
                      background:
                        "linear-gradient(180deg,rgba(255,250,240,.16),rgba(60,40,20,.12))",
                    }}
                  />
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: EW / 2 - sealD / 2,
                    top: EH * 0.56 - sealD / 2,
                    width: sealD,
                    height: sealD,
                    clipPath: crack(true),
                  }}
                >
                  <img
                    src={SITE + ART.seal.src}
                    alt=""
                    width={Math.round(sealD)}
                    height={Math.round(sealD)}
                    draggable={false}
                    style={{
                      width: sealD,
                      height: sealD,
                      filter: "drop-shadow(1px 2px 2px rgba(40,10,6,.45))",
                    }}
                  />
                </div>
              </div>
              <div
                className="spl-face"
                aria-hidden="true"
                style={{
                  ...leafEnv,
                  left: -EW / 2,
                  top: 0,
                  width: EW,
                  height: EH * 0.62,
                  transform: "rotateY(180deg)",
                  clipPath: flapPoly(0),
                }}
              >
                <img className="spl-fill" src={SITE + ART.liner} alt="" draggable={false} />
                <div
                  className="spl-shade"
                  style={{ background: "linear-gradient(0deg,rgba(0,0,0,.25),transparent 60%)" }}
                />
              </div>
            </div>

            <div
              ref={sealLoRef}
              className="spl-g"
              style={{ left: -sealD / 2, top: sealY - sealD / 2 }}
            >
              <div
                className="spl-face"
                aria-hidden="true"
                style={{
                  ...leafEnv,
                  left: 0,
                  top: 0,
                  width: sealD,
                  height: sealD,
                  clipPath: crack(false),
                }}
              >
                <img
                  src={SITE + ART.seal.src}
                  alt=""
                  width={Math.round(sealD)}
                  height={Math.round(sealD)}
                  draggable={false}
                  style={{ width: sealD, height: sealD }}
                />
              </div>
            </div>

            <button
              type="button"
              className="spl-seal-btn"
              aria-label="Break the seal and open the letter"
              disabled={opened}
              tabIndex={opened ? -1 : 0}
              onClick={() => play(1)}
              style={{
                left: -sealD * 0.55,
                top: sealY - sealD * 0.55,
                width: sealD * 1.1,
                height: sealD * 1.1,
                transform: "translateZ(6px)",
                pointerEvents: opened ? "none" : "auto",
              }}
            />
          </div>

          {/* Folded Card */}
          <div ref={cardRef} className="spl-g" data-live={opened ? "1" : "0"}>
            <div ref={lidRef} className="spl-g">
              <div className="spl-face" style={{ left: -W / 2, top: -h, width: W, height: h }}>
                {sheet("bottom")}
                <div
                  className="spl-shade"
                  style={{
                    background:
                      "radial-gradient(70% 60% at 52% 92%,rgba(255,196,120,.34),transparent 70%),linear-gradient(180deg,rgba(255,255,255,0) 70%,rgba(60,40,24,var(--spl-crease)))",
                  }}
                />
                {STARS.map(([x, y, s, n, d], i) => {
                  const st = ART.stars[n];
                  return (
                    <img
                      key={i}
                      className="spl-star"
                      src={SITE + st.src}
                      alt=""
                      draggable={false}
                      width={Math.round(W * s)}
                      height={Math.round(W * s)}
                      style={{
                        left: W * x,
                        top: h * y,
                        width: W * s,
                        height: W * s,
                        animationDelay: d + "s",
                        opacity: "var(--spl-stars)" as unknown as number,
                      }}
                    />
                  );
                })}
                <button
                  type="button"
                  className="spl-close"
                  aria-label="Close the letter"
                  tabIndex={opened ? 0 : -1}
                  disabled={!opened}
                  onClick={() => play(-1)}
                  style={{
                    right: W * 0.03,
                    top: W * 0.03,
                    width: W * 0.075,
                    height: W * 0.075,
                  }}
                >
                  <svg width={W * 0.034} height={W * 0.034} viewBox="0 0 10 10" aria-hidden="true">
                    <path
                      d="M1 1l8 8M9 1L1 9"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
              <div
                className="spl-face"
                aria-hidden="true"
                style={{
                  left: -W / 2,
                  top: -h,
                  width: W,
                  height: h,
                  transform: "rotateX(180deg)",
                }}
              >
                {sheet("top")}
                <div className="spl-cover">
                  <span className="spl-mono">{name.charAt(0)}</span>
                  <span className="spl-name">{name}</span>
                  <span className="spl-issue">{issue}</span>
                </div>
              </div>
            </div>

            {ART.layers.map((ly, i) => {
              const lw = W * ly.wf;
              const lh = (lw * ly.h) / ly.w;
              return (
                <div
                  key={ly.src}
                  ref={(el) => {
                    layerRefs.current[i] = el;
                  }}
                  className="spl-face"
                  aria-hidden="true"
                  style={{
                    left: -lw / 2 + ly.x * W,
                    top: -lh,
                    width: lw,
                    height: lh,
                    overflow: "visible",
                    transformOrigin: "50% 100%",
                    opacity: 0,
                  }}
                >
                  <img
                    src={SITE + ly.src}
                    alt=""
                    width={Math.round(lw)}
                    height={Math.round(lh)}
                    draggable={false}
                    style={{
                      width: lw,
                      height: lh,
                      filter:
                        status === "done" && i === 1 ? "brightness(1.06) saturate(1.08)" : undefined,
                      transition: "filter 1.2s ease",
                    }}
                  />
                </div>
              );
            })}

            <div className="spl-g" style={{ transform: "rotateX(" + FOLD_OPEN + "deg)" }}>
              <div className="spl-face" style={{ left: -W / 2, top: 0, width: W, height: h }}>
                {sheet("top")}
                <div
                  className="spl-shade"
                  style={{
                    background:
                      "linear-gradient(180deg,rgba(60,40,24,var(--spl-crease)),rgba(60,40,24,0) 14%)",
                  }}
                />
                <div ref={copyRef} className="spl-copy" style={{ top: h * 0.21, opacity: 0 }}>
                  <div
                    className="spl-panel"
                    data-on={status === "done" ? "0" : "1"}
                    aria-hidden={status === "done"}
                  >
                    <p className="spl-eyebrow">· {eyebrow} ·</p>
                    <h2 className="spl-head">{headline}</h2>
                    <p className="spl-body">{body}</p>
                    {contactLinks.length > 0 && (
                      <div className="spl-contacts">
                        {contactLinks.map((cl) => (
                          <a
                            key={cl.label}
                            href={cl.href}
                            target={cl.external ? "_blank" : undefined}
                            rel={cl.external ? "noopener noreferrer" : undefined}
                            tabIndex={opened && status !== "done" ? 0 : -1}
                            className="spl-contact-link"
                          >
                            {cl.label}
                          </a>
                        ))}
                      </div>
                    )}
                    <form className="spl-form" onSubmit={submit} noValidate>
                      <label className="spl-sr" htmlFor={uid + "e"}>
                        Project description
                      </label>
                      <textarea
                        ref={inputRef}
                        id={uid + "e"}
                        rows={2}
                        className="spl-input"
                        name="description"
                        placeholder={placeholder}
                        tabIndex={opened && status !== "done" ? 0 : -1}
                        aria-invalid={note ? true : undefined}
                        aria-describedby={uid + "n"}
                        onInput={() => note && setNote("")}
                      />
                      <button
                        type="submit"
                        className="spl-go"
                        disabled={status === "sending"}
                        tabIndex={opened && status !== "done" ? 0 : -1}
                      >
                        {status === "sending" ? "Opening..." : cta}
                      </button>
                    </form>
                    <p id={uid + "n"} className="spl-note" role="status" aria-live="polite">
                      {note}
                    </p>
                  </div>
                  <div
                    className="spl-panel"
                    data-on={status === "done" ? "1" : "0"}
                    aria-hidden={status !== "done"}
                  >
                    <p className="spl-eyebrow">· {doneEyebrow} ·</p>
                    <h2 className="spl-head" style={{ maxWidth: "14em" }}>
                      {doneHeadline}
                    </h2>
                    <a
                      className="spl-link"
                      href={doneLink.href}
                      tabIndex={status === "done" ? 0 : -1}
                    >
                      {doneLink.label}
                    </a>
                  </div>
                </div>
              </div>
              <div
                className="spl-face"
                aria-hidden="true"
                style={{
                  left: -W / 2,
                  top: 0,
                  width: W,
                  height: h,
                  transform: "rotateX(180deg)",
                }}
              >
                {sheet("bottom")}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={chromeRef}
        className="spl-chrome"
        style={{ "--spl-chrome": 0 } as React.CSSProperties}
      >
        <span
          className="spl-hint"
          aria-live="polite"
          style={{
            opacity: (closer ? 0 : opened ? "var(--spl-chrome)" : 1) as unknown as number,
          }}
        >
          {opened ? "Hold and drag to inspect · Double-click to reset" : "Press the seal to open"}
        </span>
        <button
          type="button"
          className="spl-pill"
          onClick={toggleCloser}
          aria-pressed={closer}
          disabled={!opened}
          tabIndex={opened ? 0 : -1}
          style={{
            opacity: "var(--spl-chrome)" as unknown as number,
            pointerEvents: opened ? "auto" : "none",
          }}
        >
          {closer ? "Step back" : "Look closer"}
        </button>
      </div>
    </div>
  );
}
