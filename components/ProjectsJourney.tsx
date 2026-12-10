"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BsArrowUpRight } from "react-icons/bs";
import Style from "@/style/style.module.css";

import HandTabImg from "@/assets/Image/hand_tab.jpg";
import MobileScreenImg from "@/assets/Image/mobileScreen.avif";
import JacketTagImg from "@/assets/Image/jacket_tag.jpg";
import BannerTwoImg from "@/assets/Image/banner2.jpg";
import BoldLightImg from "@/assets/Image/optimized/bold-light-leak-transition.webp";

// Register ScrollTrigger once on the client before creating scroll animations.
gsap.registerPlugin(ScrollTrigger);

/**
 * Tunable animation variables for learning & quick customization:
 * - lineScrub: How smoothly the SVG line catches up to scroll (0 = instant, 0.6–1.2 = silky lag).
 * - lineStrokeColor / lineStrokeWidth: Visual styling of the connecting journey path.
 * - cardRevealDuration / cardRevealDistance: Speed and vertical travel of card entrances.
 * - textStagger: Delay between each text element inside a card (number, title, description, CTA).
 */
const ANIMATION_CONFIG = {
  lineScrub: 0.15,
  lineStart: "top 65%",
  lineEnd: "bottom 75%",
  lineStrokeColor: "#EE363D",
  lineStrokeWidthDesktop: 3,
  lineStrokeWidthMobile: 2.5,
  cardRevealDuration: 0.9,
  cardRevealDistance: 48,
  imageStartScale: 1.08,
  textStagger: 0.08,
} as const;

interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  image: StaticImageData;
  imageAlt: string;
  // Asymmetrical layout classes for desktop; mobile stacks cleanly full-width.
  layoutClass: string;
  aspectClass: string;
  // Subtle horizontal bias so the curved SVG enters/exits naturally behind each card.
  pathBiasX: number;
}

const PROJECTS: ProjectItem[] = [
  {
    id: "01",
    number: "01",
    title: "Kinetix Commerce OS",
    category: "FinTech & Web Platform",
    description:
      "A high-velocity SaaS storefront and merchant analytics suite engineered for sub-second checkout flows.",
    image: HandTabImg,
    imageAlt: "Tablet interface showcasing Kinetix Commerce OS",
    layoutClass: "md:ml-auto md:w-[54%] lg:w-[45%]",
    aspectClass: "aspect-[16/10]",
    pathBiasX: 0,
  },
  {
    id: "02",
    number: "02",
    title: "Pulse Mobile Banking",
    category: "Product & UI/UX Design",
    description:
      "Frictionless mobile-first banking experience with gesture-driven transfers and real-time spend insights.",
    image: MobileScreenImg,
    imageAlt: "Smartphone display featuring Pulse Mobile Banking UI",
    layoutClass: "md:ml-[34%] lg:ml-[42%] md:w-[50%] lg:w-[40%]",
    aspectClass: "aspect-[4/3]",
    pathBiasX: -24,
  },
  {
    id: "03",
    number: "03",
    title: "Veloce Atelier",
    category: "Brand Identity & Editorial",
    description:
      "A tactile digital flagship and custom typography system translating streetwear craft into motion.",
    image: JacketTagImg,
    imageAlt: "Editorial apparel photography for Veloce Atelier",
    layoutClass: "md:mx-auto md:w-[66%] lg:w-[54%]",
    aspectClass: "aspect-[16/9]",
    pathBiasX: 0,
  },
  {
    id: "04",
    number: "04",
    title: "Monolith Studio",
    category: "Interactive Architecture",
    description:
      "Spatial portfolio experience pairing brutalist grid discipline with fluid scroll choreography.",
    image: BannerTwoImg,
    imageAlt: "Architectural monochrome composition for Monolith Studio",
    layoutClass: "md:mr-auto md:w-[54%] lg:w-[45%]",
    aspectClass: "aspect-[16/10]",
    pathBiasX: 16,
  },
  {
    id: "05",
    number: "05",
    title: "Lumina Audio Labs",
    category: "3D & Creative Engineering",
    description:
      "An atmospheric product launch platform built around reactive lighting, WebGL shaders, and spatial sound.",
    image: BoldLightImg,
    imageAlt: "Vibrant light-leak visual direction for Lumina Audio Labs",
    layoutClass: "md:ml-auto md:w-[58%] lg:w-[48%]",
    aspectClass: "aspect-[16/10]",
    pathBiasX: -12,
  },
];

interface Point {
  x: number;
  y: number;
}

/**
 * Generates an organic SVG path (`M` + cubic Bézier `C` segments) passing through
 * each project card's anchor point. Using cubic Béziers ensures smooth S-curves
 * without sharp corners or straight-line jumps.
 */
function buildOrganicCurvePath(
  points: Point[],
  width: number,
  height: number,
  isDesktop: boolean
): string {
  if (points.length === 0 || width <= 0 || height <= 0) return "";

  const startPoint: Point = isDesktop
    ? { x: width * 0.32, y: 0 }
    : { x: width * 0.5, y: 0 };

  const endPoint: Point = isDesktop
    ? { x: width * 0.52, y: height }
    : { x: width * 0.5, y: height };

  const allPoints = [startPoint, ...points, endPoint];
  let d = `M ${allPoints[0].x.toFixed(1)} ${allPoints[0].y.toFixed(1)}`;

  for (let i = 0; i < allPoints.length - 1; i++) {
    const p0 = allPoints[i];
    const p1 = allPoints[i + 1];
    const dy = p1.y - p0.y;

    if (isDesktop) {
      // Segment-specific control point offsets so each pair of cards is connected
      // by a sweeping curve that travels visibly through open negative space.
      const segmentOffsets: Array<[number, number]> = [
        [-0.1, -0.12], // Start -> Project 01 (right)
        [-0.18, -0.2], // Project 01 (right) -> Project 02 (staggered right): bow left into open space
        [0.16, 0.14],  // Project 02 -> Project 03 (center): bow right for smooth S-flow
        [-0.12, 0.12], // Project 03 -> Project 04 (left): sweep left
        [-0.06, -0.18], // Project 04 (left) -> Project 05 (right): wide diagonal arc
        [-0.08, 0.08], // Project 05 -> Bottom exit
      ];
      const [c1Factor, c2Factor] = segmentOffsets[i] ?? [0, 0];
      const cp1x = Math.max(24, Math.min(width - 24, p0.x + width * c1Factor));
      const cp1y = p0.y + dy * 0.48;
      const cp2x = Math.max(24, Math.min(width - 24, p1.x + width * c2Factor));
      const cp2y = p1.y - dy * 0.48;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    } else {
      // Simplified mobile S-wave that stays neatly inside the viewport width.
      const waveOffset = (i % 2 === 0 ? -1 : 1) * Math.min(width * 0.22, 72);
      const cp1x = Math.max(16, Math.min(width - 16, p0.x + waveOffset));
      const cp1y = p0.y + dy * 0.45;
      const cp2x = Math.max(16, Math.min(width - 16, p1.x - waveOffset));
      const cp2y = p1.y - dy * 0.45;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
  }

  return d;
}

export default function ProjectsJourney() {
  const journeyRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  // Measure static slot wrappers (never transformed) for rock-solid SVG anchor coordinates.
  const anchorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const container = journeyRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!container || !svg || !path) return;

    // Track current scroll progress (0 -> 1) and measured path length in plain refs
    // so resizing the window preserves the exact drawn percentage without jumps.
    const drawState = { progress: 0 };
    let totalPathLength = 0;

    const applyDashProgress = () => {
      if (!totalPathLength) return;
      // strokeDashoffset === totalPathLength -> 0% drawn (completely hidden)
      // strokeDashoffset === 0              -> 100% drawn (full path visible)
      const offset = totalPathLength * (1 - drawState.progress);
      path.style.strokeDashoffset = `${offset}`;
    };

    const updateSvgGeometry = (isDesktop: boolean, reduceMotion: boolean) => {
      const containerRect = container.getBoundingClientRect();
      const width = containerRect.width;
      const height = containerRect.height;

      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      // Measure each project card's resting slot center relative to the journey container.
      const anchors: Point[] = PROJECTS.map((project, index) => {
        const anchorEl = anchorRefs.current[index];
        if (!anchorEl) {
          return { x: width * 0.5, y: ((index + 1) / (PROJECTS.length + 1)) * height };
        }
        const rect = anchorEl.getBoundingClientRect();
        return {
          x: rect.left - containerRect.left + rect.width * 0.5 + (isDesktop ? project.pathBiasX : 0),
          y: rect.top - containerRect.top + rect.height * 0.5,
        };
      });

      const pathData = buildOrganicCurvePath(anchors, width, height, isDesktop);
      path.setAttribute("d", pathData);

      // getTotalLength() returns the exact pixel length of the SVG curve.
      totalPathLength = path.getTotalLength();
      // Setting strokeDasharray to totalPathLength creates one solid dash equal
      // to the whole curve, followed by an equally long invisible gap.
      path.style.strokeDasharray = `${totalPathLength}`;

      if (reduceMotion) {
        drawState.progress = 1;
      }
      applyDashProgress();
    };

    // gsap.matchMedia() lets us write responsive desktop vs. mobile animations
    // and automatically respects the user's `prefers-reduced-motion` OS setting.
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            reduceMotion: boolean;
          };

          updateSvgGeometry(isDesktop, reduceMotion);

          // 1. CONTINUOUS SCROLL-LINKED SVG LINE DRAWING
          // Using ONE ScrollTrigger across the entire container guarantees the line
          // never restarts per card, remembers already-drawn segments, and reverses smoothly.
          if (!reduceMotion) {
            gsap.to(drawState, {
              progress: 1,
              ease: "none", // Linear mapping so line endpoint tracks scroll 1:1
              scrollTrigger: {
                trigger: container,
                start: ANIMATION_CONFIG.lineStart,
                end: ANIMATION_CONFIG.lineEnd,
                scrub: ANIMATION_CONFIG.lineScrub,
                invalidateOnRefresh: true,
                onRefresh: () => updateSvgGeometry(isDesktop, reduceMotion),
              },
              onUpdate: applyDashProgress,
            });
          }

          // 2. INDIVIDUAL PROJECT CARD ENTRANCES
          // Kept lightweight (transform + opacity only) so the connecting SVG line
          // remains the visual hero of the section.
          cardRefs.current.forEach((card) => {
            if (!card) return;

            const imageEl = card.querySelector<HTMLElement>("[data-project-image]");
            const textEls = card.querySelectorAll<HTMLElement>("[data-project-text]");

            if (reduceMotion) {
              gsap.set(card, { opacity: 1, y: 0 });
              if (imageEl) gsap.set(imageEl, { scale: 1 });
              if (textEls.length) gsap.set(textEls, { opacity: 1, y: 0 });
              return;
            }

            const cardTl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: "top 82%",
                toggleActions: "play none none reverse",
              },
            });

            cardTl.fromTo(
              card,
              { opacity: 0, y: ANIMATION_CONFIG.cardRevealDistance },
              {
                opacity: 1,
                y: 0,
                duration: ANIMATION_CONFIG.cardRevealDuration,
                ease: "power3.out",
              }
            );

            if (imageEl) {
              cardTl.fromTo(
                imageEl,
                { scale: ANIMATION_CONFIG.imageStartScale },
                {
                  scale: 1,
                  duration: ANIMATION_CONFIG.cardRevealDuration + 0.25,
                  ease: "power2.out",
                },
                "<" // Start at the exact same time as the card fade-up
              );
            }

            if (textEls.length) {
              cardTl.fromTo(
                textEls,
                { opacity: 0, y: 20 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.65,
                  stagger: ANIMATION_CONFIG.textStagger,
                  ease: "power3.out",
                },
                "-=0.55" // Overlap slightly before the card finishes settling
              );
            }
          });

          // Recalculate curve geometry only when container size meaningfully changes
          // (debounced to avoid mid-scroll ScrollTrigger.refresh stalls).
          let lastWidth = container.clientWidth;
          let lastHeight = container.clientHeight;
          let resizeTimer: ReturnType<typeof setTimeout> | null = null;

          const resizeObserver = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const { width, height } = entry.contentRect;
            if (Math.abs(width - lastWidth) < 2 && Math.abs(height - lastHeight) < 2) {
              return;
            }
            lastWidth = width;
            lastHeight = height;

            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
              updateSvgGeometry(isDesktop, reduceMotion);
              ScrollTrigger.refresh();
            }, 150);
          });
          resizeObserver.observe(container);

          // Re-measure after the preloader finishes so ScrollTrigger coordinates stay exact.
          const handleLoaderComplete = () => {
            requestAnimationFrame(() => {
              updateSvgGeometry(isDesktop, reduceMotion);
              ScrollTrigger.refresh();
            });
          };
          window.addEventListener("loaderComplete", handleLoaderComplete);

          return () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeObserver.disconnect();
            window.removeEventListener("loaderComplete", handleLoaderComplete);
          };
        }
      );
    }, journeyRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={journeyRef}
      className="relative isolate mx-auto max-w-[1848px] px-3.75 pt-8 pb-20 md:pt-16 md:pb-32 overflow-x-clip"
    >
      {/* BACKGROUND LAYER (z-0): Continuously drawn curved SVG journey path.
          Always stays behind every project card (z-10). */}
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
        fill="none"
      >
        <path
          ref={pathRef}
          stroke={ANIMATION_CONFIG.lineStrokeColor}
          strokeWidth={ANIMATION_CONFIG.lineStrokeWidthDesktop}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="max-md:stroke-[2.5px]"
        />
      </svg>

      {/* FOREGROUND LAYER (z-10): Asymmetrical five-project journey */}
      <div className="relative z-10 flex flex-col gap-y-20 md:gap-y-32 lg:gap-y-44">
        {PROJECTS.map((project, index) => (
          <div
            key={project.id}
            ref={(el) => {
              anchorRefs.current[index] = el;
            }}
            className={`w-full ${project.layoutClass}`}
          >
            {/* Solid opaque card surface hides the z-0 SVG line cleanly behind
                each project without expensive GPU backdrop-blur passes on scroll. */}
            <article
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="group relative z-10 overflow-hidden rounded-2xl border border-black/10 bg-[#FBFBFB] p-4 shadow-[0_18px_45px_-26px_rgba(0,0,0,0.12)] transition-colors duration-300 hover:border-(--primary-color)/40 md:p-6"
            >
              {/* Image Container */}
              <div
                className={`relative w-full overflow-hidden rounded-xl bg-neutral-900 ${project.aspectClass}`}
              >
                <div data-project-image className="relative h-full w-full">
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 55vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-30"
                />
              </div>

              {/* Project Metadata & Copy */}
              <div className="mt-5 flex flex-col gap-4 md:mt-6">
                <div
                  data-project-text
                  className="flex items-center justify-between gap-3 border-b border-black/10 pb-3"
                >
                  <span
                    className={`${Style.font_Inter} text-xs font-medium tracking-widest text-black/55 uppercase`}
                  >
                    {project.category}
                  </span>
                  <span
                    className={`${Style.font_base} text-sm font-bold tracking-wider text-(--primary-color)`}
                  >
                    {project.number}
                  </span>
                </div>

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div className="max-w-md">
                    <h3
                      data-project-text
                      className={`${Style.font_Inter} text-2xl font-semibold tracking-tight text-black md:text-3xl`}
                    >
                      {project.title}
                    </h3>
                    <p
                      data-project-text
                      className={`${Style.font_Inter} mt-2 text-sm leading-relaxed text-black/60`}
                    >
                      {project.description}
                    </p>
                  </div>

                  <Link
                    data-project-text
                    href="/contact"
                    aria-label={`View ${project.title} project`}
                    className={`${Style.font_Inter} inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold tracking-wider text-black uppercase transition-all duration-300 hover:border-(--primary-color) hover:bg-(--primary-color) hover:text-white sm:self-end`}
                  >
                    <span>View Project</span>
                    <BsArrowUpRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  );
}
