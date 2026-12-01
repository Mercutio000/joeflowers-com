import { expect, test } from "@playwright/test";

const SHOWS = 20;

test("directing lists every production with a gallery, newest first", async ({ page }) => {
  await page.goto("/directing");
  const cards = page.getByRole("region", { name: "Production galleries" }).getByRole("link");
  await expect(cards).toHaveCount(SHOWS);
  await expect(cards.first()).toHaveAccessibleName("Come From Away, open photo gallery");
  await expect(cards.last()).toHaveAccessibleName(/^(The Odd Couple|Awesome 80’s Prom), open photo gallery$/);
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
  const hadestown = page.getByRole("link", { name: "Hadestown, open photo gallery" });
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
  await page.getByRole("link", { name: "Hadestown, open photo gallery" }).click();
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
  await page.getByRole("link", { name: "Chicago, open photo gallery" }).click();
  const gallery = page.getByRole("dialog", { name: "Chicago" });
  await gallery.getByRole("button", { name: "View photo 1 of 1" }).click();
  const viewer = page.getByRole("dialog", { name: "Photo" });
  await expect(viewer.getByRole("img")).toBeVisible();
  await expect(viewer.getByRole("button", { name: "Next photo" })).toBeHidden();
  await viewer.getByRole("button", { name: "Back to all photos" }).click();
  await gallery.getByRole("button", { name: "Close gallery" }).click();
  await expect(gallery).toBeHidden();
});
