"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return prefersReducedMotion;
}

const DESKTOP_WIDTH = 1200;
const TABLET_MIN_WIDTH = 768;

const DEPTH_MIN = -1;
const DEPTH_MAX = 1;
const Z_INDEX_MIN = 1;

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_IMAGES = [
  "/tech-logos/python.svg",
  "/tech-logos/react.svg",
  "/tech-logos/tailwind.svg",
  "/tech-logos/fastapi.svg",
  "/tech-logos/mongodb.svg",
  "/tech-logos/firebase.svg",
  "/tech-logos/ml.svg",
  "/tech-logos/yolo.svg",
  "/tech-logos/gemini.svg",
  "/tech-logos/esp32.svg",
];

const defaultItems: CircularSplitRollItem[] = DEFAULT_IMAGES.map((image, i) => ({
  id: i,
  title: `Skill ${i + 1}`,
  image,
  alt: `Skill ${i + 1}`,
}));

function wrapProgress(value: number) {
  let wrappedValue = value % 1;
  if (wrappedValue < 0) wrappedValue += 1;
  return wrappedValue;
}

function getCircularPosition(
  progress: number,
  radiusX: number,
  radiusY: number,
  angleOffset = 0,
  mirrorX = false,
) {
  const angle = progress * Math.PI * 2 + angleOffset;
  const sinA = Math.sin(angle);
  return {
    angle,
    x: (mirrorX ? -sinA : sinA) * radiusX,
    y: Math.cos(angle) * radiusY,
    verticalDepth: Math.cos(angle),
    horizontalDepth: mirrorX ? -sinA : sinA,
  };
}

function getStrength(value: number) {
  return gsap.utils.clamp(0, 1, gsap.utils.mapRange(DEPTH_MIN, DEPTH_MAX, 0, 1, value));
}

function shapeFocus(strength: number, start = 0.42, power = 2.8) {
  const normalized = gsap.utils.clamp(0, 1, (strength - start) / (1 - start));
  return Math.pow(normalized, power);
}

export interface CircularSplitRollItem {
  id?: string | number;
  title?: string;
  image?: string;
  alt?: string;
}

interface CircularSplitRollCompProps {
  items?: CircularSplitRollItem[];
  className?: string;
  background?: string;
  titleColor?: string;
  sectionHeight?: number;
  leftRadiusX?: number;
  leftRadiusY?: number;
  rightRadiusX?: number;
  rightRadiusY?: number;
  imageCardWidth?: number;
  imageCardHeight?: number;
  titleSize?: string;
  pinSpacing?: boolean;
  scrub?: number;
  textCenterScale?: number;
  textSideScale?: number;
  textCenterOpacity?: number;
  textSideOpacity?: number;
  imageCenterScale?: number;
  imageSideScale?: number;
  imageCenterOpacity?: number;
  imageSideOpacity?: number;
  textFocusStart?: number;
  textFocusPower?: number;
  imageFocusStart?: number;
  imageFocusPower?: number;
  leftAngleOffset?: number;
  rightAngleOffset?: number;
  focusPhase?: number;
  leftDepthMax?: number;
  rightDepthMax?: number;
  columnSpreadVw?: number;
  columnOffsetPx?: number;
  gridImageClassName?: string;
  gridCardClassName?: string;
  gridTitleClassName?: string;
  imageContain?: boolean;
  borderlessImages?: boolean;
  wrapTitles?: boolean;
}

function CircularSplitRollComp({
  items = defaultItems,
  className = "",
  background = "#000000",
  titleColor = "#ffffff",
  sectionHeight = 45,

  leftRadiusX = 220,
  leftRadiusY = 220,
  rightRadiusX = 400,
  rightRadiusY = 400,

  imageCardWidth = 190,
  imageCardHeight = 210,
  titleSize = "clamp(26px, 2.8vw, 52px)",

  pinSpacing = true,
  scrub = 1.1,

  textCenterScale = 1,
  textSideScale = 0.68,
  textCenterOpacity = 1,
  textSideOpacity = 0.18,

  imageCenterScale = 1,
  imageSideScale = 0.58,
  imageCenterOpacity = 1,
  imageSideOpacity = 0.16,

  textFocusStart = 0.42,
  textFocusPower = 2.6,
  imageFocusStart = 0.45,
  imageFocusPower = 3.2,

  leftAngleOffset = Math.PI,
  rightAngleOffset = 0,
  focusPhase = 0.5,
  leftDepthMax = 30,
  rightDepthMax = 40,
  columnSpreadVw = 5,
  columnOffsetPx = 500,

  gridImageClassName = "",
  gridCardClassName = "",
  gridTitleClassName = "",
  imageContain = true,
  borderlessImages = false,
  wrapTitles = false,
}: CircularSplitRollCompProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  const safeItems = useMemo(() => {
    return items.map((item, index) => ({
      id: item.id ?? index,
      title: item.title ?? `Item ${index + 1}`,
      image: item.image ?? "",
      alt: item.alt ?? item.title ?? `Item ${index + 1}`,
    }));
  }, [items]);

  useEffect(() => {
    if (!rootRef.current || !stickyRef.current) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 769px)", () => {
      const ctx = gsap.context(() => {
        const leftNodes = gsap.utils.toArray(
          ".circular-scroll-showcase__left-item",
          rootRef.current,
        ) as HTMLElement[];
        const rightNodes = gsap.utils.toArray(
          ".circular-scroll-showcase__right-item",
          rootRef.current,
        ) as HTMLElement[];

        const total = safeItems.length;
        if (!total) return;

        gsap.set([...leftNodes, ...rightNodes], { opacity: 1 });

        const render = (scrollProgress: number) => {
          progressRef.current = scrollProgress;
          const width = typeof window !== "undefined" ? window.innerWidth : DESKTOP_WIDTH;

          let factor = 1;
          if (width < DESKTOP_WIDTH && width >= TABLET_MIN_WIDTH) {
            factor = width / DESKTOP_WIDTH;
          }

          const leftRadiusScaledX = leftRadiusX * factor;
          const leftRadiusScaledY = leftRadiusY * factor;
          const rightRadiusScaledX = rightRadiusX * factor;
          const rightRadiusScaledY = rightRadiusY * factor;

          if (rootRef.current) {
            rootRef.current.style.setProperty("--css-card-width", `${imageCardWidth * factor}px`);
            rootRef.current.style.setProperty("--css-card-height", `${imageCardHeight * factor}px`);
          }

          const stepSpan = total > 1 ? (total - 1) / total : 1;

          leftNodes.forEach((node, index) => {
            const localProgress = wrapProgress(index / total - scrollProgress * stepSpan + 0.75);
            const position = getCircularPosition(
              localProgress,
              leftRadiusScaledX,
              leftRadiusScaledY,
              0,
              true,
            );

            const rawStrength = getStrength(position.horizontalDepth);
            const focusStrength = shapeFocus(rawStrength, textFocusStart, textFocusPower);
            const scale = gsap.utils.interpolate(textSideScale, textCenterScale, focusStrength);
            const opacity = gsap.utils.interpolate(textSideOpacity, textCenterOpacity, focusStrength);
            const zIndex = Math.round(gsap.utils.interpolate(Z_INDEX_MIN, leftDepthMax, focusStrength));

            gsap.set(node, {
              x: position.x,
              y: position.y,
              scale,
              opacity,
              zIndex,
              transformOrigin: "50% 50%",
            });
          });

          rightNodes.forEach((node, index) => {
            const localProgress = wrapProgress(index / total - scrollProgress * stepSpan + 0.75);
            const position = getCircularPosition(
              localProgress,
              rightRadiusScaledX,
              rightRadiusScaledY,
              rightAngleOffset,
            );

            const rawStrength = getStrength(-position.horizontalDepth);
            const focusStrength = shapeFocus(rawStrength, imageFocusStart, imageFocusPower);
            const scale = gsap.utils.interpolate(imageSideScale, imageCenterScale, focusStrength);
            const opacity = gsap.utils.interpolate(imageSideOpacity, imageCenterOpacity, focusStrength);
            const zIndex = Math.round(gsap.utils.interpolate(Z_INDEX_MIN, rightDepthMax, focusStrength));

            gsap.set(node, {
              x: position.x,
              y: position.y,
              scale,
              opacity,
              zIndex,
              transformOrigin: "50% 50%",
            });
          });
        };

        render(0);

        const scrollTrigger = ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top top",
          end: `+=${sectionHeight * safeItems.length}%`,
          pin: stickyRef.current,
          scrub,
          pinSpacing,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            render(self.progress);
          },
        });

        const onResize = () => {
          render(progressRef.current);
          scrollTrigger.refresh();
        };

        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          scrollTrigger.kill();
        };
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [
    safeItems,
    scrub,
    pinSpacing,
    sectionHeight,
    leftRadiusX,
    leftRadiusY,
    rightRadiusX,
    rightRadiusY,
    imageCardWidth,
    imageCardHeight,
    textCenterScale,
    textSideScale,
    textCenterOpacity,
    textSideOpacity,
    imageCenterScale,
    imageSideScale,
    imageCenterOpacity,
    imageSideOpacity,
    textFocusStart,
    textFocusPower,
    imageFocusStart,
    imageFocusPower,
    leftAngleOffset,
    rightAngleOffset,
    focusPhase,
    leftDepthMax,
    rightDepthMax,
  ]);

  return (
    <div
      ref={rootRef}
      className={`relative min-h-screen w-full overflow-clip ${className}`}
      style={
        {
          "--css-title-size": titleSize,
          "--css-card-width": `${imageCardWidth}px`,
          "--css-card-height": `${imageCardHeight}px`,
          background,
          color: titleColor,
        } as React.CSSProperties & Record<string, string | number>
      }
    >
      <div
        ref={stickyRef}
        aria-hidden="true"
        className={`relative h-screen w-full overflow-hidden ${reducedMotion ? "hidden" : "max-[1025px]:hidden"}`}
      >
        <div className="relative mx-auto flex h-full w-full">
          <div
            className="relative flex h-full w-[50vw] items-center justify-center"
            style={{ transform: `translateX(calc(${columnSpreadVw}vw - ${columnOffsetPx}px))` }}
          >
            <div className="relative h-[78vh]">
              {safeItems.map((item) => (
                <div
                  key={item.id}
                  className={`circular-scroll-showcase__left-item pointer-events-none absolute left-1/2 top-1/2 origin-center text-center font-display font-bold uppercase text-(length:--css-title-size,clamp(26px,2.8vw,52px)) tracking-[-0.03em] opacity-0 will-change-[transform,opacity] ${
                    wrapTitles ? "w-[36vw] max-w-[460px] whitespace-normal leading-[1.06]" : "w-full whitespace-nowrap leading-none"
                  }`}
                >
                  {item.title}
                </div>
              ))}
            </div>
          </div>

          <div
            className="relative flex h-full w-[50vw] items-center justify-center"
            style={{ transform: `translateX(calc(${columnOffsetPx}px - ${columnSpreadVw}vw))` }}
          >
            <div className="relative h-[78vh]">
              {safeItems.map((item) => (
                <div
                  key={item.id}
                  className="circular-scroll-showcase__right-item absolute left-1/2 top-1/2 ml-[calc(var(--css-card-width,210px)*-0.5)] mt-[calc(var(--css-card-height,210px)*-0.5)] h-(--css-card-height,210px) w-(--css-card-width,210px) origin-center opacity-0 will-change-[transform,opacity]"
                >
                  <div
                    className={
                      borderlessImages
                        ? "relative h-full w-full overflow-hidden rounded-[18px] bg-black"
                        : "relative h-full w-full overflow-hidden rounded-[18px] bg-[#0B0B0B] border border-white/20 shadow-[0_24px_50px_rgba(0,0,0,0.65)] flex items-center justify-center"
                    }
                  >
                    {imageContain ? (
                      <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-white/95 p-4">
                        <img
                          src={item.image}
                          alt={item.alt}
                          className="pointer-events-none block h-24 w-24 select-none object-contain"
                          draggable="false"
                        />
                      </div>
                    ) : (
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="pointer-events-none block h-full w-full select-none object-cover"
                        draggable="false"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tablet / Mobile / Reduced Motion Clean Responsive Grid */}
      <div
        className={`w-full px-5 py-12 max-md:px-4 max-md:py-10 ${
          reducedMotion ? "block" : "sr-only max-[1025px]:not-sr-only max-[1025px]:block"
        }`}
      >
        <div className="mx-auto grid w-full max-w-5xl grid-cols-3 gap-5 max-md:grid-cols-2 max-md:gap-4">
          {safeItems.map((item) => (
            <article key={item.id} className={`w-full ${gridCardClassName}`}>
              <div
                className={
                  borderlessImages
                    ? `relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-black max-md:rounded-[14px] ${gridImageClassName}`
                    : `relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#0B0B0B] border border-white/20 max-md:rounded-[14px] flex items-center justify-center ${gridImageClassName}`
                }
              >
                {imageContain ? (
                  <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl bg-white/95 p-3">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-16 w-16 sm:h-20 sm:w-20 object-contain"
                      draggable="false"
                    />
                  </div>
                ) : (
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="block h-full w-full object-cover"
                    draggable="false"
                  />
                )}
              </div>

              <h3
                className={`mt-3 text-center font-display font-bold uppercase text-[clamp(14px,2.8vw,20px)] leading-tight tracking-[-0.02em] max-md:mt-2 ${gridTitleClassName}`}
              >
                {item.title}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface CircularSplitRollProps
  extends Omit<
    CircularSplitRollCompProps,
    "leftRadiusX" | "leftRadiusY" | "rightRadiusX" | "rightRadiusY" | "imageCardWidth" | "imageCardHeight"
  > {
  radius?: number;
  cardSize?: number;
  leftRadiusX?: number;
  leftRadiusY?: number;
  rightRadiusX?: number;
  rightRadiusY?: number;
  imageCardWidth?: number;
  imageCardHeight?: number;
}

export default function CircularSplitRoll({
  items = defaultItems,
  radius = 480,
  cardSize = 205,
  sectionHeight = 45,
  leftRadiusX,
  leftRadiusY,
  rightRadiusX,
  rightRadiusY,
  imageCardWidth,
  imageCardHeight,
  ...rest
}: CircularSplitRollProps) {
  return (
    <CircularSplitRollComp
      items={items}
      sectionHeight={sectionHeight}
      leftRadiusX={leftRadiusX ?? radius}
      leftRadiusY={leftRadiusY ?? radius}
      rightRadiusX={rightRadiusX ?? radius}
      rightRadiusY={rightRadiusY ?? radius}
      imageCardWidth={imageCardWidth ?? cardSize}
      imageCardHeight={imageCardHeight ?? cardSize}
      {...rest}
    />
  );
}
