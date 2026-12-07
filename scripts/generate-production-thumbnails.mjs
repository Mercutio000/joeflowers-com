// Writes responsive WebP copies of the production images into public/media/productions/:
//   thumbs/<photo>-320.webp and -640.webp     gallery grid thumbnails (one per <id>__<index>.jpg photo)
//   covers/<id>-480.webp, -800.webp, -1200.webp   card images on the homepage and Directing (from <id>-cover.jpg)
// Pages reference them through srcset; the original JPEGs stay for the photo viewer, the no-JS link and as fallback.
//   npm run production:thumbnails              create missing or outdated files
//   npm run production:thumbnails -- --force   rebuild all of them
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const sourceDirectory = fileURLToPath(new URL("../public/media/productions", import.meta.url));
const force = process.argv.includes("--force");

const groups = [
  { name: "thumbnails", folder: "thumbs", widths: [320, 640], quality: 72, matches: (file) => /__\d+\.jpe?g$/i.test(file) },
  { name: "covers", folder: "covers", widths: [480, 800, 1200], quality: 76, matches: (file) => /-cover\.jpe?g$/i.test(file) },
];

const files = readdirSync(sourceDirectory).sort();
const summaries = [];

for (const group of groups) {
  const outputDirectory = join(sourceDirectory, group.folder);
  mkdirSync(outputDirectory, { recursive: true });
  const sources = files.filter(group.matches);
  const expected = new Set();
  let created = 0;
  let skipped = 0;
  let narrow = 0;
  let bytes = 0;

  for (const file of sources) {
    const sourcePath = join(sourceDirectory, file);
    const sourceTime = statSync(sourcePath).mtimeMs;
    const base = file.replace(/\.jpe?g$/i, "").replace(/-cover$/, "");
    for (const width of group.widths) {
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
        .webp({ quality: group.quality, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      if (info.width < width) narrow++;
      writeFileSync(outputPath, data);
      bytes += data.length;
      created++;
    }
  }

  // Drop files whose original no longer exists.
  let removed = 0;
  for (const name of readdirSync(outputDirectory)) {
    if (name.endsWith(".webp") && !expected.has(name)) {
      unlinkSync(join(outputDirectory, name));
      removed++;
    }
  }

  let line = `${group.name}: ${sources.length} images, created ${created}, up to date ${skipped}, removed ${removed} stale, ${(bytes / 1048576).toFixed(1)} MB total.`;
  if (narrow) line += ` ${narrow} come from originals narrower than their target width and are not enlarged.`;
  summaries.push(line);
}

console.log(summaries.join("\n"));
