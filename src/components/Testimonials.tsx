import { DiagonalReviewDrift, type DriftReview } from './ui/diagonal-review-drift';

const TESTIMONIAL_REVIEWS: DriftReview[] = [
  {
    kind: 'video',
    tone: 'paper',
    videoSrc: '/testimonials/mustard_works.mp4',
    quote:
      'MustardWorks shared how end-to-end architecture, responsive UI, and reliable backend delivery elevated their platform launch.',
    name: 'MustardWorks',
    role: 'Client Video Testimonial · mustardworks.in',
  },
  {
    kind: 'stat',
    tone: 'obsidian',
    figure: '1st Prize',
    figureLabel: "InnoClash '26 International Hackathon — SDG Winner",
    image: '/achievements/innoclash-26-sdg-winner-ceremony.jpg?v=2',
    focus: '50% 35%',
    quote: 'AI-powered URL, email & site threat intelligence presented live to jury.',
    name: 'Rajalakshmi Institute of Technology',
    role: 'Cybersecurity & ML',
  },
  {
    kind: 'video',
    tone: 'graphite',
    videoSrc: '/testimonials/jack_and_jane.mp4',
    quote:
      'Jack & Jane reviewed our clear project workflow, clean visual craft, and dependable iteration from wireframes to launch.',
    name: 'Jack & Jane',
    role: 'Client Video Testimonial · Web Build',
  },
  {
    kind: 'photo',
    tone: 'paper',
    image: '/achievements/alumni-appreciation-led-backdrop.jpg?v=2',
    focus: '50% 25%',
    quote:
      'Honored on Annual Day stage for designing and delivering the school’s digital web presence.',
    name: 'Brotherhood Matric School',
    role: 'Alumni Appreciation Award',
  },
  {
    kind: 'video',
    tone: 'chalk',
    videoSrc: '/testimonials/class_testimonials.mp4',
    quote:
      'Peers & mentors highlighted problem-solving ownership across full-stack software, AI vision models, and embedded IoT builds.',
    name: 'Class Testimonials',
    role: 'Peer & Academic Video Feedback',
  },
  {
    kind: 'photo',
    tone: 'paper',
    image: '/testimonials/live-hardware-booth-demo.jpg?v=2',
    focus: '55% 45%',
    quote:
      'Live technical walkthrough at the campus innovation expo — demonstrating connected hardware and interactive software dashboards directly to peers and attendees.',
    name: 'Campus Innovation Expo',
    role: 'Live Hardware & UI Demonstration',
  },
  {
    kind: 'video',
    tone: 'obsidian',
    videoSrc: '/testimonials/founder_day.mp4',
    quote:
      "Founder's Day campus showcase — presenting full-stack, AI, and embedded IoT engineering solutions on stage.",
    name: "Founder's Day",
    role: 'Campus Showcase Video Highlight',
  },
  {
    kind: 'photo',
    tone: 'paper',
    image: '/achievements/innoclash-26-first-prize-winner.jpg?v=2',
    focus: '50% 35%',
    quote: 'Real-world engineering execution spanning cybersecurity, vision AI, and responsive web.',
    name: "InnoClash '26 Jury",
    role: 'Hackathon Recognition',
  },
  {
    kind: 'quote',
    tone: 'graphite',
    badge: 'GOTHAM TIMES · ENDORSED',
    headline: 'A Mentor Who Builds Confidence',
    quote:
      'The software project was developed with professionalism and explained with remarkable clarity. From planning and implementation to real-world applications, every stage was guided carefully. The experience provided practical knowledge, strengthened technical skills, and improved confidence in tackling future challenges.',
    name: 'Sanjiv',
    role: 'Software Project Student',
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      aria-label="Testimonials"
      className="relative z-10 bg-transparent text-[#1B1916] border-t border-[#1B1916]/12"
    >
      <DiagonalReviewDrift
        heading="TRUSTED BY CLIENTS & PEERS."
        subheading="Video Testimonials & Reviews"
        reviews={TESTIMONIAL_REVIEWS}
      />
    </section>
  );
}
