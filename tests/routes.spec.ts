import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("navigation has four tabs and an always-visible contact button", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("link", { name: "Get in touch" })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  const links = page.getByRole("navigation", { name: "Main" }).getByRole("link");
  await expect(links).toHaveText(["Directing", "Teaching", "Acting", "About"]);
  await links.nth(0).click();
  await expect(page).toHaveURL(/\/directing\/?$/);
});

test("every page loads with a heading", async ({ page }) => {
  for (const route of ["/", "/directing", "/teaching", "/acting", "/about"]) {
    const response = await page.goto(route);
    expect(response?.ok(), route).toBeTruthy();
    await expect(page.locator("main h1"), route).toBeVisible();
  }
});

test("the CV and résumé download as PDFs from the homepage and About", async ({ page, request }) => {
  for (const [route, name] of [["/", "Download CV (PDF)"], ["/about", "Download acting résumé (PDF)"], ["/about", "Download full CV (PDF)"]] as const) {
    await page.goto(route);
    const pdf = await page.locator("main").getByRole("link", { name }).first().getAttribute("href");
    const response = await request.get(pdf!);
    expect(response.headers()["content-type"], route).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
  await page.goto("/about");
  await expect(page.locator("#contact").getByRole("link", { name: "Download full CV (PDF)" })).toHaveAttribute("href", "/media/Joe-Flowers-Artistic-Director-CV.pdf");
});

test("every CV link on every page, including the footer, downloads the same file", async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const route of ["/", "/directing", "/teaching", "/acting", "/about"]) {
    await page.goto(route);
    const links = await page.locator("a[href]").evaluateAll((anchors: HTMLAnchorElement[]) =>
      anchors.filter((a) => /\bCV\b/.test(a.textContent ?? "")).map((a) => a.getAttribute("href") ?? ""));
    expect(links.length, `${route} has a CV link`).toBeGreaterThan(0);
    links.forEach((href) => hrefs.add(href));
  }
  expect([...hrefs]).toEqual(["/media/Joe-Flowers-Artistic-Director-CV.pdf"]);
  const response = await request.get([...hrefs][0]);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

// `astro preview` ignores vercel.json, so the redirect is checked from the config itself.
test("the retired CV address forwards to the current CV and the old file is gone", async () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8")) as { redirects?: { source: string; destination: string; permanent?: boolean }[] };
  const redirect = config.redirects?.find((entry) => entry.source === "/media/Joe-Flowers-CV.pdf");
  expect(redirect).toEqual({ source: "/media/Joe-Flowers-CV.pdf", destination: "/media/Joe-Flowers-Artistic-Director-CV.pdf", permanent: true });
  expect(existsSync("public/media/Joe-Flowers-CV.pdf")).toBe(false);
  expect(existsSync(`public${redirect!.destination}`)).toBe(true);
});

test("reels load on request only", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (message) => { if (["warning", "error"].includes(message.type())) warnings.push(message.text()); });
  await page.goto("/acting");
  const youtube = page.getByRole("link", { name: "Watch on YouTube" });
  await expect(youtube.nth(0)).toHaveAttribute("href", /pVpvLjQslgM/);
  await expect(youtube.nth(1)).toHaveAttribute("href", /6WB_n-FWZKY/);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "Test video" }));
  await page.getByRole("button", { name: "Play commercial reel" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /pVpvLjQslgM/);
  expect(warnings).toEqual([]);
});

test("no page scrolls sideways at common phone, tablet and laptop widths", async ({ page, isMobile }) => {
  test.skip(isMobile, "viewport widths are set explicitly");
  for (const width of [320, 390, 768, 1180, 1240, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of ["/", "/directing", "/teaching", "/acting", "/about"]) {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test("old addresses forward to their new homes without JavaScript", async ({ browser, baseURL, request }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const [from, to] of [
      ["/headshots", /\/acting\/?#headshots$/],
      ["/on-set", /\/acting\/?#on-set$/],
      ["/reels", /\/acting\/?#reels$/],
      ["/commercialreel", /\/acting\/?#commercial$/],
      ["/theatricalreel", /\/acting\/?#theatrical$/],
      ["/bio-contact", /\/about\/?$/],
      ["/coaching", /\/teaching\/?#coaching$/],
    ] as const) {
      await page.goto(from);
      await expect(page, from).toHaveURL(to);
    }
    await page.goto("/coaching");
    await expect(page.locator("#coaching")).toContainText("College auditions");
    await expect(page.locator("#coaching")).toContainText("Berklee College of Music");
  } finally {
    await context.close();
  }
  expect(await (await request.get("/resume")).text()).toContain('content="0; url=/media/Joe-Flowers-Resume.pdf"');
});

test("preserves the original casting copy, set captions and reel descriptions", async ({ page }) => {
  await page.goto("/acting");
  await expect(page.locator("blockquote")).toContainText("Looking to cast an all-American dad?");
  await expect(page.locator("blockquote")).toContainText("The slightly-quirky salesman?");
  await expect(page.locator("#on-set figcaption")).toHaveText([
    "A Stray", "Rupert's Ship", "Cable One: Frankenstein", "American Blackout", "Cable One: Countdown", "A Stray", "Lost Mail",
    "POMI", "Tenet Healthcare", "Oklahoma State Lottery", "A Stray", "The Nephila", "Goodwill", "A Stray",
  ]);
  await expect(page.locator("#commercial")).toContainText("Approachable - Friendly - Quirky - Fun");
  await expect(page.locator("#theatrical")).toContainText("Natural - Focused - Genuine - Real");
  await expect(page.locator(".reel-video-title")).toHaveCount(0);
});

test("pages declare a canonical URL and social tags; the 404 is noindex", async ({ page, request }) => {
  for (const [route, canonical] of [["/", "https://www.joeflowers.com/"], ["/directing", "https://www.joeflowers.com/directing/"], ["/about", "https://www.joeflowers.com/about/"]] as const) {
    await page.goto(route);
    await expect(page.locator('link[rel="canonical"]'), route).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[property="og:url"]'), route).toHaveAttribute("content", canonical);
    await expect(page.locator('meta[property="og:image"]'), route).toHaveAttribute("content", "https://www.joeflowers.com/media/banners/directing.jpg");
    await expect(page.locator('meta[property="og:title"]'), route).toHaveAttribute("content", /Joe Flowers/);
  }
  const missing = await request.get("/this-page-does-not-exist");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('name="robots" content="noindex"');
});

test("robots.txt points to a sitemap that lists the five main pages", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://www.joeflowers.com/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const route of ["", "directing/", "teaching/", "acting/", "about/"]) expect(sitemap).toContain(`<loc>https://www.joeflowers.com/${route}</loc>`);
});

test("Acting page uses responsive WebP variants and keeps original-resolution photo links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/acting");

  const banner = page.locator(".banner img");
  await expect(page.locator(".banner source[type='image/webp']")).toHaveAttribute("srcset", /acting-banner-640\.webp 640w/);
  await expect.poll(() => banner.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("/media/acting-responsive/acting-banner-");

  const headshots = page.locator(".headshots img");
  await expect(page.locator(".headshots source[type='image/webp']")).toHaveCount(3);
  await headshots.evaluateAll(async (images: HTMLImageElement[]) => {
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode()));
  });
  const headshotData = await headshots.evaluateAll((images: HTMLImageElement[]) => images.map((image) => ({ src: image.currentSrc, width: image.naturalWidth })));
  expect(headshotData.every(({ src, width }) => src.includes("/media/acting-responsive/") && width > 0)).toBe(true);
  await expect(page.locator(".headshots a").first()).toHaveAttribute("href", /\/media\/original\//);

  const onSet = page.locator("#on-set img");
  await expect(page.locator("#on-set source[type='image/webp']")).toHaveCount(13);
  await onSet.evaluateAll(async (images: HTMLImageElement[]) => {
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode()));
  });
  const responsiveOnSet = await onSet.evaluateAll((images: HTMLImageElement[]) => images.filter((image) => image.currentSrc.includes("/media/acting-responsive/")).length);
  expect(responsiveOnSet).toBeGreaterThanOrEqual(12);
  await expect(page.locator("#on-set a").first()).toHaveAttribute("href", /\/media\/original\//);

  await expect(page.locator("#commercial .reel-frame source[type='image/webp']")).toHaveAttribute("srcset", /commercial-reel-poster-480\.webp 480w/);
});

test("photo grids reserve image space so the page does not shift while loading", async ({ page }) => {
  await page.goto("/acting");
  const unsized = await page.locator("#on-set img").evaluateAll((images: HTMLImageElement[]) =>
    images.filter((image) => !image.getAttribute("width") || !image.getAttribute("height")).map((image) => image.src));
  expect(unsized).toEqual([]);
  await page.goto("/teaching");
  await expect(page.locator(".photo-slot img")).toHaveAttribute("src", "/media/free-arts-stage.jpg");
});

test("outside links, email links and PDFs open in a new tab; site links do not", async ({ page }) => {
  for (const route of ["/", "/teaching", "/acting", "/about"]) {
    await page.goto(route);
    const wrong = await page.locator("a[href]").evaluateAll((links: HTMLAnchorElement[]) => links.filter((a) => {
      const url = new URL(a.href);
      const shouldOpenNew = (/^https?:$/.test(url.protocol) && url.origin !== location.origin) || url.protocol === "mailto:" || /\.pdf$/i.test(url.pathname);
      return shouldOpenNew !== (a.target === "_blank");
    }).map((a) => a.href));
    expect(wrong, route).toEqual([]);
  }
});
