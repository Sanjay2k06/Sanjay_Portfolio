import { ScatterList, type ScatterItem } from './ui/scatter-list';

const TECHNICAL_STACK: ScatterItem[] = [
  { title: 'Python & C', note: 'Programming · Core Logic & Automation' },
  { title: 'React & Next.js', note: 'Frontend · TypeScript & Dynamic Web' },
  { title: 'Tailwind CSS', note: 'Frontend · HTML, CSS & UI Architecture' },
  { title: 'FastAPI & Flask', note: 'Backend · High-Speed REST APIs' },
  { title: 'MongoDB & MySQL', note: 'Databases · NoSQL & Relational Storage' },
  { title: 'Firebase', note: 'Databases · Realtime & Auth' },
  { title: 'Machine Learning', note: 'AI · Models, Training & NLP' },
  { title: 'YOLO & Vision', note: 'Computer Vision · Object Detection' },
  { title: 'Pose Estimation', note: 'Computer Vision · Behaviour Analysis' },
  { title: 'Gen AI & LLMs', note: 'Generative AI · RAG & Prompt Engineering' },
  { title: 'Arduino & ESP32', note: 'Embedded & IoT · Sensor Interfacing' },
  { title: 'Git & Postman', note: 'Tools · GitHub, VS Code & Testing' },
];

export function Expertise() {
  return (
    <section
      id="expertise"
      aria-label="My Technical Playground"
      className="relative z-10 bg-transparent text-[#1B1916] border-t border-[#1B1916]/12"
    >
      <ScatterList
        items={TECHNICAL_STACK}
        topFraction={0.22}
        autoListAfterMs={2000}
        stretch={1}
        blur={1}
        aberration={1}
        toggle={true}
      >
        <div className="pointer-events-none absolute top-6 sm:top-[5.25rem] left-[4vw] z-20 max-w-[88vw] sm:max-w-[66vw]">
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[-0.025em] text-[#1B1916]">
            MY TECHNICAL PLAYGROUND.
          </h2>
          <p className="mt-1.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#645E53]">
            Click Space to Shuffle · Switch Scatter / List
          </p>
        </div>
      </ScatterList>
    </section>
  );
}
