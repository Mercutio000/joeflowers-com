# Joe Flowers Website Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Steps use checkboxes for tracking.

**Goal:** Rebuild Joe's site in the approved Option C direction, with directing and teaching leading and each original public destination accounted for.

**Architecture:** Build a static site with a shared layout. Render public content and the initial hero in HTML, and use component scripts for portrait rotation, the production carousel, and the gallery. Home and Directing use the same production records.

**Tech stack:** Astro static output, TypeScript, CSS, native HTML dialog, and Playwright for interaction checks.

**Spec:** [Approved redesign spec](../specs/2026-11-29-joe-flowers-redesign-design.md).

## Global constraints

- Keep the original public copy and media accounted for. Preserve existing URLs except for the Coaching page, with `/coaching` reaching `/teaching#coaching`.
- Give desktop and phone equal priority. Use Option C's dark palette, warm stone actions, muted red `#c0625a`, Bricolage Grotesque headings, and Figtree text.
- The hero contains Joe Flowers, Director, Educator, Actor, and portraits only. The original first headshot loads first. Controls sit immediately below.
- The home sequence is hero, short About and credentials, then the wide manual carousel. Keep “Just your average Joe next door” in About.
- Production entries and galleries contain the title and photos, with descriptive alt text and required credits. Keep school photo marks intact and confirm clearance before publishing.
- Publish only selected public content from the archive. The private CV, contact details associated with the CV, and references stay out of the build. Hosting, DNS, and launch are separate decisions.

## File map

| Path | Responsibility |
| --- | --- |
| `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore` | Reproducible local development and static build |
| `src/layouts/SiteLayout.astro`, `src/styles/site.css`, `src/content/navigation.ts` | Shared navigation, footer, typography, and theme |
| `src/content/legacy.ts`, `src/content/productions.ts`, `public/media/`, `public/fonts/` | Reviewed copy and selection of local assets used on the site |
| `docs/migration-inventory.md` | Original route, copy block, and asset to replacement mapping, plus clearance and credit status |
| `src/pages/index.astro`, `src/pages/teaching.astro`, `src/pages/coaching.astro`, `src/pages/directing.astro` | Homepage, Teaching, legacy Coaching entry, and Directing portfolio |
| `src/pages/headshots.astro`, `src/pages/on-set.astro`, `src/pages/commercialreel.astro`, `src/pages/theatricalreel.astro`, `src/pages/resume.astro`, `src/pages/bio-contact.astro` | Original standalone public pages |
| `src/components/PortraitHero.astro`, `src/components/ProductionShowcase.astro`, `src/components/ProductionDialog.astro`, `src/components/Reel.astro` | Interactive components with initial HTML and isolated scripts |
| `playwright.config.ts`, `tests/routes.spec.ts`, `tests/hero.spec.ts`, `tests/productions.spec.ts` | Browser checks that run against the built site |

## Review focus

- Old bookmarks, including `/coaching`, resolve with JS disabled. Task 2 checks the destination and anchor.
- Leaving the hero or hiding the page does not clear a visitor's explicit pause. Task 3 tests pause persistence on return.
- Reduced motion is honored on the first visit. Task 3 checks that the first portrait stays put until a manual advance.
- The production carousel keeps the selected show and its focus when a gallery closes. Task 4 exercises keyboard dismissal after moving to the second production.
- School-photo entries remain clean when a set has duplicates or a single image. Tasks 4 and 5 verify gallery data and controls.

## Task 1. Build the shared site shell

**Files:** Root Astro files, `src/layouts/SiteLayout.astro`, `src/styles/site.css`, `src/content/navigation.ts`, `src/pages/index.astro`, `playwright.config.ts`, and `tests/routes.spec.ts`.

**Interface:** `SiteLayout` accepts `title: string` and a default slot. `navigation` exports `readonly { label: string; href: string }[]`, with Directing and Teaching first.

- [ ] Initialize Astro in this checkout with static output. Keep all existing docs and assets. Add `npm run build`, `npm run preview`, and `npm run test:e2e`. Configure Playwright to serve the built output locally.
- [ ] Add `shows the primary navigation at desktop and phone widths`. Assert that Directing and Teaching come first, Bio/Contact is reachable, and the phone menu exposes the same destinations through keyboard input.
- [ ] Run `npm run build` followed by `npm run test:e2e -- tests/routes.spec.ts -g "primary navigation"`. Expect the navigation assertion to fail before adding the shell.
- [ ] Implement the responsive header and footer, local fonts, color tokens, and focus styles. Render the homepage through `SiteLayout` with a page-specific title.
- [ ] Rerun the build and targeted test. Expect a successful static build and a passing navigation check. Commit the shell.

## Task 2. Migrate the public pages and Coaching URL

**Files:** `docs/migration-inventory.md`, `src/content/legacy.ts`, `src/components/Reel.astro`, `public/media/`, the original standalone page files, `src/pages/teaching.astro`, `src/pages/coaching.astro`, `src/pages/directing.astro`, and `tests/routes.spec.ts`.

**Interfaces:** Export `coaching`, `bio`, and `reels` from `legacy.ts`. Each reel record supplies `{ title: string; videoId: string; sourceUrl: string }` to `Reel.astro`.

- [ ] Inventory all nine archived routes. For each public image, reel, résumé file, and copy block, record where it will appear and any unresolved source asset. Include the remaining original homepage photos in the appropriate portfolios.
- [ ] Add route checks for the retained paths, the two source reel links, the local acting résumé returning a PDF, and the public email link. Add a JS-disabled check that follows the old Coaching entry to the original audition copy under `#coaching`.
- [ ] Run `npm run build` and `npm run test:e2e -- tests/routes.spec.ts`. Expect missing page or content assertions before migration.
- [ ] Migrate each standalone page with its original text and media. Verify which YouTube source belongs to each reel from the corresponding saved HTML. Load the player on request and show its direct link without JavaScript.
- [ ] Build Teaching with CV-backed school and college teaching followed by the original coaching copy, rates contact, and acceptance list. Implement a static legacy entry for `/coaching` that navigates to `/teaching#coaching` and includes a visible fallback link.
- [ ] Preserve the original directing material on Directing for the new galleries to augment. Preserve the full Bio/Contact copy, public agency details, and original role wording.
- [ ] Rebuild and rerun `tests/routes.spec.ts`. Expect all route and migration checks to pass. Compare the public files against the inventory and commit the migration.

## Task 3. Implement the homepage portrait and About section

**Files:** `src/pages/index.astro`, `src/components/PortraitHero.astro`, `public/media/portraits/`, and `tests/hero.spec.ts`.

**Interface:** `PortraitHero` accepts `portraits: readonly { src: string; alt: string }[]`. The first source is the original `1685559002082_Joe_Flowers_Commerical2reszie.jpg`.

- [ ] Add tests that verify the original portrait is visible on arrival, no hero buttons or links are present, and the title bounding box stays fixed across the first change. Use Playwright's clock to assert the first automatic transition starts after eight seconds. Add assertions for explicit pause after scroll-away and return and for reduced-motion manual switching.
- [ ] Build and run `npm run test:e2e -- tests/hero.spec.ts`. Expect the new behavior checks to fail.
- [ ] Implement the hero with an eight-second hold and roughly 700 ms crossfade. The original photo has priority and the second portrait decodes before its first fade. Place pause/play and manual controls below the hero. Pause automatic rotation when controls hold focus, the hero leaves view, or the tab is hidden. Keep explicit pause separate from these temporary conditions.
- [ ] Add the short About section with the original tagline, a directing and teaching introduction, and CV-backed credentials. Check the portrait crop in the desktop split and the phone stack.
- [ ] Rebuild and run `tests/hero.spec.ts`. Expect timing, positioning, and pause checks to pass. Commit the homepage introduction.

## Task 4. Add the production carousel, galleries, and Teaching photos

**Files:** `src/content/productions.ts`, `src/components/ProductionShowcase.astro`, `src/components/ProductionDialog.astro`, `src/pages/index.astro`, `src/pages/directing.astro`, `src/pages/teaching.astro`, `public/media/productions/`, `docs/migration-inventory.md`, and `tests/productions.spec.ts`.

**Interfaces:** `ProductionPhoto = { src: string; alt: string; credit?: string }`. `Production = { id: string; title: string; lead: ProductionPhoto; photos: readonly ProductionPhoto[] }`. Export `productions` from `productions.ts`. `ProductionShowcase` accepts `productions: readonly Production[]` and `layout: "carousel" | "grid"`. `ProductionDialog` accepts the same production records.

- [ ] In the local draft, assert that Chicago, Hadestown, and the proposed Come From Away slide appear in sequence. Verify that Hadestown's additional photos are requested only after opening, the gallery shows its title and unique photos, and next/previous, Escape, and focus restoration work. Exercise swipe on the production carousel and make sure one-photo galleries have no redundant navigation.
- [ ] Run `npm run build` and `npm run test:e2e -- tests/productions.spec.ts`. Expect the showcase and gallery checks to fail before implementation.
- [ ] Map the source photos to shows, record their clearance and credits, and remove duplicate images. Use the local draft to review outstanding school images. Before producing a publishable build, remove any uncleared photos from the public assets and records, or replace them with cleared images.
- [ ] Implement the manual, one-at-a-time carousel using native horizontal scroll snapping with button controls. Use the same production records in the Directing grid. Keep card dimensions and sequence stable.
- [ ] Implement the in-place native dialog. Defer gallery image requests until open, use a short fade between photos, and skip the fade with reduced motion. Keep keyboard focus in the open modal and restore it without changing the prior carousel scroll position. Preserve a basic photo link for visitors without JavaScript.
- [ ] Add a small Teaching image selection tied to the existing teaching material. Consider Peter and the Starcatcher and another CV-backed project, using the same source and credit review.
- [ ] Rebuild and run `tests/productions.spec.ts`. Expect carousel, gallery, and restoration checks to pass. Commit the showcase and Teaching photos.

## Task 5. Verify the local release candidate

**Files:** `docs/migration-inventory.md`, existing tests and any affected site files.

- [ ] Run `npm run build` and `npm run test:e2e`. Expect a successful build and a passing suite. Review any failures in their owning component and rerun.
- [ ] Check the built homepage at approximately 390 × 844 and 1440 × 900. Inspect legibility, portrait crop, control placement, visible focus, multiple carousel entries, and reduced-motion behavior.
- [ ] Compare each deployed-path candidate in the local build with its archived page and inventory entry. Open the PDF, trigger both reels, follow the Coaching entry, and check public contact links.
- [ ] Inspect the build output for private source files, duplicate gallery images, missing alt text, broken local assets, and unresolved publication clearance. Record unresolved photos or hosting details separately from defects found in the local site.
- [ ] Commit verified fixes and the completed inventory. Deliver the local build for review before publishing.
