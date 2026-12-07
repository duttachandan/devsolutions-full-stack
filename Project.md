# BraveWired Frontend — Implementation & GSAP Architecture Guide

This document explains everything implemented across the new portfolio sections and navigation enhancements, including the exact GSAP techniques, layout architecture, bug fixes, and tunable variables you can customize later.

---

## 1. Tech Stack & Project Constraints

- **Framework**: Next.js `16.3.4` (App Router, `next build --webpack`)
- **UI & Styling**: React `19.2.8`, TypeScript `5`, Tailwind CSS v4, CSS Modules (`style/style.module.css`), Global styles (`app/globals.css`)
- **Motion & Smooth Scroll**: `gsap` (`^3.15.0` with `ScrollTrigger`) and `lenis` (`^1.3.26` via `<ReactLenis root>` in `components/smooth-scroll.tsx`)
- **Design Tokens Reused**:
  - Primary Red: `--primary-color` (`#EE363D`)
  - Off-White Canvas: `#FBFBFB` (`--secondary-color`)
  - Dark Contrast Surface: `#0c0c0c`
  - Typography: `Inter` (`--font-inter`), `BaseNeu`, and `BaseNueLight` (`Style.font_Inter`, `Style.font_Inter_h2`, `Style.font_base`, `Style.font_baseNue`)

### Core GSAP Practices Used Across All Components
1. **Plugin Registration**: `gsap.registerPlugin(ScrollTrigger)` is called once at the top of each client component (`"use client"`).
2. **React Scoping & Cleanup**: Every component wraps its animations in `gsap.context(() => { ... }, containerRef)` and `gsap.matchMedia()`, returning `() => { mm.revert(); ctx.revert(); }` from `useEffect`. This guarantees zero duplicate ScrollTriggers on React Strict Mode re-renders or route navigation.
3. **Scoped DOM Queries**: Components use React `useRef` targets and `element.querySelector` / `querySelectorAll` scoped to individual cards rather than querying the entire `document`.
4. **GPU-Friendly Properties**: Animations strictly favor `transform` (`x`, `y`, `yPercent`, `scale`, `scaleX`), `opacity`, and SVG `strokeDashoffset` rather than layout-triggering CSS properties (`top`, `left`, `height`, `width`).
5. **Accessibility (`prefers-reduced-motion`)**: `gsap.matchMedia()` checks `(prefers-reduced-motion: reduce)` in every section and immediately reveals final states without motion when reduced motion is enabled.

---

## 2. Section One — Creative Projects Journey (`components/ProjectsJourney.tsx`)

Mounted inside the `#work` (`Selected Work`) section of `app/(frontend)/page.tsx`, replacing the temporary `<SelectedWork />` placeholder.

### A. Asymmetrical Five-Project Layout
Instead of a uniform grid, each of the 5 projects in `PROJECTS` sits in a full-width row with distinct desktop alignment (`layoutClass`) and generous vertical spacing (`gap-y-20 md:gap-y-32 lg:gap-y-44`):

| Project | Alignment | Desktop Width Classes |
| :--- | :--- | :--- |
| **01 — Kinetix Commerce OS** | Right side | `md:ml-auto md:w-[54%] lg:w-[45%]` |
| **02 — Pulse Mobile Banking** | Right side (staggered inward) | `md:ml-[34%] lg:ml-[42%] md:w-[50%] lg:w-[40%]` |
| **03 — Veloce Atelier** | Centered feature | `md:mx-auto md:w-[66%] lg:w-[54%]` |
| **04 — Monolith Studio** | Left side | `md:mr-auto md:w-[54%] lg:w-[45%]` |
| **05 — Lumina Audio Labs** | Right side | `md:ml-auto md:w-[58%] lg:w-[48%]` |

On mobile (`< 768px`), all five cards stack cleanly at full width (`w-full`) without horizontal overflow (`overflow-x-clip`).

### B. Dynamic Curved SVG Path (`buildOrganicCurvePath`)
Rather than hardcoding fixed pixel coordinates that break when fonts wrap or screens resize, `updateSvgGeometry()` dynamically measures the layout:
1. It reads `container.getBoundingClientRect()` and each project's **static outer wrapper** (`anchorRefs.current[index]`).
   - *Why `anchorRefs` instead of `cardRefs`?* Because `cardRefs` (`<article>`) animates `y: 48 -> 0` on entrance. Measuring the non-animated outer wrapper ensures anchor coordinates never shift during card entrance animations.
2. `buildOrganicCurvePath()` connects `startPoint` -> Project 01 -> 02 -> 03 -> 04 -> 05 -> `endPoint` using **cubic Bézier curves (`C cp1x cp1y, cp2x cp2y, x y`)**:
   - **Desktop (`>= 768px`)**: Uses `segmentOffsets` so each pair of cards is joined by sweeping S-curves and C-arcs through open white space (for example, bowing left into open space between right-aligned Projects 01 and 02).
   - **Mobile (`< 768px`)**: Switches to a simplified, compact vertical S-wave clamped within the viewport width.
3. A `ResizeObserver` and a `loaderComplete` window event listener recalculate the SVG `viewBox`, path `d`, and `ScrollTrigger.refresh()` whenever layout dimensions change or the preloader finishes.

### C. Scroll-Linked SVG Line Drawing (`strokeDasharray` + `strokeDashoffset` + `scrub`)
- `totalPathLength = path.getTotalLength()` measures the exact pixel length of the generated curve.
- `path.style.strokeDasharray = "${totalPathLength}"` creates one single dash equal to the full curve length, followed by an equally long gap.
- `path.style.strokeDashoffset` controls how much of that dash is hidden:
  - `offset === totalPathLength` -> **0% drawn** (completely hidden at section start).
  - `offset === 0` -> **100% drawn** (entire path visible).
- **One Single Scrubbed Animation**: Instead of creating separate line tweens per project, a single `gsap.to(drawState, { progress: 1, ease: "none", scrollTrigger: { trigger: container, start: "top 65%", end: "bottom 75%", scrub: 0.7 } })` drives `applyDashProgress()`. This guarantees:
  - The line never restarts per card.
  - Already-drawn segments remain visible.
  - Scrolling upward smoothly reverses the drawing.
  - Resizing mid-scroll preserves the current `drawState.progress` percentage without jumping.

### D. Card Layering (`z-index`) & Card Entrances
- The `<svg>` sits in the background layer (`absolute inset-0 z-0 pointer-events-none`).
- Every project `<article>` sits in the foreground (`relative z-10 bg-[#FBFBFB]/95 backdrop-blur-md`) with an opaque dark image frame, so the red SVG path visually **disappears behind each card** and re-emerges cleanly on the other side.
- Each card has a lightweight `gsap.timeline` (`start: "top 82%"`, `toggleActions: "play none none reverse"`) that fades/lifts the card (`y: 48 -> 0`), scales the image (`1.08 -> 1`), and staggers metadata (`[data-project-text]`).

### E. Customizable Variables (`ANIMATION_CONFIG` in `components/ProjectsJourney.tsx`)
- `lineScrub`: Smooth catch-up lag (`0.7` seconds).
- `lineStart` / `lineEnd`: ScrollTrigger start/end thresholds (`"top 65%"` / `"bottom 75%"`).
- `lineStrokeColor`: Path stroke color (`"#EE363D"`).
- `lineStrokeWidthDesktop` / `lineStrokeWidthMobile`: Stroke thickness (`3` / `2.5`).
- `cardRevealDuration`, `cardRevealDistance`, `imageStartScale`, `textStagger`.

---

## 3. Section Two — Creative People / Team (`components/TeamSection.tsx`)

Inspired by the editorial upward-moving "Créatifs" presentation while matching BraveWired's typography and palette. Uses studio portraits with placeholder role titles.

### A. 4-Column Staggered Editorial Architecture (Fixing the 4th-Card Double/Overlap Issue)
Originally, when 8 cards were placed in a flat 4-column grid with individual `lg:mt-*` margins and individual `parallaxY` values triggered from the top of the grid:
- Cards `05`–`08` duplicated `03` and `04` (including `Brand Specialist` / `WomanBgImg`).
- Row 2 cards (`05`–`08`) triggered early from the top of `grid`, and Card `04` (`lg:mt-28`, `parallaxY: -94`) had the largest vertical shift while Row 2 moved underneath it.

**How it is structured now**:
1. **Unique Placeholder Members (`TEAM_MEMBERS`)**: All 8 members (`01`–`08`) have distinct placeholder titles, roles, descriptions, and rotated portraits so no two cards in the same column look identical.
2. **Column Grouping (`COLUMNS` + `COLUMN_CONFIGS`)**: Cards are grouped into 4 vertical flex columns (`flex flex-col gap-y-12`) with staggered desktop starting offsets (`lg:mt-0`, `lg:mt-16`, `lg:mt-6`, `lg:mt-24`).
3. **Separated Transform Layers (Zero Tween Conflicts)**:
   - **Outer column wrappers (`parallaxRefs`)**: Receive column-level `scrub` parallax (`y: 20 -> config.parallaxY`, ranging from `-22` to `-74` on `lg+`). Because cards in the same column share one parallax wrapper, they never collide across rows.
   - **Inner cards (`cardRefs`)**: Each `<article>` triggers its own upward entrance (`trigger: card`, `start: "top 88%"`, `y: 80 -> 0`) with a subtle column stagger (`colIndex * 0.09s`), photo scale (`[data-team-photo]` `1.12 -> 1`), and delayed metadata (`[data-team-meta]`).

### B. Customizable Variables (`TEAM_ANIMATION_CONFIG` & `COLUMN_CONFIGS` in `components/TeamSection.tsx`)
- `entranceDistanceY`, `entranceDuration`, `columnStagger`, `imageStartScale`, `textDelay`, `parallaxScrub`.
- `COLUMN_CONFIGS`: Adjust `staggerOffsetClass` and `parallaxY` per column.

---

## 4. Section Three — Stacked Editorial Footer (`components/Footer.tsx` + `components/TeamSection.tsx`)

Inspired by editorial agency footers, built with BraveWired's `#0c0c0c` dark surface, `#EE363D` red accent, `/contact` CTA (`.primary_btn` / `.navbar_btn`), navigation links, capabilities list, social buttons, and `©19-26 BraveWired Solutions` bar.

### A. How the "Stacked on Top of Previous Section" Effect Works
Because `app/globals.css` uses `overflow-x: hidden` on `html, body` (which disables CSS `position: sticky`), the stacking curtain transition is powered by **GSAP ScrollTrigger pinning**:
1. In `TeamSection.tsx`, `sectionRef` sits at `relative z-10`.
2. In `Footer.tsx`, `<footer>` sits at `relative z-20` with rounded top corners (`rounded-t-[28px] md:rounded-t-[48px]`) and an upward shadow (`shadow-[0_-32px_90px_-16px_rgba(0,0,0,0.45)]`).
3. When the bottom of `TeamSection` reaches the bottom of the viewport (`start: () => section.offsetHeight >= window.innerHeight ? "bottom bottom" : "top top"`), GSAP sets:
   - `pin: true` and `pinSpacing: false` for a scroll distance of `Math.min(footerHeight, window.innerHeight)`.
   - A scrubbed tween on `innerRef` (`scale: 1 -> 0.95`, `opacity: 1 -> 0.45`).
4. As the user continues scrolling, `TeamSection` stays anchored and subtly recedes while `Footer` (`z-20`) glides upward directly **on top** of it like a giant card stacking onto a deck.

### B. Footer Reveal Timeline & Lenis Smooth Scroll
- A single `gsap.timeline` (`start: "top 85%"`, `toggleActions: "play none none reverse"`) sequences:
  1. Ambient glow fade/scale (`[data-footer-glow]`).
  2. Masked upward headline reveal (`[data-footer-line]` sliding `yPercent: 105 -> 0` inside `overflow-hidden` line wrappers).
  3. Left-to-right horizontal divider wipes (`[data-footer-divider]` `scaleX: 0 -> 1`, `origin-left`).
  4. Staggered navigation, capabilities, and copyright columns (`[data-footer-fade]`).
- **Back to Top**: Uses `useLenis()` (`lenis.scrollTo(0, { duration: 1.4 })`) with a `window.scrollTo` fallback.

### C. Customizable Variables (`FOOTER_ANIMATION_CONFIG` in `components/Footer.tsx`)
- `triggerStart`, `headlineDuration`, `headlineStagger`, `linkStagger`.

---

## 5. Smart Fixed Navbar (`components/Navbar.tsx`)

Updated the top navigation bar to hide when scrolling down and reappear immediately whenever the user scrolls upward—even slightly.

### How It Works
- **Fixed Positioning & Backdrop**: `<header>` uses `fixed top-0 left-0 right-0 z-99` with `transition-all duration-300 ease-out`.
  - When `scrollY <= 60`: Transparent background (`bg-transparent`), preserving the original hero appearance.
  - When `scrollY > 60`: Applies `bg-black/75 backdrop-blur-md border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.18)]` so the white SVG logo and `"Services"` text stay legible over light page sections.
- **Immediate Upward Reveal (`scroll` + `wheel`)**:
  - `scroll` listener: Computes `delta = currentY - lastScrollY.current`. Any upward scroll (`delta < -1`) or returning near the top (`currentY <= 20`) sets `isHidden(false)`. Scrolling down past `100px` (`delta > 2 && currentY > 100`) sets `isHidden(true)` (`-translate-y-full pointer-events-none`).
  - `wheel` listener: Checks `event.deltaY < 0` to reveal the navbar immediately on an upward wheel pull, even before smooth-scroll (`Lenis`) inertia reverses `window.scrollY`.
- **Sidebar Compatibility**: `<Sidebar />` was moved outside `<header>` into a React fragment (`<> <header /> <Sidebar /> </>`). Because CSS `transform` on an ancestor traps `position: fixed` children, keeping `<Sidebar />` as a sibling guarantees the full-screen menu overlay always covers `100vw × 100vh`.
- **React 19 Effect Safety**: Initial scroll state synchronization inside `useEffect` is scheduled via `requestAnimationFrame(handleScroll)` to avoid synchronous `setState` inside an effect body (`react-hooks/set-state-in-effect`).

---

## 6. Files Modified / Created

| File | Role |
| :--- | :--- |
| `components/ProjectsJourney.tsx` | Five-project asymmetrical layout + continuous scroll-scrubbed SVG curve |
| `components/TeamSection.tsx` | 4-column staggered team grid + column parallax + Footer pin-stack transition |
| `components/Footer.tsx` | Stacked dark agency footer with masked typography, dividers, and Lenis Back-to-Top |
| `components/Navbar.tsx` | Fixed smart navbar that hides on scroll down and reveals immediately on scroll up |
| `app/(frontend)/page.tsx` | Mounted `<ProjectsJourney />` (inside `#work`), `<TeamSection />`, and `<Footer />` |
| `Project.md` | This implementation & GSAP architecture documentation |

---

## 7. Verification Status

- **TypeScript (`npx tsc --noEmit`)**: Passed with `0` errors.
- **ESLint (`npx eslint components/ProjectsJourney.tsx components/TeamSection.tsx components/Footer.tsx components/Navbar.tsx`)**: Passed with `0` errors (`2` pre-existing unused-import warnings for `Image` and `Logo` in `components/Navbar.tsx`).
- **Production Build (`npx next build --webpack`)**: Compiled and generated all routes (`/` static, `/api/users` dynamic) with exit code `0`.
- **Dev Server HTTP Check (`http://127.0.0.1:3000/`)**: Returned `HTTP 200` with `ProjectsJourney`, `TeamSection`, and `Footer` rendered in HTML.
