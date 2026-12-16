import { CONTACT_INFO, NAV_ITEMS } from '../data/portfolio';
import FuzzyGazeFooter, { type FooterColumn } from './ui/fuzzy-gaze-footer';
import SealedPopupLetter from './ui/sealed-popup-letter';

const WHATSAPP_NUMBER = '917200809026';

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Navigate',
    links: NAV_ITEMS.slice(0, 4).map((item) => ({
      label: item.label,
      href: `#${item.id}`,
    })),
  },
  {
    title: 'Explore',
    links: NAV_ITEMS.slice(4).map((item) => ({
      label: item.label,
      href: `#${item.id}`,
    })),
  },
  {
    title: 'Selected Work',
    links: [
      { label: 'MustardWorks', href: 'https://mustardworks.in/' },
      { label: 'Transwagon', href: 'https://transwagon-27demo.vercel.app/' },
      { label: 'Aditya Outdoors', href: 'https://adityaoutdoors.vercel.app/' },
      { label: 'Isai', href: 'https://isaiiiii.vercel.app/' },
    ],
  },
  {
    title: 'Connect',
    links: [
      { label: 'GitHub', href: CONTACT_INFO.github },
      { label: 'LinkedIn', href: CONTACT_INFO.linkedin },
      { label: 'WhatsApp', href: `https://wa.me/${WHATSAPP_NUMBER}` },
      { label: CONTACT_INFO.phone, href: CONTACT_INFO.phoneHref },
    ],
  },
];

const SEALED_CONTACT_LINKS = [
  { label: CONTACT_INFO.phone, href: CONTACT_INFO.phoneHref, external: false },
  { label: CONTACT_INFO.email, href: CONTACT_INFO.emailHref, external: false },
  { label: 'GitHub', href: CONTACT_INFO.github, external: true },
  { label: 'LinkedIn', href: CONTACT_INFO.linkedin, external: true },
];

export function ContactAndFooter() {
  const handleWhatsAppRedirect = async (description: string) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(description)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* Direct Contact Section */}
      <section
        id="contact"
        aria-label="Contact"
        className="relative z-0 w-full h-[100svh] min-h-[680px] overflow-hidden bg-transparent"
      >
        <SealedPopupLetter
          height="100svh"
          name={CONTACT_INFO.name}
          issue={`${CONTACT_INFO.location} · Direct Contact`}
          eyebrow="Direct Contact"
          headline="Let's create something meaningful."
          body="Write your project description or message below and continue directly on WhatsApp."
          placeholder="Describe your project or message..."
          cta="Send Message"
          doneEyebrow="Ready on WhatsApp"
          doneHeadline="Redirecting to +91 7200809026."
          doneLink={{
            label: 'Open WhatsApp Chat',
            href: `https://wa.me/${WHATSAPP_NUMBER}`,
          }}
          contactLinks={SEALED_CONTACT_LINKS}
          onSubscribe={handleWhatsAppRedirect}
        />
      </section>

      {/* Interactive Silk Blend Footer */}
      <FuzzyGazeFooter
        wordmark="Sanjay R"
        wordmarkHref="#home"
        columns={FOOTER_COLUMNS}
        email={CONTACT_INFO.email}
        background="transparent"
        height="min(100svh, 920px)"
      />
    </>
  );
}
