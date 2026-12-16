"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/utils";

export interface MenuItem {
  num: string;
  name: string;
  clipId: string;
  image: string;
  category?: string;
  href?: string;
  displayUrl?: string;
}

const defaultItems: MenuItem[] = [
  {
    num: "01",
    name: "MustardWorks",
    clipId: "clip-original",
    image: "/previews/mustardworks.png",
  },
  {
    num: "02",
    name: "Transwagon",
    clipId: "clip-hexagons",
    image: "/previews/transwagon.png",
  },
  {
    num: "03",
    name: "Isai",
    clipId: "clip-pixels",
    image: "/previews/isai.png",
  },
];

export const ConnoisseurStackInteractor = ({
  items = defaultItems,
  className,
}: {
  items?: MenuItem[];
  className?: string;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<SVGImageElement>(null);
  const mainGroupRef = useRef<SVGGElement>(null);
  const masterTl = useRef<gsap.core.Timeline | null>(null);

  const createLoop = (index: number) => {
    const item = items[index];
    if (!item) return;
    const selector = `#${item.clipId} .path`;

    if (masterTl.current) masterTl.current.kill();

    if (imageRef.current) imageRef.current.setAttribute("href", item.image);
    if (mainGroupRef.current)
      mainGroupRef.current.setAttribute("clip-path", `url(#${item.clipId})`);

    gsap.set(selector, { scale: 0, transformOrigin: "50% 50%" });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });

    // 1. IN (Expo Out)
    tl.to(selector, {
      scale: 1,
      duration: 0.8,
      stagger: { amount: 0.4, from: "random" },
      ease: "expo.out",
    })
      // 2. IDLE (Sine Breath)
      .to(selector, {
        scale: 1.05,
        duration: 1.5,
        yoyo: true,
        repeat: 1,
        ease: "sine.inOut",
        stagger: { amount: 0.2, from: "center" },
      })
      // 3. OUT (Expo In)
      .to(selector, {
        scale: 0,
        duration: 0.6,
        stagger: { amount: 0.3, from: "edges" },
        ease: "expo.in",
      });

    masterTl.current = tl;
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      createLoop(0);
    }, containerRef);
    return () => {
      if (masterTl.current) masterTl.current.kill();
      ctx.revert();
    };
  }, [items]);

  const handleItemHover = (index: number) => {
    if (index === activeIndex) return;
    setActiveIndex(index);
    createLoop(index);
  };

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col lg:flex-row items-center justify-between min-h-screen w-full px-6 pt-24 pb-16 sm:px-10 sm:pt-28 lg:px-16 xl:px-24 overflow-hidden transition-colors duration-500",
        "bg-[#FAEBD7] text-[#211D19]",
        className
      )}
    >
      {/* LEFT SIDE: HIGH CONTRAST CLIENT MENU */}
      <div className="z-20 w-full lg:w-[52%]">
        <nav aria-label="Client websites">
          <ul className="flex flex-col gap-5 sm:gap-6">
            {items.map((item, index) => {
              const isActive = activeIndex === index;
              const words = item.name.split(" ");
              const splitPoint = Math.ceil(words.length / 2);
              const line1 =
                words.length > 2 ? words.slice(0, splitPoint).join(" ") : item.name;
              const line2 =
                words.length > 2 ? words.slice(splitPoint).join(" ") : "";

              return (
                <li
                  key={item.num}
                  onMouseEnter={() => handleItemHover(index)}
                  onFocus={() => handleItemHover(index)}
                  className="group cursor-pointer"
                >
                  <div className="flex items-start gap-4 sm:gap-6">
                    <span
                      className={cn(
                        "font-display text-lg sm:text-2xl font-bold transition-all duration-500 mt-1 shrink-0 tabular-nums",
                        isActive
                          ? "text-[#211D19] scale-110"
                          : "text-[#75685C]/65"
                      )}
                    >
                      {item.num}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        {item.href ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onFocus={() => handleItemHover(index)}
                            className="inline-flex items-baseline gap-2.5 focus:outline-none focus-visible:underline"
                          >
                            <h2
                              className={cn(
                                "font-display text-2xl sm:text-3xl xl:text-[2.5rem] font-extrabold uppercase tracking-tight leading-[0.95] transition-all duration-500",
                                isActive
                                  ? "text-[#211D19] opacity-100 translate-x-3"
                                  : "text-[#75685C] opacity-55 translate-x-0 group-hover:opacity-85"
                              )}
                            >
                              {line1}
                              {line2 ? (
                                <>
                                  <br />
                                  {line2}
                                </>
                              ) : null}
                            </h2>
                            <ArrowUpRight
                              className={cn(
                                "w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-all duration-300",
                                isActive
                                  ? "opacity-100 translate-x-3 text-[#211D19]"
                                  : "opacity-0 group-hover:opacity-60 text-[#75685C]"
                              )}
                            />
                          </a>
                        ) : (
                          <h2
                            className={cn(
                              "font-display text-2xl sm:text-3xl xl:text-[2.5rem] font-extrabold uppercase tracking-tight leading-[0.95] transition-all duration-500",
                              isActive
                                ? "text-[#211D19] opacity-100 translate-x-3"
                                : "text-[#75685C] opacity-55 translate-x-0"
                            )}
                          >
                            {line1}
                            {line2 ? (
                              <>
                                <br />
                                {line2}
                              </>
                            ) : null}
                          </h2>
                        )}
                      </div>

                      {item.category && (
                        <p
                          className={cn(
                            "text-[11px] uppercase tracking-[0.18em] mt-1 transition-all duration-500",
                            isActive
                              ? "text-[#211D19]/75 opacity-100 translate-x-3"
                              : "text-[#75685C] opacity-0 group-hover:opacity-70"
                          )}
                        >
                          {item.category}
                          {item.displayUrl ? ` · ${item.displayUrl}` : ""}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* RIGHT SIDE: GSAP CLIP-MASK SVG SHOWCASE */}
      <div className="relative w-full lg:w-[46%] flex flex-col justify-center items-center mt-14 lg:mt-0">
        <a
          href={activeItem?.href || "#"}
          target={activeItem?.href ? "_blank" : undefined}
          rel={activeItem?.href ? "noopener noreferrer" : undefined}
          aria-label={
            activeItem
              ? `Open live website ${activeItem.name}`
              : "Client preview"
          }
          className="relative z-10 block w-full max-w-[540px] group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#211D19]"
        >
          <svg
            viewBox="0 0 500 500"
            className="w-full h-auto drop-shadow-[0_24px_48px_rgba(33,29,25,0.18)]"
          >
            <defs>
              <clipPath id="clip-original">
                <path
                  className="path"
                  d="M480.6,235H19.4c-6,0-10.8-4.9-10.8-10.8v-9.5c0-6,4.9-10.8,10.8-10.8h461.1c6,0,10.8,4.9,10.8,10.8v9.5C491.4,230.2,486.6,235,480.6,235z"
                />
                <path
                  className="path"
                  d="M483.1,362.4H16.9c-4.6,0-8.3-3.7-8.3-8.3v-1.8c0-4.6,3.7-8.3,8.3-8.3h466.1c4.6,0,8.3,3.7,8.3,8.3v1.8C491.4,358.7,487.7,362.4,483.1,362.4z"
                />
                <path
                  className="path"
                  d="M460.3,336.3H39.7c-17.2,0-31.1-13.9-31.1-31.1v-31.5c0-17.2,13.9-31.1,31.1-31.1h420.7c17.2,0,31.1,13.9,31.1,31.1v31.5C491.4,322.4,477.5,336.3,460.3,336.3z"
                />
                <path
                  className="path"
                  d="M459.2,196.2H40.8v-35c0-47.5,38.5-86,86-86h246.5c47.5,0,86,38.5,86,86V196.2z"
                />
                <path
                  className="path"
                  d="M441.9,424.9H58.1c-9.6,0-17.3-7.8-17.3-17.3v-37.4h418.5v37.4C459.2,417.1,451.5,424.9,441.9,424.9z"
                />
              </clipPath>

              <clipPath id="clip-hexagons">
                <rect className="path" x="20" y="20" width="200" height="280" rx="12" />
                <rect className="path" x="20" y="320" width="200" height="160" rx="12" />
                <rect className="path" x="240" y="20" width="240" height="140" rx="12" />
                <rect className="path" x="240" y="180" width="110" height="160" rx="12" />
                <rect className="path" x="370" y="180" width="110" height="160" rx="12" />
                <rect className="path" x="240" y="360" width="240" height="120" rx="12" />
              </clipPath>

              <clipPath id="clip-pixels">
                {Array.from({ length: 9 }).map((_, i) => (
                  <rect
                    key={i}
                    className="path"
                    x={(i % 3) * 160 + 20}
                    y={Math.floor(i / 3) * 160 + 20}
                    width="140"
                    height="140"
                    rx="4"
                  />
                ))}
              </clipPath>
            </defs>

            <g ref={mainGroupRef} clipPath={`url(#${items[0]?.clipId ?? "clip-original"})`}>
              <image
                ref={imageRef}
                href={items[0]?.image}
                width="500"
                height="500"
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
          </svg>

          {activeItem?.href && (
            <div className="mt-4 flex items-center justify-between border-t border-[#D8C7B3] pt-3 text-xs uppercase tracking-[0.18em] text-[#75685C] group-hover:text-[#211D19] transition-colors">
              <span>{activeItem.displayUrl || activeItem.name}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#211D19]">
                Visit Site <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
        </a>
      </div>
    </div>
  );
};

export const Component = ConnoisseurStackInteractor;
export default ConnoisseurStackInteractor;
