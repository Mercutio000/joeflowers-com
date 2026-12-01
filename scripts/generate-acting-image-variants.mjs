import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import sharp from "sharp";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const mediaRoot = join(projectRoot, "public/media");
const outputDirectory = join(projectRoot, "public/media/acting-responsive");
const configPath = join(projectRoot, "src/content/acting-image-sources.json");
const manifestPath = join(projectRoot, "src/content/acting-image-variants.json");
const config = JSON.parse(readFileSync(configPath, "utf8"));
const manifest = {};
let originalBytes = 0;
let generatedBytes = 0;
let generatedCount = 0;
mkdirSync(outputDirectory, { recursive: true });

for (const image of config.sources) {
  const inputPath = resolve(mediaRoot, image.source);
  const metadata = await sharp(inputPath).metadata();
  const sourceWidth = (metadata.orientation ?? 1) >= 5 ? metadata.height : metadata.width;
  const widths = new Set(image.widths.filter((width) => width < sourceWidth));
  if (sourceWidth > Math.min(...image.widths) && sourceWidth < Math.max(...image.widths)) widths.add(sourceWidth);
  const inputBytes = readFileSync(inputPath).byteLength;
  const variants = [];
  let imageVariantBytes = 0;

  for (const targetWidth of [...widths].sort((a, b) => a - b)) {
    const { data, info } = await sharp(inputPath)
      .rotate()
      .resize({ width: targetWidth, withoutEnlargement: true })
      .webp({ quality: image.quality, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    const outputFile = `${image.id}-${info.width}.webp`;
    const outputPath = join(outputDirectory, outputFile);
    writeFileSync(outputPath, data);
    variants.push({ src: `${config.outputDirectory}/${outputFile}`, width: info.width });
    imageVariantBytes += data.byteLength;
  }

  if (imageVariantBytes > inputBytes * 1.5) {
    for (const variant of variants) {
      const { unlinkSync } = await import("node:fs");
      unlinkSync(join(outputDirectory, variant.src.split("/").pop()));
    }
    continue;
  }

  manifest[image.key ?? image.source] = { sizes: image.sizes, variants };
  originalBytes += inputBytes;
  generatedBytes += imageVariantBytes;
  generatedCount += variants.length;
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Generated ${generatedCount} responsive WebP variants for ${Object.keys(manifest).length} source images.`);
console.log(`Variant files total ${(generatedBytes / 1024).toFixed(0)} KB; their originals total ${(originalBytes / 1024).toFixed(0)} KB.`);
console.log(`Updated ${manifestPath}`);
