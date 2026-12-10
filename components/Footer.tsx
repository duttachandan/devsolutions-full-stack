"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { BsArrowReturnRight, BsArrowUpRight } from "react-icons/bs";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import Style from "@/style/style.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Tunable animation variables for the Footer entrance:
 * - headlineDuration: Duration (seconds) of the masked upward headline reveal.
 * - headlineStagger: Delay between each masked line of the footer heading.
 * - linkStagger: Delay between navigation/social columns fading upward.
 */
const FOOTER_ANIMATION_CONFIG = {
  triggerStart: "top 85%",
  headlineDuration: 0.95,
  headlineStagger: 0.12,
  linkStagger: 0.08,
} as const;

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Team", href: "#team" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/about" },
  { label: "Contact Us", href: "/contact" },
] as const;

const SERVICE_LIST = [
  "UI/UX Design",
  "Development",
  "Brand Identity Design",
  "Ongoing Support",
] as const;

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          normalMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { reduceMotion } = context.conditions as {
            reduceMotion: boolean;
            normalMotion: boolean;
          };

          const maskedLines = footer.querySelectorAll<HTMLElement>("[data-footer-line]");
          const fadeItems = footer.querySelectorAll<HTMLElement>("[data-footer-fade]");
          const dividers = footer.querySelectorAll<HTMLElement>("[data-footer-divider]");
          const glow = footer.querySelector<HTMLElement>("[data-footer-glow]");

          if (reduceMotion) {
            gsap.set(maskedLines, { yPercent: 0, opacity: 1 });
            gsap.set(fadeItems, { y: 0, opacity: 1 });
            gsap.set(dividers, { scaleX: 1 });
            if (glow) gsap.set(glow, { opacity: 0.25, scale: 1 });
            return;
          }

          // Coordinated timeline triggered once as the footer enters the viewport.
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: footer,
              start: FOOTER_ANIMATION_CONFIG.triggerStart,
              toggleActions: "play none none reverse",
            },
          });

          if (glow) {
            tl.fromTo(
              glow,
              { opacity: 0, scale: 0.85 },
              { opacity: 0.28, scale: 1, duration: 1.2, ease: "power2.out" },
              0
            );
          }

          // 1. Masked typography upward reveal (each line slides up out of `overflow-hidden`).
          if (maskedLines.length) {
            tl.fromTo(
              maskedLines,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: FOOTER_ANIMATION_CONFIG.headlineDuration,
                stagger: FOOTER_ANIMATION_CONFIG.headlineStagger,
                ease: "power4.out",
              },
              0.05
            );
          }

          // 2. Crisp horizontal rules sweep open from left to right.
          if (dividers.length) {
            tl.fromTo(
              dividers,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.9,
                stagger: 0.12,
                ease: "power3.inOut",
              },
              0.2
            );
          }

          // 3. Staggered navigation, services, and bottom meta columns.
          if (fadeItems.length) {
            tl.fromTo(
              fadeItems,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                stagger: FOOTER_ANIMATION_CONFIG.linkStagger,
                ease: "power3.out",
              },
              0.28
            );
          }
        }
      );
    }, footerRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      ref={footerRef}
      className="relative z-20 overflow-hidden rounded-t-[28px] border-t border-white/10 bg-[#0c0c0c] pt-20 pb-10 text-white shadow-[0_-32px_90px_-16px_rgba(0,0,0,0.45)] md:rounded-t-[48px] md:pt-32 md:pb-12"
    >
      {/* Subtle ambient accent matching BraveWired primary red (radial gradient avoids GPU filter blur cost) */}
      <div
        data-footer-glow
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 right-[-10%] h-136 w-136 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(238, 54, 61, 0.34) 0%, rgba(238, 54, 61, 0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1848px] px-3.75">
        {/* Top Eyebrow + Contact CTA Banner */}
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-5xl">
            <div data-footer-fade className="mb-6 flex items-center gap-3">
              <span className="inline-block h-2.5 w-2.5 bg-(--primary-color)" />
              <span
                className={`${Style.font_Inter} text-xs font-medium tracking-[0.2em] text-white/60 uppercase`}
              >
                Start a Project — Build With Purpose
              </span>
            </div>

            <h2
              className={`${Style.font_Inter_h2} text-[38px] leading-[1.02] font-bold tracking-tight text-white sm:text-[6vw] xl:text-[104px]`}
            >
              <span className="block overflow-hidden pb-1">
                <span data-footer-line className="block">
                  Let&apos;s turn your vision
                </span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span data-footer-line className="block">
                  into{" "}
                  <span className="text-(--primary-color)">extraordinary</span>{" "}
                  work.
                </span>
              </span>
            </h2>
          </div>

          <div data-footer-fade className="flex flex-col items-start gap-4 lg:items-end">
            <p
              className={`${Style.font_Inter} max-w-sm text-sm leading-relaxed text-white/60 lg:text-right`}
            >
              BraveWired delivers cutting-edge IT solutions designed for smart,
              hassle-free growth and the future of your business.
            </p>
            <Link
              href="/contact"
              className={`${Style.text_space} ${Style.primary_btn} ${Style.navbar_btn} inline-flex items-center gap-3 px-6 py-4 text-sm uppercase`}
            >
              <span>
                <span>Contact</span>
              </span>
              <BsArrowReturnRight size={22} />
            </Link>
          </div>
        </div>

        {/* Animated Divider */}
        <div
          data-footer-divider
          className="my-14 h-px w-full origin-left bg-white/15 md:my-20"
        />

        {/* Editorial Multi-Column Grid */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div data-footer-fade className="lg:col-span-4">
            <Link
              href="/"
              aria-label="BraveWired home"
              className={`${Style.font_baseNue} text-2xl tracking-wider text-white uppercase transition-colors duration-300 hover:text-(--primary-color)`}
            >
              BraveWired
            </Link>
            <p
              className={`${Style.font_Inter} mt-4 max-w-xs text-sm leading-relaxed text-white/55`}
            >
              Digital product studio crafting high-craft web platforms, brand
              identities, and scalable full-stack engineering.
            </p>
          </div>

          {/* Navigation Column */}
          <div data-footer-fade className="lg:col-span-3">
            <h3
              className={`${Style.font_Inter} mb-5 text-xs font-semibold tracking-[0.18em] text-white/45 uppercase`}
            >
              Navigation
            </h3>
            <ul className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`${Style.font_Inter} group inline-flex items-center gap-2 text-base font-medium text-white/85 transition-colors duration-300 hover:text-(--primary-color)`}
                  >
                    <span>{item.label}</span>
                    <BsArrowUpRight
                      size={13}
                      className="opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div data-footer-fade className="lg:col-span-3">
            <h3
              className={`${Style.font_Inter} mb-5 text-xs font-semibold tracking-[0.18em] text-white/45 uppercase`}
            >
              Capabilities
            </h3>
            <ul className="flex flex-col gap-3">
              {SERVICE_LIST.map((service) => (
                <li
                  key={service}
                  className={`${Style.font_Inter} text-base text-white/75`}
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & Back-to-Top */}
          <div data-footer-fade className="flex flex-col justify-between gap-6 lg:col-span-2 lg:items-end">
            <div className="lg:text-right">
              <h3
                className={`${Style.font_Inter} mb-5 text-xs font-semibold tracking-[0.18em] text-white/45 uppercase`}
              >
                Connect
              </h3>
              <div className="flex gap-3 lg:justify-end">
                <a
                  href="#linkedin"
                  aria-label="LinkedIn"
                  className="social-links flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  <FaLinkedinIn size={18} />
                </a>
                <a
                  href="#instagram"
                  aria-label="Instagram"
                  className="social-links flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  <FaInstagram size={18} />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className={`${Style.font_Inter} inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-white/20 px-4 py-2 text-xs font-semibold tracking-wider text-white/80 uppercase transition-colors duration-300 hover:border-(--primary-color) hover:bg-(--primary-color) hover:text-white lg:self-end`}
            >
              <span>Back to Top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div
          data-footer-divider
          className="mt-14 mb-6 h-px w-full origin-left bg-white/10 md:mt-20"
        />

        <div
          data-footer-fade
          className={`${Style.font_Inter} flex flex-col justify-between gap-4 text-xs text-white/45 sm:flex-row sm:items-center`}
        >
          <p>©19-26 BraveWired Solutions. All rights reserved.</p>
          <p className="tracking-wider uppercase">Engineered for Growth</p>
        </div>
      </div>
    </footer>
  );
}
