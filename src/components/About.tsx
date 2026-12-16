import AboutUsPage30 from './ui/shadcn-studio-about-us-page-30';

export function About() {
  return (
    <section
      id="about"
      aria-label="About Me"
      className="relative z-10 bg-transparent text-[#1B1916]"
    >
      <AboutUsPage30
        eyebrow="// About me"
        heading="Designing interfaces & engineering intelligent systems."
        portraitImage={{
          src: '/about/sanjay-hdr-cutout.webp',
          alt: 'Sanjay R HDR portrait',
        }}
      />
    </section>
  );
}
