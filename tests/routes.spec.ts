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

test("the résumé downloads as a PDF from the homepage and About", async ({ page, request }) => {
  for (const [route, name] of [["/about", "Download acting résumé (PDF)"], ["/about", "Download full CV (PDF)"]] as const) {
    await page.goto(route);
    const pdf = await page.locator("main").getByRole("link", { name }).first().getAttribute("href");
    const response = await request.get(pdf!);
    expect(response.headers()["content-type"], route).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("reels load on request only", async ({ page }) => {
  await page.goto("/acting");
  const youtube = page.getByRole("link", { name: "Watch on YouTube" });
  await expect(youtube.nth(0)).toHaveAttribute("href", /pVpvLjQslgM/);
  await expect(youtube.nth(1)).toHaveAttribute("href", /6WB_n-FWZKY/);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "Test video" }));
  await page.getByRole("button", { name: "Play commercial reel" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /pVpvLjQslgM/);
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
  await expect(page.locator("#commercial")).toContainText("Joe Flowers demo reel Leighton Agency");
  await expect(page.locator("#theatrical")).toContainText("Natural - Focused - Genuine - Real");
  await expect(page.locator("#theatrical")).toContainText("Joe Flowers Theatrical Reel");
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
