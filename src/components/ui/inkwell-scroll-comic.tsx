"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"

/**
 * Inkwell Scroll Comic (Full-Bleed Hero Edition)
 *
 * Three hand-inked panels with one ochre spot colour, one camera.
 * Fills 100% of the viewport width and height with zero wasted outer margins.
 */

export type ComicLink = { label: string; href: string }

export type InkwellScrollComicProps = {
  height?: number | string
  name?: string
  captions?: string[]
  outro?: string
  cta?: ComicLink
  assets?: string
  fullBleed?: boolean
  onExploreClick?: () => void
  className?: string
}

const PAPER = "#FAEBD7"
const INK = "#211D19"
const OCHRE = "#8B5E3C"
const RED = "#711A11"
const CREAM = "#F6ECD6"

const SERIF = 'var(--font-display, "Manrope", "Inter", sans-serif)'
const TYPE = 'var(--font-sans, "Inter", sans-serif)'
const IMG = "/comic/"

const DEFAULT_CAPTIONS = [
  "Chapter I. Every idea starts the same way: a blank page and a problem worth solving.",
  "So I start building — from clean interfaces to full-stack architecture.",
  "Then the intelligence layer takes shape, across vision and data.",
  "I'm Sanjay R. I engineer digital products, AI systems and real-world IoT solutions.",
  "Step by step, from Chennai classrooms to client launches and hackathons.",
  "Until every line of code and circuit comes together with purpose.",
]

const WALK = { w: 1536, h: 1024, fx: 0.52, fy: 0.68 }
const FACE = { w: 1024, h: 1536, fx: 0.6, fy: 0.34 }
const STEPS = { w: 1536, h: 1024, fx: 0.5, fy: 0.62 }
const MOON = { x: 596 / 1536, y: 19 / 1024, s: 341 / 1536 }
const DISC = { x: 765.3 / 1536, y: 440.8 / 1024, r: 56 / 1536 }

// #region timeline
export const iscClamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const iscSpan = (p: number, a: number, b: number) => iscClamp((p - a) / (b - a))
export const iscEaseOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const iscEaseInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const iscLerp = (a: number, b: number, t: number) => a + (b - a) * t
export const iscDamp = (dt: number, tau: number) => 1 - Math.exp(-dt / tau)
export const iscTyped = (len: number, t: number) => Math.round(len * iscClamp(t))

export const ISC_BEATS = {
  pullBack: [0, 0.1],
  cap: [[0, 0.05], [0.19, 0.25], [0.42, 0.47], [0.47, 0.53], [0.68, 0.73], [0.75, 0.8]],
  handIn: [0.07, 0.13],
  faceIn: [0.14, 0.2],
  aOut: [0.28, 0.38],
  faceGrow: [0.3, 0.42],
  bOut: [0.55, 0.61],
  cIn: [0.6, 0.68],
  moonRise: [0.61, 0.74],
  bootIn: [0.71, 0.77],
  push: [0.8, 0.93],
  flood: [0.88, 0.95],
  outro: [0.94, 0.995],
} as const

export function iscCover(iw: number, ih: number, fw: number, fh: number, z: number, fx: number, fy: number) {
  const s = Math.max(fw / iw, fh / ih) * z
  const w = iw * s, h = ih * s
  const x = iscClamp(fw / 2 - fx * w, fw - w, 0)
  const y = iscClamp(fh / 2 - fy * h, fh - h, 0)
  return { x, y, w, h }
}
// #endregion

const ISC_CSS = `
.isc-root { position: relative; width: 100%; overflow: hidden; font-family: var(--isc-type); }
.isc-root *, .isc-root *::before, .isc-root *::after { box-sizing: border-box; }
.isc-scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: auto; scrollbar-width: none; }
.isc-scroll::-webkit-scrollbar { display: none; }
.isc-track { position: relative; width: 100%; }
.isc-stage { position: sticky; top: 0; width: 100%; overflow: hidden; perspective: 1400px; }
.isc-grain { position: absolute; inset: 0; pointer-events: none; opacity: 0.35; background-image: radial-gradient(rgba(60,40,10,0.06) 1px, transparent 1px); background-size: 3px 3px; z-index: 2; }
.isc-nav { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px var(--isc-g); z-index: 60; pointer-events: none; }
.isc-nav a, .isc-nav button { pointer-events: auto; }
.isc-ch { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; padding: 5px 10px; background: var(--isc-cream); border: 1.5px solid var(--isc-ink); color: var(--isc-ink); box-shadow: 2px 2px 0 rgba(11,10,9,0.22); }
.isc-cta { display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border: 1.5px solid var(--isc-ink); background: var(--isc-ink); color: var(--isc-paper); font-family: var(--isc-type); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.14em; text-decoration: none; border-radius: 0; box-shadow: 3px 3px 0 rgba(11,10,9,0.25); transition: transform 0.25s cubic-bezier(.2,.8,.2,1), box-shadow 0.25s cubic-bezier(.2,.8,.2,1); cursor: pointer; }
.isc-cta:hover, .isc-cta:focus-visible { transform: translate(-1px,-1px); box-shadow: 5px 5px 0 rgba(11,10,9,0.3); }
.isc-panel { position: absolute; left: 0; top: 0; transform-origin: 50% 0%; }
.isc-frame { position: absolute; inset: 0; overflow: hidden; background: var(--isc-ink); border: 2px solid var(--isc-ink); }
.isc-frame-bleed { position: absolute; inset: 0; overflow: hidden; background: var(--isc-ink); }
.isc-cam { position: absolute; left: 0; top: 0; }
.isc-img { position: absolute; display: block; max-width: none; user-select: none; -webkit-user-drag: none; pointer-events: none; }
.isc-inset { position: absolute; left: 0; top: 0; overflow: hidden; background: var(--isc-paper); border: 2px solid var(--isc-ink); box-shadow: 5px 5px 0 rgba(11,10,9,0.25); z-index: 4; }
.isc-cap { position: absolute; left: 0; top: 0; z-index: 6; display: grid; margin: 0; padding: 10px 13px 11px; background: var(--isc-cream); border: 1.5px solid var(--isc-ink); color: var(--isc-ink); font-size: var(--isc-cap-fs); font-weight: 500; line-height: 1.48; box-shadow: 3px 3px 0 rgba(11,10,9,0.2); }
.isc-cap > span { grid-area: 1 / 1; }
.isc-cap .isc-ghost { visibility: hidden; }
.isc-caret { display: inline-block; width: 0.5em; height: 1em; margin-left: 2px; vertical-align: -0.14em; background: var(--isc-ink); animation: isc-blink 0.9s steps(1) infinite; }
@keyframes isc-blink { 50% { opacity: 0; } }
.isc-title { position: absolute; left: 0; top: 0; z-index: 5; margin: 0; font-family: var(--isc-serif); font-weight: 800; line-height: 0.92; letter-spacing: -0.03em; color: var(--isc-cream); white-space: nowrap; }
.isc-title-ch { display: inline-block; }
.isc-disc { position: absolute; left: 0; top: 0; border-radius: 50%; background: var(--isc-red); z-index: 40; pointer-events: none; }
.isc-outro { position: absolute; left: 0; right: 0; z-index: 50; margin: 0; padding: 0 var(--isc-g); text-align: center; color: var(--isc-cream); }
.isc-outro-t { display: block; font-family: var(--isc-serif); font-weight: 700; line-height: 1.05; letter-spacing: -0.025em; }
.isc-outro-s { display: block; margin-top: 16px; font-family: var(--isc-type); font-size: 12px; text-transform: uppercase; letter-spacing: 0.18em; opacity: 0.85; }
.isc-hint { position: absolute; right: var(--isc-g); bottom: 16px; z-index: 30; font-size: 11px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.16em; color: var(--isc-ink); background: var(--isc-cream); border: 1.5px solid var(--isc-ink); box-shadow: 2px 2px 0 rgba(11,10,9,0.2); padding: 5px 11px; }
.isc-hero-card { position: absolute; left: var(--isc-g); bottom: 26px; z-index: 25; max-width: min(680px, calc(100% - 2 * var(--isc-g))); background: transparent; border: none; box-shadow: none; padding: 0; pointer-events: auto; }
.isc-hero-adapt { text-shadow: 0 1px 14px rgba(250, 235, 215, 0.96), 0 0 6px rgba(250, 235, 215, 0.9); }
.isc-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
@media (max-width: 768px) {
  .isc-hero-card { left: 16px; right: 16px; bottom: 18px; max-width: none; padding: 0; }
  .isc-hint { display: none; }
}
@media (prefers-reduced-motion: reduce) { .isc-caret { animation: none; } .isc-cta { transition: none; } }
`

type Box = { x: number; y: number; w: number; h: number }

export function InkwellScrollComic({
  height = "calc(100svh - 72px)",
  name = "SANJAY R",
  captions = DEFAULT_CAPTIONS,
  outro = "From digital experiences to intelligent systems.",
  cta = { label: "Say hello", href: "#contact" },
  assets = IMG,
  fullBleed = true,
  onExploreClick,
  className,
}: InkwellScrollComicProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const scrollRef = React.useRef(null as HTMLDivElement | null)
  const trackRef = React.useRef(null as HTMLDivElement | null)
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const aRef = React.useRef(null as HTMLDivElement | null)
  const bRef = React.useRef(null as HTMLDivElement | null)
  const cRef = React.useRef(null as HTMLDivElement | null)
  const capRefs = React.useRef([] as (HTMLParagraphElement | null)[])
  const typedRefs = React.useRef([] as (HTMLSpanElement | null)[])
  const discRef = React.useRef(null as HTMLDivElement | null)
  const outroRef = React.useRef(null as HTMLParagraphElement | null)
  const chRef = React.useRef(null as HTMLSpanElement | null)
  const hintRef = React.useRef(null as HTMLSpanElement | null)
  const heroOverlayRef = React.useRef(null as HTMLDivElement | null)

  React.useEffect(() => {
    const root = rootRef.current, scroller = scrollRef.current, track = trackRef.current, stage = stageRef.current
    const A = aRef.current, Bp = bRef.current, C = cRef.current, disc = discRef.current, outroEl = outroRef.current
    if (!root || !scroller || !track || !stage || !A || !Bp || !C || !disc || !outroEl) return
    const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const q = (el: Element, s: string) => el.querySelector(s) as HTMLElement
    const aCam = q(A, ".isc-cam"), bCam = q(Bp, ".isc-cam"), cCam = q(C, ".isc-cam")
    const aImg = q(A, ".isc-img"), bImg = q(Bp, ".isc-img"), cImg = q(C, "[data-isc-steps]"), moon = q(C, "[data-isc-moon]")
    const title = q(A, ".isc-title")
    const titleChars = Array.from(title.querySelectorAll(".isc-title-ch")) as HTMLElement[]
    const hand = q(A, "[data-isc-hand]"), boot = q(C, "[data-isc-boot]")
    const handImg = q(hand, "img"), bootImg = q(boot, "img")
    const B = ISC_BEATS

    let W = 0, H = 0, G = 28, portrait = false
    let wide: Box = { x: 0, y: 0, w: 0, h: 0 }, tall: Box = { x: 0, y: 0, w: 0, h: 0 }
    let insetW = 0

    const layout = () => {
      const rr = root.getBoundingClientRect()
      W = rr.width
      H = rr.height
      stage.style.height = H + "px"
      G = W < 640 ? 14 : 28
      portrait = W < H * 0.9
      root.style.setProperty("--isc-g", G + "px")
      track.style.height = H * 6.5 + "px"

      if (fullBleed) {
        wide = { x: 0, y: 0, w: W, h: H }
      } else {
        const top = 64, bottom = W < 640 ? 44 : 40
        const aw = W - G * 2, ah = H - top - bottom
        let fw = Math.min(aw, ah * 1.5), fh = fw / 1.5
        if (portrait) { fw = aw; fh = Math.min(ah, fw * 1.3) }
        wide = { x: (W - fw) / 2, y: top + (ah - fh) / 2, w: fw, h: fh }
      }

      const aw = W - G * 2, ah = H - 84
      let tw = Math.min(aw, ah * 0.72), th = tw / 0.72
      if (portrait) { tw = aw; th = Math.min(ah, tw * 1.35) }
      tall = { x: (W - tw) / 2, y: 64 + (ah - th) / 2, w: tw, h: th }
      insetW = Math.max(92, Math.min(wide.w * (portrait ? 0.28 : 0.17), 220))
      root.style.setProperty("--isc-cap-fs", (W < 640 ? 12 : W < 1100 ? 13 : 14) + "px")
      for (const P of [A, C]) {
        P.style.width = wide.w + "px"
        P.style.height = wide.h + "px"
      }
      for (const [el, im] of [[hand, handImg], [boot, bootImg]] as [HTMLElement, HTMLElement][]) {
        el.style.width = insetW + "px"
        el.style.height = insetW * 1.035 + "px"
        im.style.width = "100%"
        im.style.height = "100%"
        im.style.objectFit = "cover"
      }
      title.style.fontSize = "100px"
      const tw0 = title.getBoundingClientRect().width || 300
      const targetW = fullBleed ? wide.w * (portrait ? 0.65 : 0.36) : wide.w * (portrait ? 0.78 : 0.5)
      title.style.fontSize = Math.min((targetW * 100) / tw0, wide.h * 0.22) + "px"
      const ts = parseFloat(title.style.fontSize)
      const titleY = fullBleed ? 62 : wide.h * 0.06 + ts * 0.08
      title.style.transform = "translate3d(" + G.toFixed(1) + "px," + titleY.toFixed(1) + "px,0)"
      outroEl.style.top = H * 0.36 + "px"
      const ot = q(outroEl, ".isc-outro-t")
      ot.style.fontSize = Math.min(W * (portrait ? 0.085 : 0.052), H * 0.095) + "px"
      placeCaps()
    }

    const capPlace = () => {
      const narrowB = W < tall.w + 2 * 280 + G * 2
      return [
        { p: A, l: null, t: fullBleed ? 0.11 : 0.06, r: 0.03, b: null, mw: portrait ? 0.58 : 0.32 },
        { p: A, l: null, t: null, r: 0.03, b: fullBleed ? 0.14 : 0.06, mw: portrait ? 0.62 : 0.32 },
        narrowB ? { p: Bp, l: 0.05, t: 0.05, r: null, b: null, mw: 0.7 } : { p: Bp, l: -0.04, t: 0.22, r: null, b: null, mw: 0.5, outside: "left" },
        narrowB ? { p: Bp, l: null, t: null, r: 0.05, b: 0.05, mw: 0.8 } : { p: Bp, l: null, t: null, r: -0.04, b: 0.16, mw: 0.62, outside: "right" },
        { p: C, l: 0.03, t: 0.11, r: null, b: null, mw: portrait ? 0.5 : 0.28 },
        { p: C, l: 0.03, t: null, r: null, b: 0.08, mw: portrait ? 0.5 : 0.3 },
      ] as { p: HTMLElement; l: number | null; t: number | null; r: number | null; b: number | null; mw: number; outside?: string }[]
    }
    const placeCaps = () => {
      const pl = capPlace()
      capRefs.current.forEach((el, i) => {
        const c = pl[i]
        if (!el || !c) return
        const pw = c.p === Bp ? tall.w : wide.w, ph = c.p === Bp ? tall.h : wide.h
        const mw = c.outside ? Math.min(300, (W - tall.w) / 2 - G - 12) : pw * c.mw
        el.style.maxWidth = Math.max(150, mw) + "px"
        el.style.width = "max-content"
        const bw = el.offsetWidth, bh = el.offsetHeight
        let x: number, y: number
        if (c.outside === "left") x = -bw - 22
        else if (c.outside === "right") x = pw + 22
        else x = c.l !== null ? c.l * pw : pw - (c.r || 0) * pw - bw
        if (c.t !== null) y = c.t * ph
        else y = ph - (c.b || 0) * ph - bh
        if (i === 0 && portrait) {
          const fs = parseFloat(title.style.fontSize) || 54
          x = G
          y = (fullBleed ? 62 : ph * 0.06) + fs + 12
        }
        el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"
      })
    }

    const ro = new ResizeObserver(layout)
    ro.observe(stage)
    layout()
    if (document.fonts) document.fonts.ready.then(layout)

    let target = 0, p = 0, t0 = performance.now(), last = t0, raf = 0
    const onScroll = () => {
      const max = scroller.scrollHeight - scroller.clientHeight
      target = max > 0 ? scroller.scrollTop / max : 0
    }
    const onWheel = (e: WheelEvent) => {
      const max = scroller.scrollHeight - scroller.clientHeight
      const atBottom = scroller.scrollTop >= max - 2
      const atTop = scroller.scrollTop <= 2
      if ((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop)) {
        window.scrollBy({ top: e.deltaY, behavior: "auto" })
      }
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    scroller.addEventListener("wheel", onWheel, { passive: true })

    const cam = (camEl: HTMLElement, img: HTMLElement, I: { w: number; h: number }, fw: number, fh: number, z: number, fx: number, fy: number) => {
      const c = iscCover(I.w, I.h, fw, fh, z, fx, fy)
      camEl.style.width = c.w + "px"
      camEl.style.height = c.h + "px"
      camEl.style.transform = "translate3d(" + c.x.toFixed(2) + "px," + c.y.toFixed(2) + "px,0)"
      img.style.width = c.w + "px"
      img.style.height = c.h + "px"
      return c
    }
    const place = (el: HTMLElement, x: number, y: number, extra = "") => {
      el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)" + extra
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      p = still ? target : p + (target - p) * iscDamp(dt, 0.18)
      const intro = still ? 1 : iscClamp((now - t0) / 1000 / 2.2)

      const open = iscEaseOut(iscSpan(intro, 0.02, 0.4))
      const aOut = iscEaseInOut(iscSpan(p, B.aOut[0], B.aOut[1]))
      A.style.clipPath = open < 1 ? "inset(0 0 " + ((1 - open) * 100).toFixed(2) + "% 0)" : ""
      place(A, wide.x, wide.y - aOut * (wide.y + wide.h + 40), " rotateX(" + (aOut * 32).toFixed(2) + "deg)")
      A.style.visibility = aOut >= 1 ? "hidden" : "visible"
      const zA = iscLerp(1.24, 1.06, iscEaseOut(iscSpan(intro, 0.05, 0.9))) - 0.06 * iscEaseInOut(iscSpan(p, B.pullBack[0], B.pullBack[1])) + 0.06 * iscSpan(p, B.pullBack[1], B.aOut[1])
      cam(aCam, aImg, WALK, wide.w, wide.h, zA, WALK.fx, WALK.fy)
      titleChars.forEach((ch, i) => {
        const k = iscEaseOut(iscSpan(intro, 0.3 + i * 0.05, 0.6 + i * 0.05))
        ch.style.opacity = String(k)
        ch.style.transform = "translate3d(0," + ((1 - k) * 0.25).toFixed(3) + "em,0)"
      })

      if (heroOverlayRef.current) {
        const heroFade = 1 - iscSpan(p, 0.08, 0.24)
        heroOverlayRef.current.style.opacity = String(heroFade)
        heroOverlayRef.current.style.pointerEvents = heroFade > 0.2 ? "auto" : "none"
        heroOverlayRef.current.style.transform = "translate3d(0," + ((1 - heroFade) * 16).toFixed(1) + "px,0)"
      }

      const handK = iscEaseOut(iscSpan(p, B.handIn[0], B.handIn[1]))
      const handX = fullBleed ? 24 - (1 - handK) * (insetW + 60) : -Math.min(insetW * 0.22, wide.x - 8) - (1 - handK) * (wide.x + insetW * 1.2)
      place(hand, handX, wide.h * 0.45, " rotate(" + ((1 - handK) * -10 - 2).toFixed(2) + "deg)")
      hand.style.visibility = handK > 0 ? "visible" : "hidden"

      const faceK = iscEaseOut(iscSpan(p, B.faceIn[0], B.faceIn[1]))
      const grow = iscEaseInOut(iscSpan(p, B.faceGrow[0], B.faceGrow[1]))
      const bOut = iscEaseInOut(iscSpan(p, B.bOut[0], B.bOut[1]))
      const iw = insetW * 1.05, ih = iw * 1.25
      const ixBase = fullBleed ? wide.w - iw - 24 : wide.x + wide.w - iw + Math.min(iw * 0.22, W - wide.x - wide.w - 8)
      const ix = ixBase + (1 - faceK) * (iw + 80)
      const iy = wide.y + wide.h * 0.32
      const bx = iscLerp(ix, tall.x, grow), by = iscLerp(iy, tall.y, grow) - bOut * (tall.y + tall.h + 40)
      const bw = iscLerp(iw, tall.w, grow), bh = iscLerp(ih, tall.h, grow)
      Bp.style.width = bw + "px"
      Bp.style.height = bh + "px"
      place(Bp, bx, by, " rotate(" + ((1 - grow) * 3).toFixed(2) + "deg) rotateX(" + (bOut * 28).toFixed(2) + "deg)")
      Bp.style.visibility = faceK > 0 && bOut < 1 ? "visible" : "hidden"
      const zB = iscLerp(2.1, 1.0, grow) + 0.05 * iscSpan(p, B.faceGrow[1], B.bOut[0])
      cam(bCam, bImg, FACE, bw, bh, zB, iscLerp(0.62, FACE.fx, grow), iscLerp(0.3, FACE.fy, grow))
      Bp.style.setProperty("--isc-cap-show", grow > 0.98 ? "1" : "0")

      const cIn = iscEaseOut(iscSpan(p, B.cIn[0], B.cIn[1]))
      const pushT = iscSpan(p, B.push[0], B.push[1])
      const push = pushT * pushT
      const aim = iscEaseInOut(pushT)
      place(C, wide.x, wide.y + (1 - cIn) * (H - wide.y + 40), " rotateX(" + ((1 - cIn) * -18).toFixed(2) + "deg)")
      C.style.visibility = cIn > 0 ? "visible" : "hidden"
      const zC = 1.0 + 1.6 * push
      const cc = cam(cCam, cImg, STEPS, wide.w, wide.h, zC, iscLerp(STEPS.fx, DISC.x, aim), iscLerp(STEPS.fy, DISC.y, aim))
      const blur = iscSpan(pushT, 0.25, 1) * 9
      cImg.style.filter = blur > 0.05 ? "blur(" + blur.toFixed(2) + "px)" : ""
      moon.style.filter = cImg.style.filter
      const rise = iscEaseOut(iscSpan(p, B.moonRise[0], B.moonRise[1]))
      moon.style.width = cc.w * MOON.s + "px"
      moon.style.height = cc.w * MOON.s + "px"
      place(moon, cc.w * MOON.x, cc.h * MOON.y + (1 - rise) * cc.h * 0.62)
      const bootK = iscEaseOut(iscSpan(p, B.bootIn[0], B.bootIn[1]))
      const bootXBase = fullBleed ? wide.w - insetW - 24 : wide.w - insetW + Math.min(insetW * 0.22, W - wide.x - wide.w - 8)
      place(boot, bootXBase + (1 - bootK) * (insetW + 80), wide.h * 0.42, " rotate(" + ((1 - bootK) * 10 + 2).toFixed(2) + "deg)")
      boot.style.visibility = bootK > 0 ? "visible" : "hidden"

      const flood = iscEaseInOut(iscSpan(p, B.flood[0], B.flood[1]))
      if (cIn >= 1 && p >= B.flood[0]) {
        const cx = wide.x + cc.x + DISC.x * cc.w, cy = wide.y + cc.y + DISC.y * cc.h
        const r0 = DISC.r * cc.w
        const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) + 4
        const r = iscLerp(r0, far, flood)
        disc.style.width = r * 2 + "px"
        disc.style.height = r * 2 + "px"
        place(disc, cx - r, cy - r)
        disc.style.visibility = "visible"
      } else disc.style.visibility = "hidden"
      const oi = iscEaseOut(iscSpan(p, B.outro[0], B.outro[1]))
      outroEl.style.opacity = String(oi)
      outroEl.style.transform = "translate3d(0," + ((1 - oi) * 24).toFixed(1) + "px,0)"
      outroEl.style.visibility = oi > 0 ? "visible" : "hidden"
      root.style.setProperty("--isc-ink-ui", flood >= 1 ? CREAM : INK)

      capRefs.current.forEach((el, i) => {
        const span = typedRefs.current[i]
        if (!el || !span) return
        const [a, b] = B.cap[i]
        let t = iscSpan(p, a, b)
        if (i === 0) t = Math.max(t, iscSpan(intro, 0.55, 1))
        if (i === 2 || i === 3) t = grow >= 1 ? t : 0
        const text = captions[i] || ""
        const n = iscTyped(text.length, t)
        if (span.dataset.n !== String(n)) {
          span.dataset.n = String(n)
          span.firstChild ? (span.firstChild.nodeValue = text.slice(0, n)) : span.appendChild(document.createTextNode(text.slice(0, n)))
        }
        const caret = span.nextElementSibling as HTMLElement | null
        if (caret) caret.style.display = t > 0 && t < 1 ? "inline-block" : "none"
        el.style.visibility = t > 0 ? "visible" : "hidden"
      })
      if (chRef.current) {
        const ch = p < B.aOut[1] ? "I" : p < B.cIn[0] ? "II" : "III"
        if (chRef.current.dataset.ch !== ch) { chRef.current.dataset.ch = ch; chRef.current.textContent = "Ch. " + ch + " / III" }
      }
      if (hintRef.current) hintRef.current.style.opacity = String(0.88 * iscSpan(intro, 0.8, 1) * (1 - iscSpan(p, 0.01, 0.05)))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scroller.removeEventListener("scroll", onScroll)
      scroller.removeEventListener("wheel", onWheel)
    }
  }, [captions, name, assets, fullBleed])

  const cap = (i: number) => (
    <p
      key={i}
      ref={(el) => { capRefs.current[i] = el }}
      className="isc-cap"
      style={{ visibility: "hidden" }}
    >
      <span className="isc-sr">{captions[i]}</span>
      <span className="isc-ghost" aria-hidden="true">{captions[i]}</span>
      <span aria-hidden="true">
        <span ref={(el) => { typedRefs.current[i] = el }} />
        <i className="isc-caret" />
      </span>
    </p>
  )

  return (
    <div
      ref={rootRef}
      className={"isc-root" + (className ? " " + className : "")}
      style={{
        height,
        background: INK,
        color: INK,
        ["--isc-paper" as string]: PAPER,
        ["--isc-ink" as string]: INK,
        ["--isc-ochre" as string]: OCHRE,
        ["--isc-red" as string]: RED,
        ["--isc-cream" as string]: CREAM,
        ["--isc-serif" as string]: SERIF,
        ["--isc-type" as string]: TYPE,
      }}
      data-audit-noscroll=""
    >
      <style>{ISC_CSS}</style>
      <div ref={scrollRef} className="isc-scroll" data-isc-scroller="">
        <div ref={trackRef} className="isc-track" style={{ height: "650%" }}>
          <div ref={stageRef} className="isc-stage" style={{ height: "100vh" }}>
            <div className="isc-grain" />

            {/* Panel I: the walk */}
            <div ref={aRef} className="isc-panel" role="img" aria-label="Panel one: a cloaked traveller walks across a cracked plain under a black sky">
              <div className={fullBleed ? "isc-frame-bleed" : "isc-frame"}>
                <div className="isc-cam">
                  <img className="isc-img" src={assets + "panel-walk.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
                </div>
                <p className="isc-title" aria-label={name}>
                  {Array.from(name).map((c, i) => (
                    <span key={i} className="isc-title-ch" aria-hidden="true" style={{ opacity: 0 }}>
                      {c === " " ? "\u00A0" : c}
                    </span>
                  ))}
                </p>
              </div>
              <div className="isc-inset" data-isc-hand="" style={{ visibility: "hidden" }}>
                <img className="isc-img" src={assets + "inset-hand.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
              </div>
              {cap(0)}
              {cap(1)}
            </div>

            {/* Panel II: the face */}
            <div ref={bRef} className="isc-panel" role="img" aria-label="Panel two: the traveller looks up as the idea arrives" style={{ visibility: "hidden", zIndex: 8 }}>
              <div className="isc-frame" style={{ background: PAPER }}>
                <div className="isc-cam">
                  <img className="isc-img" src={assets + "panel-face.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
                </div>
              </div>
              {cap(2)}
              {cap(3)}
            </div>

            {/* Panel III: the steps */}
            <div ref={cRef} className="isc-panel" role="img" aria-label="Panel three: the traveller climbs stone steps toward a monolith with a red disc, under a full moon" style={{ visibility: "hidden", zIndex: 9 }}>
              <div className={fullBleed ? "isc-frame-bleed" : "isc-frame"}>
                <div className="isc-cam">
                  <img className="isc-img" data-isc-moon="" src={assets + "moon.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
                  <img className="isc-img" data-isc-steps="" src={assets + "panel-steps.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
                </div>
              </div>
              <div className="isc-inset" data-isc-boot="" style={{ visibility: "hidden" }}>
                <img className="isc-img" src={assets + "inset-boot.webp"} alt="" style={{ maxWidth: "none", left: 0, top: 0 }} />
              </div>
              {cap(4)}
              {cap(5)}
            </div>

            <div ref={discRef} className="isc-disc" style={{ visibility: "hidden" }} />
            <p ref={outroRef} className="isc-outro" style={{ visibility: "hidden", pointerEvents: "auto" }}>
              <span className="isc-outro-t">{outro}</span>
              <span className="isc-outro-s">{name} &middot; design and engineering</span>
              <span className="block mt-6">
                <button
                  type="button"
                  onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
                  className="isc-cta"
                  style={{ background: "#F6ECD6", color: "#211D19", borderColor: "#211D19" }}
                >
                  Continue to Portfolio ↓
                </button>
              </span>
            </p>

            {/* Opening Hero Typography Directly on Panel I Image */}
            <div ref={heroOverlayRef} className="isc-hero-card isc-hero-adapt">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mb-3">
                <span className="text-xs sm:text-[13px] uppercase tracking-[0.2em] font-bold text-[#211D19]">
                  INDEPENDENT DEVELOPER · CHENNAI, INDIA
                </span>
                <span className="text-xs sm:text-[13px] uppercase tracking-[0.2em] font-bold text-[#711A11]">
                  EDITION — 2026
                </span>
              </div>
              <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.98] text-2xl sm:text-4xl lg:text-[2.6rem] text-[#171411] max-w-[540px] mb-3.5">
                BUILDING DIGITAL
                <br />
                EXPERIENCES.
                <br />
                <span className="text-[#711A11]">
                  ENGINEERING
                  <br />
                  INTELLIGENT SOLUTIONS.
                </span>
              </h1>
              <p className="text-sm sm:text-base leading-relaxed font-medium text-[#1D1916] max-w-[430px] mb-4">
                I&apos;m a Computer Science undergraduate passionate about building full-stack
                applications, AI-powered systems, computer vision solutions and real-world IoT
                innovations.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-5">
                <span className="text-xs uppercase tracking-[0.18em] font-bold text-[#211D19]">
                  FULL STACK DEVELOPER
                </span>
                <span className="text-[#711A11] font-bold" aria-hidden="true">·</span>
                <span className="text-xs uppercase tracking-[0.18em] font-bold text-[#211D19]">
                  AI &amp; IOT ENTHUSIAST
                </span>
              </div>
              {onExploreClick && (
                <div>
                  <button
                    type="button"
                    onClick={onExploreClick}
                    className="isc-cta"
                    style={{
                      height: "44px",
                      padding: "0 22px",
                      fontSize: "12px",
                      background: "#211D19",
                      color: "#FAEBD7",
                    }}
                  >
                    <span>EXPLORE MY WORK</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <nav className="isc-nav" aria-label="Comic Chapters">
              <span ref={chRef} className="isc-ch">Ch. I / III</span>
              <a
                className="isc-cta"
                href={cta.href}
                onClick={(e) => {
                  if (cta.href.startsWith("#")) {
                    e.preventDefault()
                    document.getElementById(cta.href.slice(1))?.scrollIntoView({ behavior: "smooth" })
                  }
                }}
              >
                {cta.label}
              </a>
            </nav>
            <span ref={hintRef} className="isc-hint" aria-hidden="true" style={{ opacity: 0 }}>scroll inside scene to read story</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InkwellScrollComic
