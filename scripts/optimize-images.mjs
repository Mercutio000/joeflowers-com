// Shrinks oversized JPEGs in public/media in place. Safe to re-run: files that are already small are skipped.
//   npm run optimize:images            optimize
//   npm run optimize:images -- --dry-run   preview the savings without writing anything
import { readdirSync, statSync, writeFileSync, renameSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const media = fileURLToPath(new URL("../public/media", import.meta.url));
const dryRun = process.argv.includes("--dry-run");

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

// Heroes and banners are the first thing a visitor sees, so they get tighter limits than gallery photos.
function target(path) {
  const rel = relative(media, path);
  if (rel === "joe-hero.jpg") return { width: 1400, quality: 78 };
  if (rel === "free-arts-stage.jpg") return { width: 1600, quality: 78 };
  if (rel.startsWith("banners/")) return { width: 2000, quality: 76 };
  return { box: 2400, quality: 80 };
}

const changed = [];
let before = 0;
let after = 0;

for (const file of walk(media).filter((f) => /\.jpe?g$/i.test(f))) {
  const originalBytes = statSync(file).size;
  const meta = await sharp(file).metadata();
  const goal = target(file);
  const tooLarge = goal.width ? meta.width > goal.width : Math.max(meta.width, meta.height) > goal.box;
  if (!tooLarge && originalBytes < 350 * 1024) continue;

  // rotate() bakes in the EXIF orientation before metadata is dropped.
  let pipeline = sharp(file).rotate();
  pipeline = goal.width
    ? pipeline.resize({ width: goal.width, withoutEnlargement: true })
    : pipeline.resize({ width: goal.box, height: goal.box, fit: "inside", withoutEnlargement: true });
  const { data, info } = await pipeline.jpeg({ quality: goal.quality, mozjpeg: true, progressive: true }).toBuffer({ resolveWithObject: true });

  // Keep the original unless the result is meaningfully smaller.
  if (data.length > originalBytes * 0.9) continue;
  before += originalBytes;
  after += data.length;
  changed.push({ file: relative(media, file), from: `${meta.width}x${meta.height}`, to: `${info.width}x${info.height}`, beforeKB: Math.round(originalBytes / 1024), afterKB: Math.round(data.length / 1024) });
  if (!dryRun) {
    const temp = `${file}.tmp`;
    writeFileSync(temp, data);
    renameSync(temp, file);
  }
}

if (changed.length) console.table(changed);
console.log(`${dryRun ? "[dry run] " : ""}optimized ${changed.length} JPEGs: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
if (changed.length && !dryRun) console.log("Run `npm run photo-sizes` next so the photo grid keeps accurate image dimensions.");
