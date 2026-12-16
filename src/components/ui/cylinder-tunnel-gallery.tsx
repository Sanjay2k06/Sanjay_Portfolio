"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import * as THREE from "three";

export const TUBE = { radius: 6, length: 70, around: 14, rings: 28, fill: 0.93 };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export function cameraAt(p: number) {
  const dive = smooth(0, 0.62, p);
  const turn = smooth(0.55, 1, p);
  const z = -2 - dive * (TUBE.length - 16) - turn * 4;
  return { z, y: -turn * TUBE.radius * 0.18, pitch: turn * (Math.PI / 2) };
}

export function tileAt(ring: number, i: number) {
  const step = (Math.PI * 2) / TUBE.around;
  const theta = i * step + (ring % 2 ? step / 2 : 0);
  const pitch = TUBE.length / TUBE.rings;
  return {
    x: TUBE.radius * Math.cos(theta),
    y: TUBE.radius * Math.sin(theta),
    z: -(ring + 0.5) * pitch,
    theta,
    w: TUBE.radius * step * TUBE.fill,
    h: pitch * TUBE.fill,
  };
}

export function photoFor(ring: number, i: number, n: number) {
  return (i * 3 + ring * 5 + (ring % 2) * 7) % n;
}

export function autoDive(t: number, period = 11) {
  const c = (t % period) / period;
  if (c < 0.12) return 0;
  if (c < 0.5) return smooth(0.12, 0.5, c);
  if (c < 0.66) return 1;
  return 1 - smooth(0.66, 1, c);
}

export type TunnelImage = { src: string; alt?: string };

export type CylinderTunnelGalleryProps = {
  images?: TunnelImage[];
  mode?: "scroll" | "auto";
  track?: string;
  height?: string;
  spin?: number;
  title?: string;
  pushSignal?: number;
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_IMAGES: TunnelImage[] = [
  { src: "/projects/phishing-detection.jpg", alt: "InnoClash 26 1st Prize — AI Phishing Detection" },
  { src: "/projects/smart-blind-stick.jpg", alt: "Innovators Day 3rd Prize — Smart Blind Stick" },
  { src: "/projects/theatre-security.jpg", alt: "Computer Vision Theatre Security System" },
  { src: "/previews/mustardworks.webp", alt: "MustardWorks Platform" },
  { src: "/previews/transwagon.webp", alt: "Transwagon Logistics" },
  { src: "/previews/isai.webp", alt: "Isai Hospitality" },
];

const CSS =
  ".ctg-root{position:relative;display:block;width:100%}" +
  ".ctg-pin{position:sticky;top:0;width:100%;overflow:hidden;background:#F3F2EC}" +
  ".ctg-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}" +
  ".ctg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@media (prefers-reduced-motion:reduce){.ctg-canvas{cursor:default}}";

function roundedMask() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(3, 3, 122, 122, 9);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

export default function CylinderTunnelGallery({
  images = DEFAULT_IMAGES,
  mode = "scroll",
  track = "260svh",
  height = "100svh",
  spin = 1.4,
  title,
  pushSignal = 0,
  className,
  style,
}: CylinderTunnelGalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pushFnRef = useRef<(() => void) | null>(null);
  const pushSignalRef = useRef(pushSignal);
  pushSignalRef.current = pushSignal;
  const list = images.length ? images : DEFAULT_IMAGES;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return;
    }
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.setClearColor(0xf3f2ec, 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
    camera.rotation.order = "YXZ";
    const tube = new THREE.Group();
    scene.add(tube);

    const wallGeo = new THREE.CylinderGeometry(
      TUBE.radius + 0.45,
      TUBE.radius + 0.45,
      TUBE.length + 2,
      64,
      1,
      true
    );
    wallGeo.rotateX(Math.PI / 2);
    wallGeo.translate(0, 0, -TUBE.length / 2);
    const wallMat = new THREE.MeshBasicMaterial({ color: 0xe6e2d7, side: THREE.BackSide });
    tube.add(new THREE.Mesh(wallGeo, wallMat));

    const endGeo = new THREE.CircleGeometry(TUBE.radius + 0.5, 64);
    const endMat = new THREE.MeshBasicMaterial({ color: 0xd8d4c7 });
    const end = new THREE.Mesh(endGeo, endMat);
    end.position.z = -TUBE.length + 0.02;
    tube.add(end);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const mask = roundedMask();
    const textures = list.map((im) => {
      const t = loader.load(im.src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      return t;
    });
    const sample = tileAt(0, 0);
    const tileGeo = new THREE.PlaneGeometry(sample.w, sample.h);
    const n = textures.length;
    const groups: { mesh: THREE.InstancedMesh; slots: { ring: number; i: number }[] }[] = [];
    const byPhoto: { ring: number; i: number }[][] = textures.map(() => []);
    for (let ring = 0; ring < TUBE.rings; ring++)
      for (let i = 0; i < TUBE.around; i++) byPhoto[photoFor(ring, i, n)].push({ ring, i });
    const mats: THREE.MeshBasicMaterial[] = [];
    const m4 = new THREE.Matrix4();
    const basis = (t: ReturnType<typeof tileAt>, lift: number, scale: number) => {
      const s = Math.sin(t.theta),
        c = Math.cos(t.theta);
      m4.makeBasis(
        new THREE.Vector3(s * scale, -c * scale, 0),
        new THREE.Vector3(0, 0, scale),
        new THREE.Vector3(-c, -s, 0)
      );
      m4.setPosition(t.x * (1 - lift), t.y * (1 - lift), t.z);
      return m4;
    };
    textures.forEach((tex, k) => {
      const mat = new THREE.MeshBasicMaterial({ map: tex, alphaMap: mask, alphaTest: 0.5 });
      mats.push(mat);
      const slots = byPhoto[k];
      const mesh = new THREE.InstancedMesh(tileGeo, mat, Math.max(1, slots.length));
      mesh.count = slots.length;
      slots.forEach((sl, j) => mesh.setMatrixAt(j, basis(tileAt(sl.ring, sl.i), 0, 1)));
      mesh.instanceMatrix.needsUpdate = true;
      tube.add(mesh);
      groups.push({ mesh, slots });
    });

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    let hovered: { g: number; j: number } | null = null;
    let hoverAmt = 0;
    const setTile = (g: number, j: number, amt: number) => {
      const sl = groups[g].slots[j];
      groups[g].mesh.setMatrixAt(
        j,
        basis(tileAt(sl.ring, sl.i), 0.06 * amt, 1 + 0.08 * amt)
      );
      groups[g].mesh.instanceMatrix.needsUpdate = true;
    };

    let W = 1,
      H = 1;
    const resize = (w: number, h: number) => {
      W = Math.max(1, w);
      H = Math.max(1, h);
      gl.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(([e]) => resize(e.contentRect.width, e.contentRect.height));
    ro.observe(canvas);

    let scrollP = 0;
    const readScroll = () => {
      if (mode !== "scroll") return;
      const r = root.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      scrollP = run > 0 ? clamp01(-r.top / run) : 0;
    };
    window.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    const onMove = (e: PointerEvent) => {
      ndc.set((e.offsetX / W) * 2 - 1, -(e.offsetY / H) * 2 + 1);
    };
    const onLeave = () => ndc.set(9, 9);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let p = 0;
    let twist = 0;
    let last = performance.now();
    let born = pushSignalRef.current > 0 ? last - 950 : last;
    let pushStart = pushSignalRef.current > 0 ? last : -1;
    let raf = 0;
    let visible = false;

    pushFnRef.current = () => {
      pushStart = performance.now();
      born = pushStart - 950;
      p = 0;
      if (!raf) {
        last = pushStart;
        raf = requestAnimationFrame(frame);
      }
    };

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      let pushBoost = 0;
      let targetFov = 70;
      if (pushStart > 0 && !reduce.matches) {
        const elapsedPush = (now - pushStart) / 2100;
        if (elapsedPush < 1) {
          pushBoost = Math.sin(elapsedPush * Math.PI);
          targetFov = 70 + 38 * pushBoost;
        } else {
          pushStart = -1;
        }
      }

      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
        camera.updateProjectionMatrix();
      }

      const target = reduce.matches
        ? mode === "auto"
          ? 0
          : scrollP
        : mode === "auto"
          ? autoDive((now - born) / 1000)
          : scrollP;
      const followSpeed = pushBoost > 0 ? Math.min(1, dt * 11) : Math.min(1, dt * 6);
      p += (target - p) * (reduce.matches ? 1 : followSpeed);
      if (!reduce.matches) twist += dt * spin * (1 + pushBoost * 2.8) * ((Math.PI * 2) / 60);
      tube.rotation.z = twist;
      const cam = cameraAt(p);
      camera.position.set(0, cam.y, cam.z + pushBoost * 1.6);
      camera.rotation.set(cam.pitch, 0, 0);

      let hit: { g: number; j: number } | null = null;
      if (ndc.x < 2) {
        ray.setFromCamera(ndc, camera);
        let best = Infinity;
        groups.forEach((gr, g) => {
          const hits = ray.intersectObject(gr.mesh, false);
          if (hits.length && hits[0].distance < best && hits[0].instanceId != null) {
            best = hits[0].distance;
            hit = { g, j: hits[0].instanceId };
          }
        });
      }
      const h = hit as { g: number; j: number } | null;
      if (!h || !hovered || h.g !== hovered.g || h.j !== hovered.j) {
        if (hovered) setTile(hovered.g, hovered.j, 0);
        hovered = h;
        hoverAmt = 0;
      }
      if (hovered) {
        hoverAmt += (1 - hoverAmt) * Math.min(1, dt * 10);
        setTile(hovered.g, hovered.j, reduce.matches ? 1 : hoverAmt);
      }
      canvas.style.cursor = hovered ? "pointer" : "";
      gl.render(scene, camera);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      const wasVisible = visible;
      visible = e.isIntersecting;
      if (visible && !wasVisible && pushStart < 0) {
        // Restart automatic entry dive whenever user enters the tunnel
        born = performance.now() - 800;
        p = 0;
      }
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }, { threshold: 0.2 });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);
    return () => {
      pushFnRef.current = null;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", readScroll);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      groups.forEach((g) => g.mesh.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      mask.dispose();
      tileGeo.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      endGeo.dispose();
      endMat.dispose();
      gl.dispose();
    };
  }, [list, mode, spin]);

  useEffect(() => {
    if (pushSignal > 0) {
      pushFnRef.current?.();
    }
  }, [pushSignal]);

  return (
    <div
      ref={rootRef}
      className={"ctg-root" + (className ? " " + className : "")}
      style={{ height: mode === "scroll" ? track : height, ...style }}
    >
      <style>{CSS}</style>
      <div className="ctg-pin" style={{ height, minHeight: height }}>
        <canvas ref={canvasRef} className="ctg-canvas" aria-hidden="true" />
        {title ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center pt-16 sm:pt-20 px-5 text-center bg-gradient-to-b from-[#F3F2EC]/85 via-[#F3F2EC]/40 to-transparent">
            <h3 className="font-display font-bold uppercase tracking-[-0.025em] leading-[1.02] text-2xl sm:text-4xl lg:text-5xl text-[#1B1916] drop-shadow-[0_2px_18px_rgba(243,242,236,0.9)]">
              {title}
            </h3>
          </div>
        ) : null}
      </div>
      <ul className="ctg-sr">
        {list.map((im, i) => (
          <li key={i}>{im.alt ?? "Image " + (i + 1)}</li>
        ))}
      </ul>
    </div>
  );
}
