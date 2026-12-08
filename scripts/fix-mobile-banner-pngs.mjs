import sharp from "sharp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { renameSync, unlinkSync } from "fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const assets = join(root, "mobile/assets");
const files = ["dashboard-hero.png", "welcome-bg.png"];

for (const name of files) {
  const path = join(assets, name);
  const tmp = join(assets, `${name}.fixed.png`);
  const image = sharp(path).rotate();
  const meta = await image.metadata();
  const width = meta.width ?? 1920;
  const maxWidth = 1920;

  let pipeline = image;
  if (width > maxWidth) {
    pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
  }

  await pipeline.png({ compressionLevel: 9, palette: false }).toFile(tmp);
  try {
    unlinkSync(path);
  } catch {
    /* ignore */
  }
  renameSync(tmp, path);
  const out = await sharp(path).metadata();
  console.log(`Fixed ${name}: ${out.width}x${out.height} ${out.format}`);
}
