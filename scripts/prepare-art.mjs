/**
 * Builds the responsive hero artwork from art/source/group.(png|jpg|webp):
 * the tall group composition of fictional Tunisian children and teens, used
 * on desktop and on mobile (art/source/group-landscape.png is the earlier
 * landscape version, kept for reference and not built).
 *
 * Processing is limited to sRGB conversion, downscaling to a few widths
 * (never upscaling) and AVIF/WebP encoding. No tone curve, contrast,
 * halftone, pixelation or alpha is applied: the integration with the
 * darkness is done on the page with CSS masks, and the artwork already
 * carries its own texture.
 *
 * Desktop shows the artwork at up to ≈1250 CSS px wide (≈2500 device px on a
 * 2× screen): a source narrower than 2000 px is reported, because it is
 * upscaled there.
 *
 * Usage: npm run art
 * Output: src/assets/hero/group-{width}.{avif,webp} + manifest.json
 */
import sharp from 'sharp';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const srcDir = new URL('art/source/', root);
const outDir = new URL('src/assets/hero/', root);
const WIDTHS = [480, 720, 1080, 1440, 2048, 2560];
const WANTED = 2000;

const files = existsSync(srcDir) ? await readdir(srcDir) : [];
const hit = files.find((f) => /^group\.(png|jpe?g|webp|tiff?)$/i.test(f));
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const manifest = {};

if (!hit) {
  console.error('✗ missing dependency: art/source/group.(png|jpg|webp)');
} else {
  const input = new URL(hit, srcDir).pathname;
  const meta = await sharp(input).metadata();
  const widths = [...new Set(WIDTHS.filter((w) => w < meta.width).concat(meta.width))].sort((a, b) => a - b);
  for (const w of widths) {
    const base = sharp(input).toColourspace('srgb').resize({ width: w, kernel: 'lanczos3', withoutEnlargement: true });
    await base.clone().avif({ quality: 62, effort: 6 }).toFile(new URL(`group-${w}.avif`, outDir).pathname);
    await base.clone().webp({ quality: 84, effort: 6 }).toFile(new URL(`group-${w}.webp`, outDir).pathname);
  }
  manifest.group = { width: meta.width, height: meta.height, widths };
  console.log(`✓ group ${meta.width}×${meta.height} → ${widths.join(', ')} w (avif + webp)`);
  if (meta.width < WANTED)
    console.warn(`! source is ${meta.width} px wide: desktop upscales it; a ≥${WANTED} px version of the same artwork is needed for sharp large and 2× screens`);
}

await writeFile(new URL('manifest.json', outDir), JSON.stringify(manifest, null, 2) + '\n');
