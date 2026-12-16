"use client";

import { useMemo, useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export interface GalleryCardItem {
  src: string;
  title: string;
  subtitle?: string;
  tag?: string;
  href?: string;
}

interface ImageCardProps {
  item: GalleryCardItem;
}

const ImageCard = ({ item }: ImageCardProps) => {
  const isExternal = Boolean(item.href && item.href.startsWith("http"));
  const inner = (
    <div className="group w-full h-[220px] sm:h-[280px] md:h-[340px] flex-shrink-0 bg-[#FAEBD7] border border-[#211D19]/25 transition-transform duration-300 hover:scale-[1.02] cursor-pointer relative overflow-hidden will-change-transform backface-hidden preserve-3d">
      <img
        src={item.src}
        alt={item.title}
        loading="lazy"
        className="w-full h-full object-cover object-top opacity-95 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#211D19]/90 via-[#211D19]/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex flex-col gap-1 text-[#FAEBD7]">
        {item.tag && (
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#FAEBD7]/80 font-semibold">
            {item.tag}
          </span>
        )}
        <div className="flex items-center justify-between gap-2">
          <p className="font-display font-bold text-xs sm:text-sm uppercase tracking-[-0.01em] line-clamp-1">
            {item.title}
          </p>
          {item.href && <ArrowUpRight className="w-3.5 h-3.5 text-[#FAEBD7] shrink-0" />}
        </div>
        {item.subtitle && (
          <p className="text-[11px] text-[#FAEBD7]/85 line-clamp-2 leading-snug">
            {item.subtitle}
          </p>
        )}
      </div>
    </div>
  );

  if (item.href) {
    return (
      <a
        href={item.href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        aria-label={`${item.title}${item.subtitle ? ` — ${item.subtitle}` : ""}`}
        className="block"
      >
        {inner}
      </a>
    );
  }

  return inner;
};

interface ParallaxUnfurlingGalleryProps {
  items: GalleryCardItem[];
  className?: string;
}

export default function ParallaxUnfurlingGallery({
  items,
  className = "",
}: ParallaxUnfurlingGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const colMedia = useMemo(() => {
    const safe = items.length > 0 ? items : [];
    const padToMin = (arr: GalleryCardItem[]) =>
      arr.length >= 2 ? [...arr, ...arr, ...arr] : [...arr, ...arr, ...arr, ...arr, ...arr, ...arr];

    const col1Base = safe.filter((_, i) => i % 4 === 0);
    const col2Base = safe.filter((_, i) => i % 4 === 1);
    const col3Base = safe.filter((_, i) => i % 4 === 2);
    const col4Base = safe.filter((_, i) => i % 4 === 3);

    return {
      col1: padToMin(col1Base.length ? col1Base : safe),
      col2: padToMin(col2Base.length ? col2Base : safe),
      col3: padToMin(col3Base.length ? col3Base : safe),
      col4: padToMin(col4Base.length ? col4Base : safe),
    };
  }, [items]);

  // Driven by normal window scroll across this container so the user is never scroll-trapped
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    mass: 0.45,
  });

  const rotateY = useTransform(smoothProgress, [0, 1], [-16, -2]);
  const rotateX = useTransform(smoothProgress, [0, 1], [12, 2]);
  const rotateZ = useTransform(smoothProgress, [0, 1], [6, 1]);
  const translateZ = useTransform(smoothProgress, [0, 1], [-80, 40]);

  const yCol1 = useTransform(smoothProgress, [0, 1], ["-6%", "-34%"]);
  const yCol2 = useTransform(smoothProgress, [0, 1], ["-32%", "6%"]);
  const yCol3 = useTransform(smoothProgress, [0, 1], ["-8%", "-36%"]);
  const yCol4 = useTransform(smoothProgress, [0, 1], ["-26%", "12%"]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[260vh] bg-[#FAEBD7] text-[#211D19] font-sans ${className}`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="relative w-full h-full bg-[#FAEBD7] overflow-hidden flex items-center justify-center">
          <div
            className="absolute inset-0 flex justify-center items-center"
            style={{ perspective: "1200px" }}
          >
            {/* Subtle edge fade into #FAEBD7 */}
            <div className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_40px_80px_-28px_rgba(250,235,215,0.65),inset_0_-40px_80px_-28px_rgba(250,235,215,0.65)]" />

            {/* Full-bleed Parallax 3D Image Grid Matrix */}
            <motion.div
              style={{
                rotateX,
                rotateY,
                rotateZ,
                z: translateZ,
                transformStyle: "preserve-3d",
              }}
              className="flex gap-4 md:gap-5 justify-center items-center w-[138vw] h-[175vh] origin-center opacity-100 will-change-transform backface-hidden"
            >
              <motion.div
                style={{ y: yCol1 }}
                className="flex flex-col gap-4 md:gap-5 w-[31vw] min-w-[240px] pointer-events-auto"
              >
                {colMedia.col1.map((item, index) => (
                  <ImageCard key={`col1-${index}`} item={item} />
                ))}
              </motion.div>

              <motion.div
                style={{ y: yCol2 }}
                className="flex flex-col gap-4 md:gap-5 w-[31vw] min-w-[240px] pointer-events-auto"
              >
                {colMedia.col2.map((item, index) => (
                  <ImageCard key={`col2-${index}`} item={item} />
                ))}
              </motion.div>

              <motion.div
                style={{ y: yCol3 }}
                className="flex flex-col gap-4 md:gap-5 w-[31vw] min-w-[240px] pointer-events-auto"
              >
                {colMedia.col3.map((item, index) => (
                  <ImageCard key={`col3-${index}`} item={item} />
                ))}
              </motion.div>

              <motion.div
                style={{ y: yCol4 }}
                className="flex flex-col gap-4 md:gap-5 w-[31vw] min-w-[240px] pointer-events-auto"
              >
                {colMedia.col4.map((item, index) => (
                  <ImageCard key={`col4-${index}`} item={item} />
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
