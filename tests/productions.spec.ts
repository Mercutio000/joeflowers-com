import { expect, test } from "@playwright/test";

const SHOWS = 20;

test("directing lists every production with a gallery, newest first", async ({ page }) => {
  await page.goto("/directing");
  const cards = page.getByRole("region", { name: "Production galleries" }).getByRole("link");
  await expect(cards).toHaveCount(SHOWS);
  await expect(cards.first()).toHaveAccessibleName(/^Come From Away 2026\b.*Open photo gallery$/);
  await expect(cards.last()).toHaveAccessibleName(/^(The Odd Couple|Awesome 80’s Prom) 2012\b.*Open photo gallery$/);
  const broken = await page.locator(".production img").evaluateAll((images: HTMLImageElement[]) =>
    Promise.all(images.map(async (image) => { image.loading = "eager"; await image.decode().catch(() => {}); return image.naturalWidth ? "" : image.src; })));
  expect(broken.filter(Boolean)).toEqual([]);
});

test("no show appears both as a gallery and in Also directed", async ({ page }) => {
  await page.goto("/directing");
  const galleries = (await page.locator(".production-title").allInnerTexts()).map((t) => t.trim().toLowerCase());
  const others = (await page.locator(".credit-title").allInnerTexts()).flatMap((t) => t.split("·").map((s) => s.trim().toLowerCase()));
  expect(others.filter((title) => galleries.includes(title))).toEqual([]);
  // The same title may recur at different venues (Much Ado at PVCC and at PVUSD); a whole repeated entry may not.
  const entries = await page.locator(".credits li").allInnerTexts();
  expect(new Set(entries).size).toBe(entries.length);
});

test("a production opens as a photo grid, and a photo opens full screen", async ({ page }) => {
  await page.goto("/directing");
  const hadestown = page.getByRole("link", { name: /^Hadestown 2024\b/ });
  await hadestown.click();
  const gallery = page.getByRole("dialog", { name: "Hadestown" });
  const thumbs = gallery.getByRole("list", { name: "Photos" }).getByRole("button");
  await expect(thumbs).toHaveCount(39);
  await thumbs.nth(1).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("status")).toHaveText("2 of 39");
  const photo = viewer.getByRole("img");
  const second = await photo.getAttribute("src");
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(viewer.getByRole("status")).toHaveText("3 of 39");
  await expect(photo).not.toHaveAttribute("src", second!);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(gallery).toBeVisible();
  await expect(thumbs.nth(2)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
  await expect(hadestown).toBeFocused();
});

test("clicking outside the gallery closes it, like the photo viewer, but dragging out of it does not", async ({ page }) => {
  await page.goto("/directing");
  const hadestown = page.getByRole("link", { name: /^Hadestown 2024\b/ });
  const gallery = page.getByRole("dialog", { name: "Hadestown" });

  await hadestown.click();
  await expect(gallery).toBeVisible();
  await gallery.getByRole("heading", { name: "Hadestown" }).click();
  await expect(gallery).toBeVisible();

  const heading = await gallery.getByRole("heading", { name: "Hadestown" }).boundingBox();
  await page.mouse.move(heading!.x + 4, heading!.y + 4);
  await page.mouse.down();
  await page.mouse.move(3, 3);
  await page.mouse.up();
  await expect(gallery).toBeVisible();

  await page.mouse.click(3, 3);
  await expect(gallery).toBeHidden();
  await expect(hadestown).toBeFocused();

  await hadestown.click();
  await gallery.getByRole("button", { name: "View photo 1 of 39" }).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer).toBeVisible();
  await page.mouse.click(3, 3);
  await expect(viewer).toBeHidden();
  await expect(gallery).toBeVisible();
});

test("the homepage features three productions that open their galleries", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByRole("region", { name: "Recent productions" }).getByRole("link");
  await expect(cards).toHaveCount(3);
  await cards.first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("stage and musical titles are italicized across the website", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".production-title em")).toHaveCount(3);
  await expect(page.locator(".home-facts em")).toHaveText(["Hadestown"]);
  await expect(page.locator(".path-copy em")).toHaveText(["Hadestown", "Come From Away"]);

  await page.goto("/directing");
  await expect(page.locator(".production-title em")).toHaveCount(SHOWS);
  await expect(page.locator(".production-title:not(:has(em))")).toHaveCount(0);
  const directingTitles = await page.locator(".credit-title em").allTextContents();
  expect(directingTitles).toContain("Sub-Atomic");
  expect(directingTitles).toContain("Squirrel Girl Goes to College");
  const additionalTitles = await page.locator(".credit-detail em").allTextContents();
  expect(additionalTitles).toContain("Cabaret");
  await page.getByRole("link", { name: /^Hadestown 2024\b/ }).click();
  const dialogTitle = page.locator(".production-dialog h2 em");
  await expect(dialogTitle).toHaveText("Hadestown");
  await expect(dialogTitle).toHaveCSS("font-style", "italic");

  await page.goto("/about");
  const awardTitles = await page.locator(".award em").allTextContents();
  expect(awardTitles).toContain("The Comedy of Errors");
  expect(awardTitles).toContain("Mister Roberts");

  await page.goto("/acting");
  await expect(page.locator(".credits em")).toHaveText(["Hamlet", "Macbeth"]);
});

test("gallery thumbnails are small WebP files; the original loads only when a photo is opened", async ({ page }) => {
  const originals: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (/\/media\/productions\/[^/]+__\d+\.jpg$/.test(path)) originals.push(path);
  });
  await page.goto("/directing");
  await page.getByRole("link", { name: /^Hadestown 2024\b/ }).click();
  const gallery = page.getByRole("dialog", { name: "Hadestown" });
  const thumbs = gallery.locator(".photo-grid img");
  await expect(thumbs).toHaveCount(39);

  await thumbs.evaluateAll(async (images: HTMLImageElement[]) => {
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
  });
  const loaded = await thumbs.evaluateAll((images: HTMLImageElement[]) => images.map((image) => ({
    file: image.currentSrc.split("/").pop() ?? "",
    width: image.naturalWidth,
    srcset: image.getAttribute("srcset") ?? "",
  })));
  for (const { file, width, srcset } of loaded) {
    expect(file).toMatch(/^hadestown-2024__\d+-(320|640)\.webp$/);
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(640);
    expect(srcset).toMatch(/-320\.webp 320w, .*-640\.webp 640w$/);
  }
  expect(originals, "the grid must not download the full photos").toEqual([]);

  await gallery.getByRole("button", { name: "View photo 2 of 39" }).click();
  const photo = page.getByRole("dialog", { name: "Photo" }).getByRole("img");
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(/\/media\/productions\/hadestown-2024__\d+\.jpg$/);
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(1000);
});

test("every gallery photo has both thumbnail sizes", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "the files are the same for every device");
  test.setTimeout(60_000);
  await page.goto("/directing");
  const data = await page.locator(".production-gallery-data").textContent();
  const photos = (JSON.parse(data!) as { photos: { src: string; thumb?: string }[] }[]).flatMap((production) => production.photos);
  expect(photos.length).toBeGreaterThan(400);
  const urls = photos.flatMap(({ src, thumb }) => {
    expect(thumb, `${src} has no thumbnail path`).toBeTruthy();
    return [`${thumb}-320.webp`, `${thumb}-640.webp`];
  });
  const missing: string[] = [];
  for (let start = 0; start < urls.length; start += 60) {
    await Promise.all(urls.slice(start, start + 60).map(async (url) => {
      const response = await request.head(url);
      if (!response.ok() || !(response.headers()["content-type"] ?? "").includes("image/webp")) missing.push(url);
    }));
  }
  expect(missing).toEqual([]);
});

test("production cards use responsive WebP covers, and every cover size exists", async ({ page, request }) => {
  const jpegCovers: string[] = [];
  page.on("request", (req) => { if (/-cover\.jpg$/.test(new URL(req.url()).pathname)) jpegCovers.push(req.url()); });
  await page.goto("/directing");
  const covers = page.locator(".production img");
  await expect(covers).toHaveCount(SHOWS);

  const loaded = await covers.evaluateAll(async (images: HTMLImageElement[]) => {
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
    return images.map((image) => ({ file: image.currentSrc.split("/").pop() ?? "", width: image.naturalWidth, srcset: image.getAttribute("srcset") ?? "" }));
  });
  for (const { file, width, srcset } of loaded) {
    expect(file).toMatch(/-(480|800|1200)\.webp$/);
    expect(width).toBeGreaterThan(0);
    expect(srcset.split(", ")).toHaveLength(3);
  }
  expect(jpegCovers, "cards must not download the 1350px cover JPEGs").toEqual([]);

  const urls = loaded.flatMap(({ srcset }) => srcset.split(", ").map((candidate) => candidate.split(" ")[0]));
  const missing: string[] = [];
  await Promise.all(urls.map(async (url) => {
    const response = await request.head(url);
    if (!response.ok() || !(response.headers()["content-type"] ?? "").includes("image/webp")) missing.push(url);
  }));
  expect(missing).toEqual([]);
});

test("the homepage picks the largest cover for the featured card and the smallest for the others", async ({ page, isMobile }) => {
  test.skip(isMobile, "layout depends on the desktop viewport");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const covers = page.locator(".production img");
  await expect(covers).toHaveCount(3);
  const files = await covers.evaluateAll(async (images: HTMLImageElement[]) => {
    images.forEach((image) => { image.loading = "eager"; });
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
    return images.map((image) => image.currentSrc.split("/").pop() ?? "");
  });
  expect(files[0]).toMatch(/^hadestown-2024-1200\.webp$/);
  expect(files[1]).toMatch(/^chicago-2025-480\.webp$/);
  expect(files[2]).toMatch(/^come-from-away-2026-480\.webp$/);
});

test("every production card links to that show's own page, not to a photo file", async ({ page }) => {
  for (const route of ["/", "/directing"]) {
    await page.goto(route);
    const cards = await page.locator("[data-production]").evaluateAll((anchors: HTMLAnchorElement[]) =>
      anchors.map((anchor) => ({ id: anchor.dataset.production, href: anchor.getAttribute("href") })));
    expect(cards.length, route).toBeGreaterThanOrEqual(3);
    for (const { id, href } of cards) expect(href, `${route}: ${id}`).toBe(`/directing/${id}/`);
  }
});

test("opening a gallery puts the show's address in the address bar, and Back and Escape return to the listing", async ({ page }) => {
  await page.goto("/directing");
  const gallery = page.getByRole("dialog", { name: "Hadestown" });
  await page.getByRole("link", { name: /^Hadestown 2024\b/ }).click();
  await expect(gallery).toBeVisible();
  await expect(page).toHaveURL(/\/directing\/hadestown-2024\/$/);

  await page.goBack();
  await expect(gallery).toBeHidden();
  await expect(page).toHaveURL(/\/directing\/?$/);

  await page.goForward();
  await expect(gallery).toBeVisible();
  await expect(page).toHaveURL(/\/directing\/hadestown-2024\/$/);

  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
  await expect(page).toHaveURL(/\/directing\/?$/);
});

test("Back closes an open photo and its gallery together", async ({ page }) => {
  await page.goto("/directing");
  await page.getByRole("link", { name: /^Hadestown 2024\b/ }).click();
  await page.getByRole("dialog", { name: "Hadestown" }).getByRole("button", { name: "View photo 3 of 39" }).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer).toBeVisible();
  await page.goBack();
  await expect(viewer).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Hadestown" })).toBeHidden();
  await expect(page).toHaveURL(/\/directing\/?$/);
});

test("a production's own page shows its gallery and opens photos full screen", async ({ page }) => {
  await page.goto("/directing/hadestown-2024/");
  await expect(page).toHaveTitle("Hadestown (2024) | Joe Flowers");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Hadestown");
  await expect(heading.locator("em")).toHaveCSS("font-style", "italic");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.joeflowers.com/directing/hadestown-2024/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://www.joeflowers.com/media/productions/hadestown-2024-cover.jpg");
  await expect(page.locator('#main-nav a[href="/directing"]')).toHaveAttribute("aria-current", "true");

  const photos = page.getByRole("list", { name: "Photos" }).getByRole("link");
  await expect(photos).toHaveCount(39);
  await photos.nth(1).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer.getByRole("status")).toHaveText("2 of 39");
  await expect.poll(() => viewer.getByRole("img").evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(/\/media\/productions\/hadestown-2024__\d+\.jpg$/);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(photos.nth(1)).toBeFocused();
  await expect(page).toHaveURL(/\/directing\/hadestown-2024\/$/);
});

test("without JavaScript a card still opens the production's page with its photos", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/directing");
    await page.getByRole("link", { name: /^Hadestown 2024\b/ }).click();
    await expect(page).toHaveURL(/\/directing\/hadestown-2024\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hadestown");
    const hrefs = await page.getByRole("list", { name: "Photos" }).getByRole("link").evaluateAll((links: HTMLAnchorElement[]) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toHaveLength(39);
    expect(hrefs.every((href) => /^\/media\/productions\/hadestown-2024__\d+\.jpg$/.test(href ?? ""))).toBe(true);
  } finally {
    await context.close();
  }
});

test("a card opened in a new tab lands on the production's page", async ({ page, context, isMobile }) => {
  test.skip(isMobile, "needs a pointer with modifier keys");
  await page.goto("/directing");
  const [tab] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("link", { name: /^Hadestown 2024\b/ }).click({ modifiers: ["Control"] }),
  ]);
  await tab.waitForLoadState();
  await expect(tab).toHaveURL(/\/directing\/hadestown-2024\/$/);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("Hadestown");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("every production has a page that loads, links back, and is in the sitemap", async ({ page, request }) => {
  await page.goto("/directing");
  const hrefs = await page.locator("[data-production]").evaluateAll((anchors: HTMLAnchorElement[]) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
  expect(hrefs).toHaveLength(SHOWS);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const href of hrefs) {
    expect(sitemap, `${href} is missing from public/sitemap.xml`).toContain(`<loc>https://www.joeflowers.com${href}</loc>`);
    const response = await request.get(href);
    expect(response.ok(), href).toBeTruthy();
    const html = await response.text();
    expect(html, href).toContain("<h1");
    expect(html, href).toContain('href="/directing/"');
  }
});

test("each production page links to the previous and next show in the Directing listing order", async ({ page }) => {
  await page.goto("/directing");
  const order = await page.locator("[data-production]").evaluateAll((anchors: HTMLAnchorElement[]) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
  expect(order).toHaveLength(SHOWS);

  for (const [position, href] of order.entries()) {
    await page.goto(href);
    const previous = page.locator('a[rel="prev"]');
    const next = page.locator('a[rel="next"]');
    if (position === 0) await expect(previous, `${href} is the first show`).toHaveCount(0);
    else await expect(previous, href).toHaveAttribute("href", order[position - 1]);
    if (position === order.length - 1) await expect(next, `${href} is the last show`).toHaveCount(0);
    else await expect(next, href).toHaveAttribute("href", order[position + 1]);
  }
});

test("the next and previous links name the show and move between pages", async ({ page }) => {
  await page.goto("/directing");
  const [first, second] = await page.locator("[data-production]").evaluateAll((anchors: HTMLAnchorElement[]) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
  await page.goto(first);
  const next = page.getByRole("navigation", { name: "More productions" }).getByRole("link", { name: /^Next show\b/ });
  await expect(next).toHaveAccessibleName(/^Next show .+ \d{4}$/);
  await next.click();
  await expect(page).toHaveURL(new RegExp(`${second}$`));
  // The decorative arrows are hidden from assistive technology, so names start with the label and end with the year.
  const previous = page.getByRole("link", { name: /^Previous show\b/ });
  await expect(previous).toHaveAccessibleName(/^Previous show .+ \d{4}$/);
  await expect(page.locator(".back-link")).toHaveAccessibleName("All productions");
  await previous.click();
  await expect(page).toHaveURL(new RegExp(`${first}$`));
});

test("a one-photo production opens without photo step controls", async ({ page }) => {
  await page.route("**/directing", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(<script[^>]+class="production-gallery-data"[^>]*>)(.*?)(<\/script>)/s,
      (_match, open, data, close) => {
        const shows = JSON.parse(data);
        for (const show of shows) show.photos = show.photos.slice(0, 1);
        return open + JSON.stringify(shows) + close;
      },
    );
    await route.fulfill({ response, body });
  });
  await page.goto("/directing");
  await page.getByRole("link", { name: /^Chicago 2025\b/ }).click();
  const gallery = page.getByRole("dialog", { name: "Chicago" });
  await gallery.getByRole("button", { name: "View photo 1 of 1" }).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer.getByRole("img")).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Next photo" })).toBeHidden();
  await viewer.getByRole("button", { name: "Back to all photos" }).click();
  await gallery.getByRole("button", { name: "Close gallery" }).click();
  await expect(gallery).toBeHidden();
});
