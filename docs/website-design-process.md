# Website Design Process (client sites)

Drop this file into a new session to run the same process for another person's website. It was distilled from building the A Creative Leap site. Work through the phases in order. Each phase ends with something saved in the repo, so the next session can pick up where this one stopped.

**Roles:** the **client** owns the business and the content. The **operator** is the person running the session with the AI. The **AI builder** is you.

---

## Ground rules

1. **Source documents win.** When the client provides an outline, copy or brand guide, it is the source of truth. Read it fully before asking anything, and never ask for a decision it already makes. (The pitfall here: the AI asked the client to pick a hero headline and confirm her beliefs list, both already settled in her outline.)
2. **Label every statement** in the design-language doc with one of these tags:
   - **Source:** from the client's own documents.
   - **Said:** the operator or client said it in conversation.
   - **Proposal:** the AI's idea, not yet accepted.
   - **Open:** still needs an answer.

   Never present an AI proposal as something the client decided.
3. **Ask one question at a time**, and only when the answer changes what gets built. Otherwise make the call and say so in one line.
4. **Interesting, never confusing.** Keep the structure ordinary: plain nav, an always-visible contact button, one next step per screen. Put the surprise in how things appear and respond.
5. **Accessibility is not optional.** Check color contrast (body text needs 4.5:1). Honor "reduce motion". Write alt text for every image, and never hide content behind an animation.
6. **Nothing gets built until the written design doc is approved.**

---

## Folder layout

```
docs/
  website-design-process.md                     <- this file
  source/                                       <- client's files, untouched (source of truth)
    brand-guide.md
    website-outline-and-copy.md
    design-samples/                             <- zips plus their extracted folders
  superpowers/specs/
    experience-and-design-language.html         <- the living visual doc (Phase 5)
    YYYY-MM-DD-<site>-design.md                 <- the written design doc (Phase 7)
  superpowers/plans/                            <- the build plan (Phase 8)
```

---

## Phase 1: Outline and sections

**Goal:** know what the site is and what pages and sections it has.

- Get the client's outline: site map, nav, page-by-page sections, any draft copy. If there's no outline yet, build one with them (pages, then sections per page, then what each section does).
- Get the facts that shape everything:
  - Is this a new site or a replacement? Get the current URL if it replaces one.
  - What is the business, and where is it based?
  - Who writes the copy: the client, or placeholders for later?
- Save the outline to `docs/source/` unchanged.

**Output:** the outline in `docs/source/`, plus a short purpose section in the HTML doc.

## Phase 2: Target audience and ranking

**Goal:** know who the site is for and which sections matter most to them.

- Name the **primary visitor** in one line (for example, "nonprofit executives considering hiring the founder") and what they must be able to do: trust, understand, contact.
- **Rank each section** by importance to that visitor, using three bands:
  - Must be on the home page, above or near the fold.
  - On the home page, lighter.
  - On a deeper page, or in the footer.
- Decide how heavy the home page should be. The usual answer: light, but within one scroll the visitor can tell who this is, what they offer, their credentials, and how to reach them.
- Note the device: if visitors arrive from business cards or social posts, design for phones first.

**Output:** an audience card and a ranked section table in the HTML doc.

## Phase 3: Inspiration and references

**Goal:** give the builder plenty to borrow from, with the client's own reactions attached.

Gather from the client and operator:
- Reference **websites** (links)
- **Pictures, art and screenshots**
- **Fonts**, color ideas
- **Effects and motion** they like (loading animation, scroll reveals, cursor effects)
- Things they **dislike**

For each reference website:
1. Capture it in a real browser at 1440×900 and read the first screen plus the page structure. In this project that meant REA `capture_browser_scenario` with a local Chromium build, screenshot plus accessibility tree. The output is large, so save it to a file and extract the PNG and text with a script.
2. Write what the site does well, from the visitor's point of view.
3. **Get the client's own likes and dislikes in their words.** Record them as **Said**. Don't build checkbox voting tools; the client preferred to just say what they liked about each site.
4. Pull out the patterns that repeat across sites. These become the design principles.

Also record the signature effects as named items, each with guardrails:
- **Painted or drawn on at load:** the logo and hero.
- **Reveal as you scroll:** images and accents, never the text.
- **A subtle cursor effect:** off on touch screens and under "reduce motion".
- **At most one animated effect per screen.**

**Output:** a reference section in the HTML doc (one card per site, Said versus Proposal), plus a "what this tells us" list.

## Phase 4: Gather site content and assets

**Goal:** have every real asset each section needs, or know exactly what's missing.

Typical items, from the sections in Phase 1:
- **Brand:** logo (high-resolution, ideally SVG, plus a white version for dark backgrounds), brand guide, colors, fonts.
- **Existing designs** in the brand's language: slide decks, printables, templates, textures. These are often the best design reference of all.
- **Photos:** real ones (workshops, products, a headshot), with consent.
- **Writing:** bio, services, testimonials, case studies.
- **Documents:** resume or CV PDF, and links (store, booking, social, podcasts).
- **Contact:** the inbox the form should send to.

How:
1. Download attachments from email or Drive into `docs/source/design-samples/`, then extract zips. Check each archive entry's path before writing it, so a crafted path can't land outside the folder.
2. **Verify binary files.** Gmail's attachment download can corrupt binaries: a PDF came back about twice its size, full of replacement characters. Check that the file size matches, and that a PDF renders. If it's broken, ask the operator for a clean copy.
3. Google Drive links over about 10 MB can't be pulled through the connector. Ask the operator to download them.
4. Pull embedded images out of the client's PDFs to get motifs, icons, logo copies and textures. Sample the exact colors from those images; the brand guide can be wrong. (Here the guide said the wordmark was plum; the pixels said soft purple.)
5. Send the client **one checklist email** of what's still missing, ordered by what blocks design most. Only list what their documents don't already answer, and get the operator's go-ahead before sending.

**Output:** files in `docs/source/`, plus a "still to gather" list in the HTML doc.

## Phase 5: The experience and design-language HTML doc

**Goal:** one living, visual page that humans can read and the builder can plan from.

Make it an **HTML file, not Markdown**, styled in the client's own brand (their colors, fonts and swatches), so it shows the design language as well as describing it. Keep the Source / Said / Proposal / Open tags throughout.

Sections, in order:
1. **Decided, and still open.** Decisions with their date or source, then the remaining questions.
2. **Purpose and audience**
3. **Build and hosting**
4. **Site map and navigation**
5. **Voice**
6. **Brand and visual direction:** swatches, type specimen, logo rules.
7. **Client design samples:** a small gallery, the motifs found, and how to make them work on the web (more bold and active than print).
8. **Motion and interaction:** each effect, with a tiny live demo where possible, plus guardrails.
9. **Home page, section by section:** a table of the content from the outline next to the design and motion treatment.
10. **Other pages**
11. **Reference sites**
12. **Still to gather**

Update it every time new input arrives. When a client's message contradicts what you recorded, surface the conflict at the top, don't silently pick one.

## Phase 6: Technical decisions

Make these calls yourself unless the operator has a preference. State each one in a line, with what you passed over.
- **Stack:** for a small marketing site, a static site generator (Astro) with shared layout components. It ships plain HTML, and only the effects load their own small scripts.
- **Hosting:** match the operator's account and plan (here, the free Vercel plan on the client's own account). Make sure everything you pick fits that plan.
- **Contact form:** a small serverless function that sends through Resend (the free tier is plenty), with reply-to set to the visitor and a hidden spam-trap field. Deploy-time needs: one API key and DNS records on the client's domain.
- **Deployment** happens only after the operator approves the built site and gives access to the client's account.

## Phase 7: Written design doc

When the operator says the inputs are complete, write `docs/superpowers/specs/YYYY-MM-DD-<site>-design.md` from the HTML doc and the source files. It must cover:
- intent and the why
- goals, non-goals, anti-goals
- constraints
- the approaches considered and the one picked
- the decisions made, and what's left to the builder
- placeholders for content still missing

Have a fresh reviewer read it as a builder would, resolve their questions, then get the operator's approval.

## Phase 8: Spec and first draft

1. Turn the approved design into a step-by-step build plan (the `superpowers:writing-plans` skill).
2. Build the first draft. Use real assets where they exist, and clearly labeled placeholders where they don't. Placeholders must be easy to find and must never ship by accident.
3. Review on a phone-sized screen and a desktop screen, with "reduce motion" on and off. Then hand it to the operator.

---

## Kickoff prompt for a new session

> Read `docs/website-design-process.md` and run it for this project. We're starting at Phase [N]. The client's files are in `docs/source/`. Ask me one question at a time, and keep `experience-and-design-language.html` updated as we go.
