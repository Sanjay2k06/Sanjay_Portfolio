"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Rect = { x: number; y: number; w: number; h: number };
export type Media = HTMLImageElement | HTMLVideoElement;

export type MorphStyle = {
  lead?: [number, number];
  spread?: number;
  radius?: number;
  tint?: string;
  tintAtEnd?: number;
  tintAtStart?: number;
  duotone?: "bright" | "screen";
};

export type Morph = {
  resize: (width: number, height: number) => void;
  clear: () => void;
  draw: (media: Media, from: Rect, to: Rect, progress: number, style?: MorphStyle) => void;
  dispose: () => void;
};

const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_view;
uniform float u_progress;
uniform vec2 u_lead;
uniform float u_spread;
out vec2 v_uv;
out float v_t;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
  vec2 c = a_uv * 2.0 - 1.0;
  float reach = abs(u_lead.x) + abs(u_lead.y);
  float behind = reach > 0.0 ? clamp(0.5 - 0.5 * dot(u_lead, c) / reach, 0.0, 1.0) : 0.0;
  float t = ease(clamp(u_progress * (1.0 + u_spread) - behind * u_spread, 0.0, 1.0));
  vec2 a = u_from.xy + a_uv * u_from.zw;
  vec2 b = u_to.xy + a_uv * u_to.zw;
  vec2 p = mix(a, b, t);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_t = t;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_t;
uniform sampler2D u_image;
uniform vec2 u_imageSize;
uniform vec4 u_from;
uniform vec4 u_to;
uniform float u_radius;
uniform vec3 u_tint;
uniform vec2 u_tintRange;
uniform float u_screen;
out vec4 color;

vec2 cover(vec2 uv, float box) {
  float image = u_imageSize.x / u_imageSize.y;
  vec2 scale = image > box ? vec2(box / image, 1.0) : vec2(1.0, image / box);
  return uv * scale + (1.0 - scale) * 0.5;
}

void main() {
  vec2 size = mix(u_from.zw, u_to.zw, v_t);
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alpha <= 0.0) discard;

  float box = mix(u_from.z / u_from.w, u_to.z / u_to.w, v_t);
  vec3 c = texture(u_image, cover(v_uv, box)).rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 bright = mix(u_tint, mix(u_tint, vec3(1.0), 0.82), smoothstep(0.08, 0.9, lum));
  vec3 screen = mix(u_tint, vec3(1.0), dot(c, vec3(0.2126, 0.7152, 0.0722)));
  vec3 duo = u_screen > 0.5 ? screen : bright;
  float tinted = mix(u_tintRange.x, u_tintRange.y, smoothstep(0.62, 1.0, v_t));
  color = vec4(mix(c, duo, tinted) * alpha, alpha);
}`;

const ROWS = 40;
const COLS = 40;

const hex = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function createMorph(canvas: HTMLCanvasElement): Morph | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const compile = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const points: number[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
      points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const count = points.length / 2;

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uni = {
    from: u("u_from"),
    to: u("u_to"),
    view: u("u_view"),
    progress: u("u_progress"),
    lead: u("u_lead"),
    spread: u("u_spread"),
    imageSize: u("u_imageSize"),
    radius: u("u_radius"),
    tint: u("u_tint"),
    tintRange: u("u_tintRange"),
    screen: u("u_screen"),
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures = new Map<Media, WebGLTexture>();
  const texture = (media: Media) => {
    const video = media instanceof HTMLVideoElement;
    const w = video ? media.videoWidth : media.naturalWidth;
    const h = video ? media.videoHeight : media.naturalHeight;
    if (!w || !h) return null;
    let tex = textures.get(media);
    const fresh = !tex;
    if (!tex) {
      tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures.set(media, tex);
    } else gl.bindTexture(gl.TEXTURE_2D, tex);
    if (fresh || video) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media);
    return { w, h };
  };

  let view = { w: 1, h: 1 };
  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      view = { w: width, h: height };
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(media, from, to, progress, style = {}) {
      const size = texture(media);
      if (!size) return;
      const {
        lead = [1, -1],
        spread = 0.55,
        radius = 10,
        tint = "#141414",
        tintAtStart = 1,
        tintAtEnd = 0,
        duotone = "bright",
      } = style;
      gl.uniform4f(uni.from, from.x, from.y, from.w, from.h);
      gl.uniform4f(uni.to, to.x, to.y, to.w, to.h);
      gl.uniform2f(uni.view, view.w, view.h);
      gl.uniform1f(uni.progress, progress);
      gl.uniform2f(uni.lead, lead[0], lead[1]);
      gl.uniform1f(uni.spread, spread);
      gl.uniform2f(uni.imageSize, size.w, size.h);
      gl.uniform1f(uni.radius, radius);
      gl.uniform3f(uni.tint, ...hex(tint));
      gl.uniform2f(uni.tintRange, tintAtStart, tintAtEnd);
      gl.uniform1f(uni.screen, duotone === "screen" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      textures.clear();
      gl.deleteProgram(program);
    },
  };
}

type Props = {
  src: string;
  poster?: string;
  alt: string;
  label?: string;
  tint?: string;
  backdrop?: string;
  duration?: number;
  cardClassName?: string;
  children?: ReactNode;
  className?: string;
};

type Phase = "rest" | "opening" | "open" | "closing";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function ReelReveal({
  src,
  poster,
  alt,
  label = "Watch Video",
  tint = "#181818",
  backdrop = "#000000",
  duration = 1.0,
  cardClassName = "right-[4vw] bottom-[5vh] w-[clamp(14rem,28vw,28rem)]",
  children,
  className = "",
}: Props) {
  const card = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const anim = useRef({ p: 0, from: 0, target: 0, start: 0, hover: 0, hovering: false });
  const [phase, setPhase] = useState<Phase>("rest");
  const phaseRef = useRef<Phase>("rest");
  const [gl, setGl] = useState(true);
  const settings = useRef({ tint, duration });
  useEffect(() => {
    settings.current = { tint, duration };
  });
  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  useEffect(() => {
    if (film.current) {
      film.current.load();
      film.current.play().catch(() => {});
    }
  }, [src]);

  useEffect(() => {
    const s: Morph | null = createMorph(canvas.current!);
    if (!s) setGl(false);
    const resize = () => s?.resize(window.innerWidth, window.innerHeight);
    resize();
    window.addEventListener("resize", resize);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    film.current?.play().catch(() => {});

    let frame = 0;
    let near = true;
    const watched = card.current!;
    let running = false;
    let onScreen = true;
    let quiet = performance.now() + 1500;
    const wake = () => {
      quiet = performance.now() + 1500;
      if (running || !onScreen) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" }
    );
    watch.observe(watched);
    watched.addEventListener("pointermove", wake, { passive: true });
    watched.addEventListener("pointerdown", wake, { passive: true });
    watched.addEventListener("wheel", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);

    const tick = (now: number) => {
      if (!onScreen || (reduced && now > quiet)) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
      const a = anim.current;
      const currentPhase = phaseRef.current;
      const { tint: currentTint, duration: currentDur } = settings.current;
      if (currentPhase === "opening" || currentPhase === "closing") {
        const span = currentDur * 1000;
        const t = reduced ? 1 : clamp01((now - a.start) / span);
        a.p = a.from + (a.target - a.from) * t;
        if (t === 1) go(currentPhase === "opening" ? "open" : "rest");
      }
      if (currentPhase === "rest") {
        a.hover += ((a.hovering ? 1 : 0) - a.hover) * (reduced ? 1 : 0.12);
      }
      if (shade.current) {
        shade.current.style.opacity = String(
          currentPhase === "rest" ? 0 : currentPhase === "open" ? 1 : a.p
        );
      }
      if (!s || !film.current) return;
      s.clear();
      if (currentPhase === "open" || (!near && currentPhase === "rest")) return;
      const b = card.current!.getBoundingClientRect();
      const from: Rect = { x: b.left, y: b.top, w: b.width, h: b.height };
      const v = film.current;
      const aspect = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 16 / 9;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(vw, vh * aspect);
      const h = w / aspect;
      const to: Rect = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
      const lead: [number, number] = [
        b.left + b.width / 2 < window.innerWidth / 2 ? 1 : -1,
        b.top + b.height / 2 < window.innerHeight / 2 ? 1 : -1,
      ];
      s.draw(film.current, from, to, a.p, {
        tint: currentTint,
        lead,
        spread: 0.6,
        radius: 12 * (1 - a.p),
        tintAtStart: 1 - a.hover,
        tintAtEnd: 0,
        duotone: "screen",
      });
    };
    wake();
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting));
    io.observe(card.current!);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      window.removeEventListener("resize", resize);
      s?.dispose();
    };
  }, [go]);

  const open = () => {
    if (phaseRef.current !== "rest") return;
    Object.assign(anim.current, { from: anim.current.p, target: 1, start: performance.now() });
    go("opening");
  };
  const shut = useCallback(() => {
    const currentPhase = phaseRef.current;
    if (currentPhase !== "open" && currentPhase !== "opening") return;
    if (film.current) film.current.muted = true;
    anim.current.hovering = false;
    Object.assign(anim.current, { from: anim.current.p, target: 0, start: performance.now() });
    go("closing");
  }, [go]);

  useEffect(() => {
    const v = film.current;
    if (phase === "open" && v) {
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
      close.current?.focus({ preventScroll: true });
    }
    document.documentElement.style.overflow = phase === "rest" ? "" : "hidden";
  }, [phase]);
  useEffect(() => {
    if (phase === "rest") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shut();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, shut]);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (phase === "open") wasOpen.current = true;
    if (phase === "rest" && wasOpen.current) {
      wasOpen.current = false;
      card.current?.focus({ preventScroll: true });
    }
  }, [phase]);
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    []
  );

  const lit = () => {
    anim.current.hovering = true;
  };
  const unlit = () => {
    anim.current.hovering = false;
  };

  return (
    <section className={`relative overflow-hidden ${className}`}>
      {children}
      <button
        ref={card}
        type="button"
        onClick={open}
        onPointerEnter={lit}
        onPointerMove={lit}
        onPointerLeave={unlit}
        aria-label={`${label}: ${alt}`}
        aria-haspopup="dialog"
        style={{ "--tint": tint } as CSSProperties}
        className={`group relative lg:absolute z-20 aspect-video rounded-xl border border-white/20 overflow-hidden bg-neutral-900 ${cardClassName} transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white cursor-pointer ${
          phase === "rest" ? "" : "invisible"
        }`}
      >
        {(!gl || poster) && (
          <img
            src={poster}
            alt=""
            className="absolute inset-0 size-full rounded-xl object-cover opacity-75"
          />
        )}
        <span className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] leading-none font-semibold text-black transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3 fill-current">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
          {label}
        </span>
      </button>

      <div
        ref={shade}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[99] ${phase === "rest" ? "hidden" : ""}`}
        style={{ opacity: 0, background: backdrop }}
      />

      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 size-full ${
          phase === "rest" ? "z-10" : "z-[100]"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={alt}
        aria-hidden={phase !== "open"}
        className={phase === "open" ? "fixed inset-0 z-[110]" : "contents"}
        style={phase === "open" ? { background: backdrop } : undefined}
      >
        <video
          ref={film}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          controls={phase === "open"}
          className={phase === "open" ? "size-full object-contain" : "hidden"}
        />
        <button
          ref={close}
          type="button"
          onClick={shut}
          tabIndex={phase === "open" ? 0 : -1}
          className={`fixed top-5 right-5 z-[120] h-10 rounded-full bg-white px-5 text-[14px] font-semibold text-black transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer ${
            phase === "open" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          Close
        </button>
      </div>
    </section>
  );
}

export default ReelReveal;
