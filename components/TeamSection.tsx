"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Style from "@/style/style.module.css";

import CloseupGirlImg from "@/assets/Image/closeup-young-girl.jpg";
import HandsomeGlassImg from "@/assets/Image/handsome-guy-glass.jpg";
import IsolatedGuyImg from "@/assets/Image/isolated-gray-guy.jpg";
import WomanBgImg from "@/assets/Image/woman-bg.jpg";

gsap.registerPlugin(ScrollTrigger);

/**
 * Tunable animation settings for the Team section:
 * - entranceDistanceY: How far upward each card travels when entering the viewport.
 * - entranceDuration: Base duration (seconds) of the card rise animation.
 * - columnStagger: Subtle delay between columns in the same row.
 * - textDelay: Slight offset before the name & role text settle into place.
 * - parallaxScrub: Smoothness of the scroll-linked differential upward glide per column.
 */
const TEAM_ANIMATION_CONFIG = {
  entranceDistanceY: 80,
  entranceDuration: 0.9,
  columnStagger: 0.09,
  imageStartScale: 1.12,
  textDelay: 0.16,
  parallaxScrub: 0.85,
} as const;

interface TeamMember {
  id: string;
  indexLabel: string;
  name: string;
  role: string;
  intro: string;
  image: StaticImageData;
  imageAlt: string;
  durationOffset: number;
}

interface TeamColumnConfig {
  id: string;
  staggerOffsetClass: string;
  parallaxY: number;
}

const COLUMN_CONFIGS: TeamColumnConfig[] = [
  { id: "col-0", staggerOffsetClass: "lg:mt-0", parallaxY: -22 },
  { id: "col-1", staggerOffsetClass: "lg:mt-16", parallaxY: -58 },
  { id: "col-2", staggerOffsetClass: "lg:mt-6", parallaxY: -34 },
  { id: "col-3", staggerOffsetClass: "lg:mt-24", parallaxY: -74 },
];

// Placeholder team cards using existing studio imagery without fabricating real employee identities.
const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "member-01",
    indexLabel: "01",
    name: "Creative Lead (Placeholder)",
    role: "Art Direction & Strategy",
    intro: "Shapes brand systems and visual narratives that turn complex products into memorable stories.",
    image: CloseupGirlImg,
    imageAlt: "Studio portrait placeholder for Creative Lead role",
    durationOffset: 0,
  },
  {
    id: "member-02",
    indexLabel: "02",
    name: "Lead Designer (Placeholder)",
    role: "UI/UX & Motion Design",
    intro: "Crafts tactile interfaces, micro-interactions, and expressive typographic layouts.",
    image: HandsomeGlassImg,
    imageAlt: "Studio portrait placeholder for Lead Designer role",
    durationOffset: 0.06,
  },
  {
    id: "member-03",
    indexLabel: "03",
    name: "Frontend Architect (Placeholder)",
    role: "Creative Engineering & GSAP",
    intro: "Bridges design craft and production performance with fluid scroll choreography.",
    image: IsolatedGuyImg,
    imageAlt: "Studio portrait placeholder for Frontend Architect role",
    durationOffset: 0.03,
  },
  {
    id: "member-04",
    indexLabel: "04",
    name: "Brand Specialist (Placeholder)",
    role: "Visual Identity & Content",
    intro: "Curates photography, tone of voice, and cohesive multi-channel brand kits.",
    image: WomanBgImg,
    imageAlt: "Studio portrait placeholder for Brand Specialist role",
    durationOffset: 0.1,
  },
  {
    id: "member-05",
    indexLabel: "05",
    name: "Motion Director (Placeholder)",
    role: "Interactive & 3D Web",
    intro: "Designs kinetic transitions, SVG storytelling, and responsive motion systems.",
    image: HandsomeGlassImg,
    imageAlt: "Studio portrait placeholder for Motion Director role",
    durationOffset: 0.04,
  },
  {
    id: "member-06",
    indexLabel: "06",
    name: "Product Strategist (Placeholder)",
    role: "Research & UX Architecture",
    intro: "Maps user journeys and validates flows before a single pixel reaches production.",
    image: IsolatedGuyImg,
    imageAlt: "Studio portrait placeholder for Product Strategist role",
    durationOffset: 0.08,
  },
  {
    id: "member-07",
    indexLabel: "07",
    name: "Systems Engineer (Placeholder)",
    role: "Full-Stack & Infrastructure",
    intro: "Builds resilient APIs, edge caching, and fast cloud deployments at scale.",
    image: WomanBgImg,
    imageAlt: "Studio portrait placeholder for Systems Engineer role",
    durationOffset: 0.05,
  },
  {
    id: "member-08",
    indexLabel: "08",
    name: "Visual Producer (Placeholder)",
    role: "Design Ops & QA",
    intro: "Ensures accessibility, pixel precision, and smooth post-launch iteration.",
    image: CloseupGirlImg,
    imageAlt: "Studio portrait placeholder for Visual Producer role",
    durationOffset: 0.11,
  },
];

// Group cards into 4 vertical columns so cards in the same column always keep
// consistent spacing during parallax and never overlap or collide across rows.
const COLUMNS = COLUMN_CONFIGS.map((config, colIndex) => ({
  ...config,
  colIndex,
  items: TEAM_MEMBERS.map((member, memberIndex) => ({ member, memberIndex })).filter(
    ({ memberIndex }) => memberIndex % COLUMN_CONFIGS.length === colIndex
  ),
}));

export default function TeamSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  // Outer `parallaxRefs` moves entire vertical columns at different speeds,
  // while inner `cardRefs` handles each card's individual upward entrance.
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    const grid = gridRef.current;
    if (!section || !inner || !grid) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTabletOrMobile: "(max-width: 1023px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as {
            isDesktop: boolean;
            isTabletOrMobile: boolean;
            reduceMotion: boolean;
          };

          const headingItems = headingRef.current?.querySelectorAll<HTMLElement>("[data-team-heading]");

          if (reduceMotion) {
            if (headingItems?.length) gsap.set(headingItems, { opacity: 1, y: 0 });
            gsap.set(inner, { scale: 1, opacity: 1 });
            cardRefs.current.forEach((card) => {
              if (!card) return;
              gsap.set(card, { opacity: 1, y: 0 });
              const photo = card.querySelector<HTMLElement>("[data-team-photo]");
              const meta = card.querySelectorAll<HTMLElement>("[data-team-meta]");
              if (photo) gsap.set(photo, { scale: 1 });
              if (meta.length) gsap.set(meta, { opacity: 1, y: 0 });
            });
            return;
          }

          // 1. EDITORIAL HEADER REVEAL
          if (headingItems?.length) {
            gsap.fromTo(
              headingItems,
              { opacity: 0, y: 36 },
              {
                opacity: 1,
                y: 0,
                duration: 0.85,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: headingRef.current,
                  start: "top 85%",
                  toggleActions: "play none none reverse",
                },
              }
            );
          }

          // 2. PER-CARD UPWARD ENTRANCE (Jaéco "Créatifs" inspiration)
          // Each card triggers cleanly when it enters the viewport, preventing Row 2
          // from firing early or colliding with Card 04 in Row 1.
          cardRefs.current.forEach((card, memberIndex) => {
            if (!card) return;
            const member = TEAM_MEMBERS[memberIndex];
            const colIndex = memberIndex % COLUMN_CONFIGS.length;
            const photo = card.querySelector<HTMLElement>("[data-team-photo]");
            const meta = card.querySelectorAll<HTMLElement>("[data-team-meta]");

            const cardDelay = isDesktop ? colIndex * TEAM_ANIMATION_CONFIG.columnStagger : 0;
            const cardDuration = TEAM_ANIMATION_CONFIG.entranceDuration + member.durationOffset;

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            });

            tl.fromTo(
              card,
              {
                opacity: 0,
                y: TEAM_ANIMATION_CONFIG.entranceDistanceY,
              },
              {
                opacity: 1,
                y: 0,
                duration: cardDuration,
                delay: cardDelay,
                ease: "power3.out",
              }
            );

            if (photo) {
              tl.fromTo(
                photo,
                { scale: TEAM_ANIMATION_CONFIG.imageStartScale },
                {
                  scale: 1,
                  duration: cardDuration + 0.3,
                  ease: "power2.out",
                },
                "<"
              );
            }

            if (meta.length) {
              tl.fromTo(
                meta,
                { opacity: 0, y: 18 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.65,
                  stagger: 0.06,
                  ease: "power3.out",
                },
                `<+${TEAM_ANIMATION_CONFIG.textDelay}`
              );
            }
          });

          // 3. COLUMN-LEVEL DIFFERENTIAL PARALLAX ON DESKTOP
          // Scrubbing each vertical column as a whole keeps cards in the same column
          // evenly spaced while adjacent columns glide at organic speeds.
          if (isDesktop) {
            parallaxRefs.current.forEach((col, colIndex) => {
              if (!col) return;
              const config = COLUMN_CONFIGS[colIndex];

              gsap.fromTo(
                col,
                { y: 20 },
                {
                  y: config.parallaxY,
                  ease: "none",
                  scrollTrigger: {
                    trigger: grid,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: TEAM_ANIMATION_CONFIG.parallaxScrub,
                    invalidateOnRefresh: true,
                  },
                }
              );
            });
          } else {
            parallaxRefs.current.forEach((col) => {
              if (col) gsap.set(col, { y: 0 });
            });
          }

          // 4. STACKING TRANSITION FOR THE FOOTER
          // Pin the Team section in place (`pinSpacing: false`) once its bottom reaches
          // the viewport bottom, and subtly scale/dim its content so the Footer (z-20)
          // physically slides up and stacks right on top of it.
          const footerEl = section.nextElementSibling as HTMLElement | null;
          const getPinDistance = () => {
            const footerHeight = footerEl?.offsetHeight ?? window.innerHeight * 0.85;
            return Math.min(footerHeight, window.innerHeight);
          };

          gsap.fromTo(
            inner,
            { scale: 1, opacity: 1 },
            {
              scale: 0.95,
              opacity: 0.45,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: () =>
                  section.offsetHeight >= window.innerHeight ? "bottom bottom" : "top top",
                end: () => `+=${getPinDistance()}`,
                pin: true,
                pinSpacing: false,
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      );
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="team"
      className="relative z-10 overflow-x-clip border-t border-black/10 bg-[#FBFBFB] py-20 md:py-37.5"
    >
      <div
        ref={innerRef}
        className="mx-auto max-w-[1848px] origin-center px-3.75 will-change-transform"
      >
        {/* Editorial Section Header */}
        <div
          ref={headingRef}
          className="flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <div>
            <div data-team-heading className="mb-4 pl-5">
              <span className="selected_work">Creative People</span>
            </div>
            <h2
              data-team-heading
              className={`${Style.font_Inter_h2} text-[34px] leading-tight font-bold text-black md:text-[7vw] xl:text-[104px]`}
            >
              The minds
              <br />
              behind the craft
            </h2>
          </div>

          <p
            data-team-heading
            className={`${Style.font_Inter} max-w-md text-sm leading-relaxed text-black/60 md:pb-2 md:text-base`}
          >
            A multidisciplinary collective of designers, engineers, and strategists building
            digital products with clarity and motion.
          </p>
        </div>

        {/* 4-Column Staggered Editorial Grid */}
        <div
          ref={gridRef}
          className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4 lg:gap-x-7"
        >
          {COLUMNS.map((column) => (
            <div
              key={column.id}
              ref={(el) => {
                parallaxRefs.current[column.colIndex] = el;
              }}
              className={`flex flex-col gap-y-12 ${column.staggerOffsetClass} will-change-transform`}
            >
              {column.items.map(({ member, memberIndex }) => (
                <article
                  key={member.id}
                  ref={(el) => {
                    cardRefs.current[memberIndex] = el;
                  }}
                  className="group flex flex-col will-change-transform"
                >
                  {/* Portrait Frame */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-neutral-200">
                    <div
                      data-team-photo
                      className="relative h-full w-full will-change-transform"
                    >
                      <Image
                        src={member.image}
                        alt={member.imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover grayscale transition-all duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0"
                      />
                    </div>

                    {/* Subtle Editorial Index Badge */}
                    <span
                      className={`${Style.font_base} absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-black backdrop-blur-sm transition-colors duration-300 group-hover:bg-(--primary-color) group-hover:text-white`}
                    >
                      {member.indexLabel}
                    </span>
                  </div>

                  {/* Member Identity & Role */}
                  <div className="mt-5 border-t border-black/15 pt-4">
                    <div
                      data-team-meta
                      className="flex items-baseline justify-between gap-2"
                    >
                      <h3
                        className={`${Style.font_Inter} text-lg font-semibold tracking-tight text-black md:text-xl`}
                      >
                        {member.name}
                      </h3>
                    </div>
                    <p
                      data-team-meta
                      className={`${Style.font_Inter} mt-1 text-xs font-semibold tracking-wider text-(--primary-color) uppercase`}
                    >
                      {member.role}
                    </p>
                    <p
                      data-team-meta
                      className={`${Style.font_Inter} mt-2.5 text-sm leading-relaxed text-black/55`}
                    >
                      {member.intro}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
