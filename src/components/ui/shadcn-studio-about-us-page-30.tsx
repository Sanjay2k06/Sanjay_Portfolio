'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useInView, useScroll, useTransform, type MotionValue } from 'motion/react';
import { cn } from '../../lib/utils';

export interface PortraitImage {
  src: string;
  alt: string;
}

export interface AboutHighlightRow {
  label: string;
  value: string;
}

export interface AboutUsPage30Props {
  eyebrow?: string;
  heading?: string;
  portraitImage?: PortraitImage;
  leadText?: string;
  bodyText?: string;
  highlights?: AboutHighlightRow[];
  className?: string;
}

const DEFAULT_PORTRAIT: PortraitImage = {
  src: '/about/sanjay-hdr-cutout.webp',
  alt: 'Sanjay R HDR portrait',
};

const DEFAULT_LEAD =
  'I design human-centered interfaces and engineer end-to-end intelligent systems — bridging full-stack web craft, computer vision AI, and real-world IoT hardware.';

const DEFAULT_BODY =
  'Based in Chennai, India, I build scalable applications with React, Next.js, Tailwind CSS, and FastAPI alongside applied intelligence models built with YOLO, LLMs, and embedded microcontrollers.';

const DEFAULT_HIGHLIGHTS: AboutHighlightRow[] = [
  {
    label: 'Core Disciplines',
    value: 'Full Stack Web Architecture · Computer Vision & LLMs · Embedded ESP32 & IoT',
  },
  {
    label: 'Hackathons & Recognition',
    value: "1st Prize InnoClash '26 International Hackathon · Alumni Appreciation Award · 3rd Prize Hardware",
  },
  {
    label: 'Education & Experience',
    value: 'B.E. Computer Science & Engineering (Anand Institute of Higher Technology) · Divine Technologies & Dominova Internships',
  },
];

const Reveal = ({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 32 }}
      animate={
        isInView
          ? { opacity: 1, filter: 'blur(0px)', y: 0 }
          : { opacity: 0, filter: 'blur(10px)', y: 32 }
      }
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const ScrollWord = ({
  word,
  range,
  progress,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}) => {
  const opacity = useTransform(progress, range, [0.2, 1]);
  const y = useTransform(progress, range, [10, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className="inline-block mr-[0.26em] will-change-transform"
    >
      {word}
    </motion.span>
  );
};

const ScrollRevealParagraph = ({ text }: { text: string }) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.92', 'center 0.52'],
  });
  const words = text.split(' ');

  return (
    <p
      ref={containerRef}
      className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold tracking-tight leading-[1.22] text-[#1B1916]"
    >
      {words.map((word, index) => {
        const start = (index / words.length) * 0.72;
        const end = Math.min(1, start + 0.28);
        return (
          <ScrollWord
            key={`${index}-${word}`}
            word={word}
            range={[start, end]}
            progress={scrollYProgress}
          />
        );
      })}
    </p>
  );
};

const AboutPortraitSlot = ({ portrait }: { portrait: PortraitImage }) => (
  <div
    data-about-morph-target
    className="relative row-span-2 flex h-[440px] sm:h-[560px] lg:h-[650px] items-end justify-center overflow-visible bg-transparent"
  >
    <img
      src={portrait.src}
      alt={portrait.alt}
      draggable={false}
      decoding="async"
      fetchPriority="high"
      className="size-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(27,25,22,0.16)]"
    />
  </div>
);

const AboutUsPage30 = ({
  eyebrow = '// About me',
  heading = 'Designing interfaces & engineering intelligent systems.',
  portraitImage = DEFAULT_PORTRAIT,
  leadText = DEFAULT_LEAD,
  bodyText = DEFAULT_BODY,
  highlights = DEFAULT_HIGHLIGHTS,
  className,
}: AboutUsPage30Props) => {
  return (
    <section className={cn('bg-transparent text-[#1B1916] py-14 sm:py-20 lg:py-24 w-full', className)}>
      <div className="w-full max-w-none space-y-10 px-4 sm:px-8 lg:space-y-12 lg:px-12">
        <div className="space-y-3">
          <Reveal>
            <p className="text-[#645E53] text-lg font-medium italic sm:text-xl font-serif">
              {eyebrow}
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.04] text-[#1B1916]">
              {heading}
            </h2>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:gap-14 md:grid-cols-[44%_1fr]">
          <AboutPortraitSlot portrait={portraitImage} />

          <div className="flex flex-col justify-center space-y-8 lg:pr-6">
            <ScrollRevealParagraph text={leadText} />

            <Reveal delay={0.15}>
              <p className="text-base sm:text-lg leading-relaxed text-[#4E493F] max-w-2xl">
                {bodyText}
              </p>
            </Reveal>

            <div className="divide-y divide-[#1B1916]/12 border-t border-b border-[#1B1916]/12">
              {highlights.map((row, idx) => (
                <Reveal key={row.label} delay={0.12 + idx * 0.08} className="py-4 sm:py-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#645E53]">
                    {row.label}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base font-medium leading-snug text-[#1B1916]">
                    {row.value}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUsPage30;
