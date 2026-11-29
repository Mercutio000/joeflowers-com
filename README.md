# joeflowers.com

Personal website for Joe Flowers: stage director, arts educator and actor in Phoenix, Arizona. Built with [Astro](https://astro.build) as a fully static site.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repository.
2. Vercel detects Astro automatically. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Node.js version: 22.x
3. Deploy. To use the real domain, open **Settings → Domains**, add `joeflowers.com` and `www.joeflowers.com`, and point the domain's DNS records where Vercel says. The old Squarespace site keeps serving until DNS changes.

Old Squarespace addresses (`/headshots`, `/on-set`, `/commercialreel`, `/theatricalreel`, `/resume`, `/bio-contact`, `/coaching`) still work and forward to their new pages.

## Work on it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npx playwright install chromium   # once, for tests
npm run test:e2e   # builds are tested against `astro preview` on port 4340
```

## Where things live

| What | Where |
|---|---|
| Pages | `src/pages/` (`index`, `directing`, `teaching`, `acting`, `about`) |
| Production galleries | `src/content/productions.ts`, photos in `public/media/productions/` |
| Headshots, on-set photos, reels, coaching list | `src/content/legacy.ts` |
| Client logo strip | `src/components/LogoMarquee.astro`, logos in `public/media/logos/` |
| Shared styles | `src/styles/site.css` |
| CV and résumé downloads | `public/media/Joe-Flowers-CV.pdf`, `public/media/Joe-Flowers-Resume.pdf` |

The public CV omits Joe's home address, personal phone and references. Keep it that way when replacing it.

## Before launch

- Production photos come from North Valley Arts Academies (nvaadrama.com) and show students; confirm permission to use them.
- The Free Arts section on the Teaching page has a placeholder waiting for a photo.
