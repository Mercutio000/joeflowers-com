// Records the pixel size of every photo in public/media/original into src/content/photo-sizes.json,
// so the photo grid can reserve each image's space before it loads. Run after adding or replacing photos:
//   npm run photo-sizes
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const directory = fileURLToPath(new URL("../public/media/original", import.meta.url));
const output = fileURLToPath(new URL("../src/content/photo-sizes.json", import.meta.url));

const sizes = {};
for (const name of readdirSync(directory).sort()) {
  if (!/\.(jpe?g|png)$/i.test(name)) continue;
  const { width, height, orientation = 1 } = await sharp(`${directory}/${name}`).metadata();
  // EXIF orientations 5-8 display rotated a quarter turn, so the on-screen width and height swap.
  sizes[name] = orientation >= 5 ? [height, width] : [width, height];
}

writeFileSync(output, `${JSON.stringify(sizes, null, 2)}\n`);
console.log(`Wrote ${Object.keys(sizes).length} photo sizes to src/content/photo-sizes.json`);
