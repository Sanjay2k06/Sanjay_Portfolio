import { CONTACT_INFO } from '../data/portfolio';
import Elias, { type EliasBook, type EliasLetter } from './ui/elias-author-hero';

interface HeroProps {
  onExploreClick?: () => void;
}

const HERO_BOOKS: EliasBook[] = [
  {
    label: '1st Prize · Cyber',
    title: 'Phishing Detection',
    coverLines: ['Aegis', 'Phishing', 'Defense'],
    topics: ['Python', 'FastAPI', 'ML'],
    art: 'sunrise',
    colors: { cover: '#1a1512', type: '#f5efe6', spine: '#d97757' },
    chapter: 'Project 04',
    chapterTitle: 'Real-Time Threat Intelligence',
    text: 'Analyzes URLs, emails, and websites for real-time phishing signals with evidence-based reporting.',
  },
  {
    label: '3rd Prize · Hardware',
    title: 'Smart Blind Stick',
    coverLines: ['Smart', 'Blind', 'Stick'],
    topics: ['ESP32', 'Vision', 'Sensors'],
    art: 'lamp',
    colors: { cover: '#141a16', type: '#edf3ee', spine: '#8fb59a' },
    chapter: 'Project 01',
    chapterTitle: 'Assistive Navigation Stick',
    text: 'Integrates ESP32 ultrasonic arrays with AI object recognition and voice guidance for mobility.',
  },
  {
    label: 'Vision Security',
    title: 'CineGuard Vision',
    coverLines: ['Theatre', 'Security', 'Vision'],
    topics: ['YOLO', 'Gemini', 'Pose AI'],
    art: 'path',
    colors: { cover: '#17141c', type: '#f1ecf9', spine: '#b4a6d8' },
    chapter: 'Project 03',
    chapterTitle: 'Anti-Piracy Detection',
    text: 'Uses YOLO detection, pose estimation, Gemini video understanding & Telegram manager alerts.',
  },
  {
    label: 'Mobile Assistive',
    title: 'NavEye Android',
    coverLines: ['NavEye', 'Assistive', 'Navigator'],
    topics: ['Android', 'Mobile AI', 'Voice'],
    art: 'days',
    colors: { cover: '#13181c', type: '#eaf2f8', spine: '#a3c8de' },
    chapter: 'Project 02',
    chapterTitle: 'Spatial Wayfinding App',
    text: 'Android navigation companion delivering obstacle awareness and voice-guided turn feedback.',
  },
];

const HERO_LETTER: EliasLetter = {
  eyebrow: 'Engineering Notes',
  greeting: 'Builder log,',
  stamp: 'Shipped',
  postmark: 'CHENNAI',
  seal: 'SR',
  sealing: 'Dispatching build',
  counter: 'Note',
  messages: [
    'Software feels alive when clean interfaces hide complex AI, vision, and backend pipelines underneath.',
    'From ESP32 ultrasonic sensors to YOLO theatre vision, every prototype starts with a real human problem.',
    'Client launches taught me full ownership—owning architecture, UI craft, FastAPI APIs, and production delivery.',
  ],
};

export function Hero({ onExploreClick: _onExploreClick }: HeroProps) {
  const socialLinks = [
    { label: 'GitHub', href: CONTACT_INFO.github },
    { label: 'LinkedIn', href: CONTACT_INFO.linkedin },
    { label: 'Email', href: CONTACT_INFO.emailHref },
  ];

  return (
    <section
      id="home"
      aria-label="Hero — Sanjay R"
      className="relative z-10 bg-transparent text-[#1B1916]"
    >
      <Elias
        hideHeader={true}
        name={{ first: 'SANJAY', last: 'ENGINEER' }}
        intro={{
          roles: ['Full Stack Developer', 'AI & IoT'],
          headline: ['Building digital', 'experiences &', 'intelligent systems.'],
          description:
            'Computer Science undergraduate crafting full-stack web apps, computer vision systems, and real-world IoT hardware.',
        }}
        portrait={{
          src: '/hero/sanjay-portrait.webp',
          alt: 'Sanjay R portrait',
          width: 527,
          height: 1046,
        }}
        books={HERO_BOOKS}
        bookCard={{
          href: '#projects',
          open: 'Inspect',
          close: 'Close and preview next project',
          folio: '01',
        }}
        letter={HERO_LETTER}
        socialLinks={socialLinks}
      />

      {/* Miniature transparent beach cutout on Hero right side — bends, expands & gains background on scroll into About */}
      <div
        data-hero-morph-start
        className="pointer-events-none absolute top-[53vh] right-[4vw] md:top-auto md:right-[2vw] md:bottom-[2.5vh] z-30 w-[82px] sm:w-[110px] lg:w-[126px] aspect-[420/408] will-change-transform"
      >
        <img
          src="/hero/sanjay-beach-cutout.webp"
          alt="Sanjay R"
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="size-full object-contain object-bottom drop-shadow-[0_12px_24px_rgba(27,25,22,0.18)]"
        />
      </div>
    </section>
  );
}
