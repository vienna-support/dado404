/**
 * Builds the responsive hero artwork from the originals in art/source/.
 *
 *   art/source/portrait-desktop.(png|jpg|webp)   the Shadow Generation portrait   (preferred)
 *   art/source/portrait-mobile.(png|jpg|webp)
 *   art/source/hero-desktop.png                  approved group artwork          (interim)
 *   art/source/hero-mobile.png
 *
 * For each layout the portrait is used when present, otherwise the interim
 * group artwork; if neither exists the layout is reported as a missing
 * dependency and the site shows typography only.
 *
 * Processing is limited to sRGB conversion, downscaling to a few widths
 * (never upscaling) and AVIF/WebP encoding. No tone curve, contrast, halftone,
 * pixelation or alpha is applied: the integration with the darkness is done
 * on the page with CSS masks, and the artwork must already carry its own
 * texture (applying halftone twice is avoided by design).
 *
 * Usage: npm run art
 * Output: src/assets/hero/{layout}-{width}.{avif,webp} + manifest.json
 */
import sharp from 'sharp';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const srcDir = new URL('art/source/', root);
const outDir = new URL('src/assets/hero/', root);
const WIDTHS = { desktop: [960, 1440, 2048, 2880], mobile: [480, 720, 1080] };

const find = async (stem) => {
  if (!existsSync(srcDir)) return null;
  const files = await readdir(srcDir);
  const hit = files.find((f) => f.replace(/\.(png|jpe?g|webp|tiff?)$/i, '') === stem);
  return hit ? new URL(hit, srcDir).pathname : null;
};

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const manifest = {};

for (const layout of ['desktop', 'mobile']) {
  const portrait = await find(`portrait-${layout}`);
  const interim = await find(`hero-${layout}`);
  const input = portrait ?? interim;
  if (!portrait) console.warn(`! missing dependency: art/source/portrait-${layout}.(png|jpg|webp)${interim ? ' (using interim group artwork)' : ''}`);
  if (!input) {
    console.error(`✗ no artwork at all for ${layout}`);
    continue;
  }
  const meta = await sharp(input).metadata();
  const widths = [...new Set(WIDTHS[layout].filter((w) => w < meta.width).concat(meta.width))].sort((a, b) => a - b);
  for (const w of widths) {
    const base = sharp(input).toColourspace('srgb').resize({ width: w, kernel: 'lanczos3', withoutEnlargement: true });
    await base.clone().avif({ quality: 62, effort: 6 }).toFile(new URL(`${layout}-${w}.avif`, outDir).pathname);
    await base.clone().webp({ quality: 84, effort: 6 }).toFile(new URL(`${layout}-${w}.webp`, outDir).pathname);
  }
  manifest[layout] = { kind: portrait ? 'portrait' : 'group-interim', width: meta.width, height: meta.height, widths };
  console.log(`✓ ${layout}: ${portrait ? 'portrait' : 'INTERIM group artwork'} ${meta.width}×${meta.height} → ${widths.join(', ')} w (avif + webp)`);
}

await writeFile(new URL('manifest.json', outDir), JSON.stringify(manifest, null, 2) + '\n');
