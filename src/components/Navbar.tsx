import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CONTACT_INFO, NAV_ITEMS } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
}

export function Navbar({ activeSection }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Minimal Floating Scaling Hamburger Trigger (No header bar or brand label) */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-50">
        <div className="w-full px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-end">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="pointer-events-auto group relative flex items-center justify-center focus:outline-none cursor-pointer"
          >
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#1B1916] text-[#F3F2EC] shadow-[0_8px_24px_rgba(27,25,22,0.18)] transition-transform duration-300 group-hover:scale-110 active:scale-95">
              <span className="relative h-3.5 w-5 flex flex-col justify-between items-center">
                <motion.span
                  animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.76, 0, 0.24, 1] }}
                  className="block h-[1.5px] w-5 bg-current origin-center"
                />
                <motion.span
                  animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                  className="block h-[1.5px] w-5 bg-current"
                />
                <motion.span
                  animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.76, 0, 0.24, 1] }}
                  className="block h-[1.5px] w-5 bg-current origin-center"
                />
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Silk Blend Scaling Overlay Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Scaling Hamburger Navigation"
            initial={{ clipPath: 'circle(0% at calc(100% - 2.75rem) 2.15rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 2.75rem) 2.15rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 2.75rem) 2.15rem)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            style={{ background: 'linear-gradient(90deg, #F3F2EC 23%, #D8D4C7 100%)' }}
            className="fixed inset-0 z-40 text-[#1B1916] flex flex-col justify-between px-6 sm:px-12 lg:px-20 pt-24 pb-10 overflow-y-auto"
          >
            <div className="max-w-6xl w-full mx-auto my-auto">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#645E53] mb-5">
                Navigation
              </p>
              <ul className="flex flex-col divide-y divide-[#1B1916]/12">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{
                        duration: 0.38,
                        delay: 0.14 + idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavClick(item.id);
                        }}
                        className="group flex items-center justify-between py-3 sm:py-4 transition-transform duration-300 hover:translate-x-3"
                      >
                        <div className="flex items-baseline gap-4 sm:gap-7">
                          <span
                            className={`font-display text-xs sm:text-sm tracking-[0.2em] tabular-nums ${
                              isActive ? 'text-[#1B1916] font-bold' : 'text-[#645E53]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span
                            className={`font-display font-extrabold uppercase tracking-tight text-2xl sm:text-4xl lg:text-5xl transition-colors ${
                              isActive
                                ? 'text-[#1B1916] underline decoration-2 underline-offset-8'
                                : 'text-[#1B1916]/65 group-hover:text-[#1B1916]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#645E53] group-hover:text-[#1B1916] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            <div className="max-w-6xl w-full mx-auto pt-6 border-t border-[#1B1916]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-[#645E53]">
              <span>{CONTACT_INFO.location}</span>
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href={CONTACT_INFO.emailHref}
                  className="hover:text-[#1B1916] transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1B1916] transition-colors"
                >
                  GitHub
                </a>
                <a
                  href={CONTACT_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1B1916] transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
