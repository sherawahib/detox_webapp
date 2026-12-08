import sharp from "sharp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { mkdir } from "fs/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const source = join(root, "mobile/assets/health-challenge-logo.png");
const outDir = join(root, "mobile/assets");
const webAppDir = join(root, "src/app");
/** App icon background — matches Health Challenge Test theme */
const ICON_BG = { r: 15, g: 39, b: 68 }; // #0f2744

await mkdir(outDir, { recursive: true });

const logo = await sharp(source).ensureAlpha().trim({ threshold: 10 }).png().toBuffer();
const meta = await sharp(logo).metadata();
const maxDim = Math.max(meta.width ?? 1, meta.height ?? 1);

async function writeIcon(name, size, paddingRatio = 0.12, outputDir = outDir) {
  const pad = Math.round(size * paddingRatio);
  const inner = size - pad * 2;
  const scale = inner / maxDim;
  const w = Math.round((meta.width ?? 1) * scale);
  const h = Math.round((meta.height ?? 1) * scale);

  const resized = await sharp(logo).resize(w, h, { fit: "inside" }).png().toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { ...ICON_BG, alpha: 1 },
    },
  })
    .composite([{ input: resized, gravity: "centre" }])
    .png()
    .toFile(join(outputDir, name));

  console.log(`✓ ${name} (${size}×${size})`);
}

async function writeSplash(name, width, height) {
  const logoSize = Math.round(Math.min(width, height) * 0.35);
  const scale = logoSize / maxDim;
  const w = Math.round((meta.width ?? 1) * scale);
  const h = Math.round((meta.height ?? 1) * scale);
  const resized = await sharp(logo).resize(w, h, { fit: "inside" }).png().toBuffer();

  await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { ...ICON_BG, alpha: 1 },
    },
  })
    .composite([{ input: resized, gravity: "centre" }])
    .png()
    .toFile(join(outDir, name));

  console.log(`✓ ${name} (${width}×${height})`);
}

await writeIcon("icon.png", 1024);
await writeIcon("adaptive-icon.png", 1024, 0.18);
await writeSplash("splash-icon.png", 1284, 2778);

await mkdir(webAppDir, { recursive: true });
await writeIcon("icon.png", 512, 0.12, webAppDir);
await writeIcon("apple-icon.png", 180, 0.12, webAppDir);

console.log("\nMobile assets written to mobile/assets/");
console.log("Web favicon/app icons written to src/app/");
