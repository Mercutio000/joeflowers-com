// Writes 320px and 640px WebP thumbnails for every production photo into public/media/productions/thumbs/.
// The gallery grid uses them through srcset; the originals stay for the lightbox and the no-JS link.
//   npm run production:thumbnails           create missing or outdated thumbnails
//   npm run production:thumbnails -- --force   rebuild all of them
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTHS = [320, 640];
const QUALITY = 72;
const sourceDirectory = fileURLToPath(new URL("../public/media/productions", import.meta.url));
const outputDirectory = join(sourceDirectory, "thumbs");
const force = process.argv.includes("--force");
mkdirSync(outputDirectory, { recursive: true });

// Gallery photos are named <production-id>__<index>.jpg; the -cover.jpg files are separate card images.
const photos = readdirSync(sourceDirectory).filter((name) => /__\d+\.jpe?g$/i.test(name)).sort();
const expected = new Set();
let created = 0;
let skipped = 0;
let narrow = 0;
let bytes = 0;

for (const name of photos) {
  const sourcePath = join(sourceDirectory, name);
  const sourceTime = statSync(sourcePath).mtimeMs;
  const base = name.replace(/\.jpe?g$/i, "");
  for (const width of WIDTHS) {
    const outputName = `${base}-${width}.webp`;
    const outputPath = join(outputDirectory, outputName);
    expected.add(outputName);
    if (!force && existsSync(outputPath) && statSync(outputPath).mtimeMs >= sourceTime) {
      skipped++;
      bytes += statSync(outputPath).size;
      continue;
    }
    const { data, info } = await sharp(sourcePath)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    if (info.width < width) narrow++;
    writeFileSync(outputPath, data);
    bytes += data.length;
    created++;
  }
}

// Drop thumbnails whose photo no longer exists.
let removed = 0;
for (const name of readdirSync(outputDirectory)) {
  if (name.endsWith(".webp") && !expected.has(name)) {
    unlinkSync(join(outputDirectory, name));
    removed++;
  }
}

console.log(`${photos.length} photos: created ${created}, up to date ${skipped}, removed ${removed} stale. Thumbnails total ${(bytes / 1048576).toFixed(1)} MB.`);
if (narrow) console.log(`Note: ${narrow} thumbnails come from photos narrower than their target width, so they are not enlarged.`);
