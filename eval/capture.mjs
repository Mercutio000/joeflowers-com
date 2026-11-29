// Captures the hill-climb screens: node eval/capture.mjs <version> [baseUrl]
// Writes .claude/hillclimb/site/<version>/shots/<id>.png. Uses the production preview, reduced motion, eager images.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const version = process.argv[2];
const base = process.argv[3] ?? "http://127.0.0.1:4340";
if (!version) throw new Error("usage: node eval/capture.mjs <version> [baseUrl]");
const out = `.claude/hillclimb/site/${version}/shots`;
mkdirSync(out, { recursive: true });

const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const pages = [["home", "/"], ["directing", "/directing"], ["teaching", "/teaching"], ["acting", "/acting"], ["about", "/about"]];

async function settle(page) {
  await page.evaluate(async () => {
    for (const img of document.images) img.loading = "eager";
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
}

const browser = await chromium.launch();
for (const [size, viewport, maxHeight] of [["desktop", desktop, 2600], ["mobile", mobile, 2400]]) {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await settle(page);
    const height = Math.min(maxHeight, await page.evaluate(() => document.documentElement.scrollHeight));
    await page.screenshot({ path: `${out}/${name}-${size}.png`, clip: { x: 0, y: 0, width: viewport.width, height } });
  }
  if (size === "desktop") {
    await page.goto(base + "/directing", { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "Hadestown, open photo gallery" }).click();
    await page.getByRole("dialog").locator("img").first().evaluate((img) => img.decode());
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/gallery-desktop.png` });
  } else {
    await page.goto(base + "/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Menu" }).click();
    await page.screenshot({ path: `${out}/menu-mobile.png` });
  }
  await context.close();
}
await browser.close();
console.log("captured", out);
