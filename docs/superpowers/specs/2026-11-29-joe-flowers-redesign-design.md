# Joe Flowers website redesign

Status: approved by the operator on 2026-11-29. This document records the design decisions for the replacement of joeflowers.com.

## Purpose

Present Joe as a theatre director and educator, with a complete acting portfolio still easy to reach. A hiring committee, parent, or student should be able to understand his role, see the work, and find a way to reach him. Casting visitors should retain direct access to his reels, résumé, headshots, and on-set photos. The site should work equally well on desktop and phone.

## Approach

- **Selected:** Retain the original site's pages and public content and apply Option C's visual language. Replace Coaching with Teaching, with the existing coaching material as a section. Give the homepage a concise introduction and a wide carousel that scales beyond two productions.
- **Considered:** Show featured productions in a two-column grid. It makes two shows visible immediately, though each added show lengthens the homepage, especially on phones. The wide carousel was chosen to feature more of Joe's productions.
- **Considered:** Send a production click to a written project page. Joe's direction for production entries is a title and photos. An in-place gallery serves that content directly and keeps the visitor's position on the page.

## Visual direction

Use [Option C](../../design-options/option-c-editorial.html) as the styling reference and [the directing comparison](../../design-options/directing-layout-comparison.html) for the carousel. The layouts in these samples are illustrative. The homepage sequence and navigation below govern the build.

- Near-black page and charcoal secondary surfaces, off-white type, warm stone actions, and muted curtain red (`#c0625a`) for small accents. Use Bricolage Grotesque for display type and Figtree for body and navigation.
- Keep Joe's face prominent and clearly framed at each breakpoint. Production photography can retain its stage colors.
- Use steady typography and restrained image motion. Keep the site free from load sequences, cursor effects, and scroll-dependent text.

## Homepage

1. **Header.** Editorial site title and original destinations. Give Directing and Teaching first prominence. Keep Bio/Contact accessible from the header and collapse navigation into a usable phone menu.
2. **Hero.** Show Joe Flowers and the roles Director, Educator, Actor. The hero contains only his name, roles, and portraits. Display [the original homepage's first headshot](../../source/current-site/images/1685559002082_Joe_Flowers_Commerical2reszie.jpg) first on page load. It is the square 2054 × 2054 photo. The [black-and-white Option C portrait](../../design-options/img/joe-hero.jpg) is the proposed second photo. On desktop, use the original Option C split between large type and portrait. On phones, place the portrait above the name with a crop that keeps Joe's face clear.
3. **About and credentials.** Keep “Just your average Joe next door” here. Lead the short bio with Joe's work at North Valley Arts Academy and his college teaching. Use a compact set of CV-backed credentials, for example 50+ productions directed, Arizona Thespians Teacher of the Year, and Paradise Valley Community College adjunct professor. Keep the full bio on Bio/Contact.
4. **Selected directing work.** Wide, visitor-controlled carousel with one production at a time. Each entry has a lead photo and production title. Use Chicago and Hadestown first. Come From Away is the proposed third entry, with room for further shows. Previous and next buttons and touch swipes move between shows. Keep the production sequence and card dimensions stable.
5. **Footer.** Keep the original destinations and public contact access available.

### Portrait motion

Proposed timing is an eight-second hold and a roughly 700 ms crossfade. Keep portrait proportions and hero text position stable across slides. Put pause/play and manual portrait controls immediately below the hero. Pause automatic changes while focus is in the controls and when the hero is offscreen or the document is hidden. Respect an explicit pause until the visitor resumes. With reduced motion, start paused and switch portraits instantly on request. The first portrait and text render immediately.

### Production galleries

Clicking or activating a production entry opens a photo gallery in place with the production title and its full set of approved, distinct photos. Each gallery has a close button, next and previous controls, and optional swipe, with a short photo fade as proposed feedback. Production entries have no written descriptions. Use descriptive alt text and keep any required photo credits in the gallery. Escape closes it, keyboard focus stays in the open gallery, and closing restores focus on the same production entry and preserves the carousel position. Keep photos viewable without a motion effect.

## Page and URL migration

Carry forward the original public copy, assets, and destinations from [the archived pages](../../source/current-site/pages). Retain each current URL except where Coaching becomes Teaching. Use page-specific titles and preserve the order of the original page's content where practical.

| Destination | Route | What carries forward or gets added |
| --- | --- | --- |
| Home | `/` | Original opening headshot and tagline; add the About, credentials, and selected directing work sections above. Preserve the other original homepage photos through the relevant portfolios and verify placement in the migration inventory. |
| Directing | `/directing` | Keep the original directing photos. Add title-and-photo galleries for newer work, with the same production data used by the homepage carousel. |
| Teaching | `/teaching` | Lead with school and college teaching based on the CV. Add a small image selection from a couple of relevant projects. Keep the original audition coaching details, contact for rates, and school acceptance list in a `#coaching` section. Redirect `/coaching` to that section, using a redirect page if the host cannot preserve the fragment. |
| Headshots | `/headshots` | Keep the existing headshot collection. |
| On Set | `/on-set` | Keep the existing on-set photos. |
| Commercial Reel | `/commercialreel` | Keep the source reel with click-to-play behavior and a direct link fallback. |
| Theatrical Reel | `/theatricalreel` | Keep the source reel with click-to-play behavior and a direct link fallback. |
| Résumé | `/resume` | Keep the public acting résumé and download. |
| Bio/Contact | `/bio-contact` | Keep the full original bio, public email, and public agency details. |

Place the original role wording “Actor - Director - Coach” with the full bio, where it can coexist with the updated homepage role order. Preserve both standalone reel pages and the other acting URLs. Use the original public mail and agency details for contact. A new contact form, a public academic CV, and written production case studies are outside the initial build.

## Assets and builder decisions

- Use the downloaded original pages as the content inventory, [Joe's CV summary](../../source/cv.md) for new credential copy, and [the NVAA photo archive](../../source/nvaa/images) for production galleries. The private CV contact and references stay out of public site files.
- Seed galleries with Chicago and Hadestown. Come From Away is a proposed additional show with a local photo set. Choose Teaching images from projects that show Joe's work with students, with Peter and the Starcatcher as one candidate because the CV documents the Disney pilot-school collaboration. Final project and photo choices can be refined against the available imagery.
- For each gallery, map source assets to the correct show, remove exact duplicates, and choose a lead crop that works on desktop and phone. Confirm publication clearance and photo credits for school-sourced images before launch. Keep original marks intact unless a cleared replacement is available.
- Astro with static output is the proposed implementation, with shared layouts and small interactive scripts for the portrait rotation, carousel, and gallery. Keep image groups in one shared data source. Load the initial hero promptly and defer offscreen images and unopened galleries. Hosting and launch access remain open.

## Acceptance checks

- Check the initial hero in a fresh session at desktop and phone widths. The original first photo appears, the name stays still, and pause/manual controls sit outside the hero.
- Test the portrait timing, pause behavior, and reduced-motion behavior. Check keyboard access and visible focus throughout.
- Reach at least three productions in the carousel when those photo sets are cleared. Open and close each gallery with keyboard and touch, check its photo set and short fade, and verify that focus and slide position are restored.
- Compare every saved page with its replacement. Verify original copy and public media, both reel destinations, the résumé download, the Coaching redirect and landing section, and public Bio/Contact links. Keep asset and copy gaps visible in the implementation review.
