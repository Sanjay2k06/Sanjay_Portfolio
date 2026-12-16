"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, useTransform, useSpring, useMotionValue } from "framer-motion";
import { ArrowDownRight } from "lucide-react";

export type AnimationPhase = "scatter" | "line" | "circle" | "bottom-strip";

export interface ScrollMorphCardItem {
  src: string;
  title?: string;
  tag?: string;
}

export interface ScrollMorphHeroProps {
  items?: ScrollMorphCardItem[];
  eyebrow?: string;
  introTitle?: string;
  arcHeading?: string;
  arcDescription?: string;
  onComplete?: () => void;
}

interface FlipCardProps {
  src: string;
  title: string;
  tag: string;
  index: number;
  cardWidth: number;
  cardHeight: number;
  target: { x: number; y: number; rotation: number; scale: number; opacity: number };
}

function FlipCard({
  src,
  title,
  tag,
  index,
  cardWidth,
  cardHeight,
  target,
}: FlipCardProps) {
  return (
    <motion.div
      animate={{
        x: target.x,
        y: target.y,
        rotate: target.rotation,
        scale: target.scale,
        opacity: target.opacity,
      }}
      transition={{
        type: "spring",
        stiffness: 42,
        damping: 15,
      }}
      style={{
        position: "absolute",
        width: cardWidth,
        height: cardHeight,
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      className="cursor-pointer group"
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ rotateY: 180 }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 h-full w-full overflow-hidden rounded-xl shadow-[0_14px_34px_rgba(27,25,22,0.22)] bg-[#D8D4C7]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <img
            src={src}
            alt={title || `milestone-${index + 1}`}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-[50%_28%]"
          />
          <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-transparent" />
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 h-full w-full overflow-hidden rounded-xl shadow-lg bg-[#1B1916] flex flex-col items-center justify-center p-3 border border-white/15"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="text-center">
            <p className="text-[9px] font-bold text-[#D8D4C7] uppercase tracking-[0.2em] mb-1">
              {tag}
            </p>
            <p className="text-xs font-semibold text-white leading-tight">{title}</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const MAX_SCROLL = 2400;

const DEFAULT_ITEMS: ScrollMorphCardItem[] = [
  { src: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Neural Hardware", tag: "Systems" },
  { src: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Cipher Shield", tag: "Security" },
  { src: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Telemetry Mesh", tag: "Cloud" },
  { src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Liquid Canvas", tag: "Design" },
  { src: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Shader Light", tag: "WebGL" },
  { src: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Minimal Silk", tag: "Editorial" },
  { src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Product Craft", tag: "Strategy" },
  { src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Architecture", tag: "Structure" },
  { src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Studio Build", tag: "Full Stack" },
  { src: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=480&q=75&fm=webp", title: "Signal Stream", tag: "AI Vision" },
];

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

export default function ScrollMorphHero({
  items = DEFAULT_ITEMS,
  introTitle = "The future is built on AI.",
  arcHeading = "Explore Our Vision",
  arcDescription = "Discover where engineering meets visual craft. Scroll through curated systems, milestones, and builds leading into direct contact.",
  onComplete,
}: ScrollMorphHeroProps) {
  const [introPhase, setIntroPhase] = useState<AnimationPhase>("scatter");
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const cards = useMemo(() => (items.length ? items : DEFAULT_ITEMS), [items]);
  const totalImages = cards.length;

  useEffect(() => {
    if (!containerRef.current) return;

    const handleResize = (entries: ResizeObserverEntry[]) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(containerRef.current);

    setContainerSize({
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
    });

    return () => observer.disconnect();
  }, []);

  // --- Virtual Scroll Logic ---
  const virtualScroll = useMotionValue(0);
  const scrollRef = useRef(0);
  const [scrollPct, setScrollPct] = useState(0);

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    window.setTimeout(() => {
      onCompleteRef.current?.();
    }, 520);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const advance = (delta: number) => {
      const next = Math.min(Math.max(scrollRef.current + delta, 0), MAX_SCROLL);
      scrollRef.current = next;
      virtualScroll.set(next);
      setScrollPct(Math.round((next / MAX_SCROLL) * 100));
      if (next >= MAX_SCROLL && delta > 0) {
        triggerComplete();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      advance(e.deltaY);
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const touchY = e.touches[0].clientY;
      const deltaY = (touchStartY - touchY) * 1.4;
      touchStartY = touchY;
      advance(deltaY);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        advance(260);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        advance(-260);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false, capture: true });
    container.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", handleKeyDown, { capture: true });

    return () => {
      window.removeEventListener("wheel", handleWheel, true);
      container.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove, true);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [virtualScroll]);

  const morphProgress = useTransform(virtualScroll, [0, 560], [0, 1]);
  const smoothMorph = useSpring(morphProgress, { stiffness: 44, damping: 20 });

  const scrollRotate = useTransform(virtualScroll, [560, MAX_SCROLL], [0, 360]);
  const smoothScrollRotate = useSpring(scrollRotate, { stiffness: 44, damping: 20 });

  const mouseX = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 30, damping: 20 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const normalizedX = (relativeX / rect.width) * 2 - 1;
      mouseX.set(normalizedX * 100);
    };
    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX]);

  // --- Intro Sequence (Scatter -> Line -> Circle) ---
  useEffect(() => {
    const timer1 = window.setTimeout(() => setIntroPhase("line"), 380);
    const timer2 = window.setTimeout(() => setIntroPhase("circle"), 1650);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, []);

  const scatterPositions = useMemo(() => {
    return cards.map((_, i) => ({
      x: Math.sin(i * 1.9) * 720,
      y: Math.cos(i * 2.3) * 460,
      rotation: ((i % 2 === 0 ? 1 : -1) * ((i * 29) % 85)),
      scale: 0.65,
      opacity: 0,
    }));
  }, [cards]);

  const [morphValue, setMorphValue] = useState(0);
  const [rotateValue, setRotateValue] = useState(0);
  const [parallaxValue, setParallaxValue] = useState(0);

  useEffect(() => {
    const unsubscribeMorph = smoothMorph.on("change", setMorphValue);
    const unsubscribeRotate = smoothScrollRotate.on("change", setRotateValue);
    const unsubscribeParallax = smoothMouseX.on("change", setParallaxValue);
    return () => {
      unsubscribeMorph();
      unsubscribeRotate();
      unsubscribeParallax();
    };
  }, [smoothMorph, smoothScrollRotate, smoothMouseX]);

  const contentOpacity = useTransform(smoothMorph, [0.72, 1], [0, 1]);
  const contentY = useTransform(smoothMorph, [0.72, 1], [24, 0]);

  const isMobile = containerSize.width < 768;
  // Responsive card dimensions scaling cleanly for up to 30 achievement cards
  const baseDesktopW = totalImages > 22 ? 114 : 126;
  const cardWidth = containerSize.width
    ? isMobile
      ? Math.round(Math.min(100, Math.max(58, containerSize.width * 0.2)))
      : baseDesktopW
    : 110;
  const cardHeight = Math.round(cardWidth * 1.38);

  return (
    <div
      ref={containerRef}
      style={{ background: "linear-gradient(90deg, #F3F2EC 23%, #D8D4C7 100%)" }}
      className="relative w-full h-full overflow-hidden text-[#1B1916] select-none"
    >
      <div className="flex h-full w-full flex-col items-center justify-center perspective-1000">
        {/* Intro Text (Fades out during morph) */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex w-full max-w-[260px] sm:max-w-[380px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={
              introPhase === "circle" && morphValue < 0.5
                ? { opacity: 1 - morphValue * 2, y: 0, filter: "blur(0px)" }
                : { opacity: 0, filter: "blur(10px)" }
            }
            transition={{ duration: 0.85 }}
            className="font-display text-xl sm:text-3xl font-semibold tracking-tight leading-tight text-[#1B1916]"
          >
            {introTitle}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={
              introPhase === "circle" && morphValue < 0.5
                ? { opacity: 0.72 - morphValue }
                : { opacity: 0 }
            }
            transition={{ duration: 0.85, delay: 0.15 }}
            className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#645E53]"
          >
            SCROLL TO EXPLORE
          </motion.p>
        </div>

        {/* Arc Active Content */}
        <motion.div
          style={{ opacity: contentOpacity, y: contentY }}
          className="absolute top-[7%] sm:top-[8%] z-10 flex flex-col items-center justify-center text-center px-5 max-w-2xl"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#645E53] mb-2">
            VIRTUAL PRIVATE WORLD · {scrollPct}%
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#1B1916] tracking-tight mb-3">
            {arcHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#4E493F] max-w-lg leading-relaxed">
            {arcDescription}
          </p>
          {scrollPct >= 88 ? (
            <button
              type="button"
              onClick={triggerComplete}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1B1916] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F2EC] shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              Continue to Contact
              <ArrowDownRight className="size-3.5" />
            </button>
          ) : null}
        </motion.div>

        {/* Enlarged Cards Container */}
        <div className="relative flex items-center justify-center w-full h-full">
          {cards.map((card, i) => {
            let target = { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 };

            if (introPhase === "scatter") {
              target = scatterPositions[i];
            } else if (introPhase === "line") {
              const lineSpacing = cardWidth + 14;
              const lineTotalWidth = totalImages * lineSpacing;
              const lineX = i * lineSpacing - lineTotalWidth / 2 + cardWidth / 2;
              target = { x: lineX, y: 0, rotation: 0, scale: 1, opacity: 1 };
            } else {
              const minDimension = Math.min(containerSize.width || 1200, containerSize.height || 800);
              const circleRadius = isMobile
                ? Math.min(minDimension * 0.36, 175)
                : Math.min(minDimension * 0.43, 385);

              const circleAngle = (i / totalImages) * 360;
              const circleRad = (circleAngle * Math.PI) / 180;
              const circlePos = {
                x: Math.cos(circleRad) * circleRadius,
                y: Math.sin(circleRad) * circleRadius,
                rotation: circleAngle + 90,
              };

              const baseRadius = Math.min(
                containerSize.width || 1200,
                (containerSize.height || 800) * 1.5,
              );
              const arcRadius = baseRadius * (isMobile ? 1.45 : 1.15);
              const arcApexY = (containerSize.height || 800) * (isMobile ? 0.25 : 0.19);
              const arcCenterY = arcApexY + arcRadius;

              const spreadAngle =
                totalImages > 22
                  ? isMobile
                    ? 136
                    : 180
                  : isMobile
                    ? 108
                    : 138;
              const startAngle = -90 - spreadAngle / 2;
              const step = spreadAngle / Math.max(1, totalImages - 1);

              const scrollProgress = Math.min(Math.max(rotateValue / 360, 0), 1);
              const maxRotation = spreadAngle * (totalImages > 22 ? 0.92 : 0.85);
              const boundedRotation = -scrollProgress * maxRotation;

              const currentArcAngle = startAngle + i * step + boundedRotation;
              const arcRad = (currentArcAngle * Math.PI) / 180;

              const arcPos = {
                x: Math.cos(arcRad) * arcRadius + parallaxValue,
                y: Math.sin(arcRad) * arcRadius + arcCenterY,
                rotation: currentArcAngle + 90,
                scale: isMobile ? 1.35 : 1.55,
              };

              target = {
                x: lerp(circlePos.x, arcPos.x, morphValue),
                y: lerp(circlePos.y, arcPos.y, morphValue),
                rotation: lerp(circlePos.rotation, arcPos.rotation, morphValue),
                scale: lerp(1, arcPos.scale, morphValue),
                opacity: 1,
              };
            }

            return (
              <FlipCard
                key={`${i}-${card.src}`}
                src={card.src}
                title={card.title ?? `Highlight ${i + 1}`}
                tag={card.tag ?? "Archive"}
                index={i}
                cardWidth={cardWidth}
                cardHeight={cardHeight}
                target={target}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
