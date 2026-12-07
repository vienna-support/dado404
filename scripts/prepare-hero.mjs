/**
 * Builds the two pre-rendered hero assets from the original artworks:
 *   src/assets/hero/hero-desktop.webp
 *   src/assets/hero/hero-mobile.webp
 *   src/assets/hero/manifest.json   (intrinsic sizes, used for layout)
 *
 * Style: a full pixel mosaic. Every cell of BLOCK × BLOCK source pixels becomes
 * one pixel of the asset; the page enlarges it with nearest-neighbour scaling
 * and draws the thin gaps between squares with a CSS mask (HeroArtwork.tsx).
 *   - colour = the cell's average colour, averaged in linear light (no darkening),
 *     so tones, the sepia cast and the orange specks are kept; no contrast,
 *     threshold or sharpening is applied
 *   - near-black background cells become transparent, following the silhouettes
 *   - towards the cut edges of the frame (sides, bottom), cells drop out at
 *     random: the picture ends in pixels, never on a straight line
 * Colour is solved against the page black (#080808), so a cell looks on the
 * page exactly as its average colour.
 *
 * Usage:
 *   npm run hero                               rebuild from art/source/hero-{desktop,mobile}.png
 *   npm run hero -- <desktop> <mobile>         new originals (copied into art/source/ first)
 *   options: --block-desktop 7 --block-mobile 8   cell size in source pixels
 *            --photo                               no mosaic: the original art + alpha only
 */
import sharp from 'sharp';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const PAGE = 8; // #080808
const BLACK_LO = 7; // ≤ this (max channel): background
const BLACK_HI = 30; // ≥ this: fully opaque
const EDGE = { side: 0.07, bottom: 0.24, top: 0.03 }; // dropout zones, fraction of the frame

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const photo = args.includes('--photo');
const files = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--block')));
const blocks = { 'hero-desktop': opt('--block-desktop', 7), 'hero-mobile': opt('--block-mobile', 8) };

const root = new URL('../', import.meta.url);
const srcDir = new URL('art/source/', root);
const outDir = new URL('src/assets/hero/', root);
await mkdir(srcDir, { recursive: true });
await mkdir(outDir, { recursive: true });
if (files.length === 2) {
  await copyFile(files[0], new URL('hero-desktop.png', srcDir));
  await copyFile(files[1], new URL('hero-mobile.png', srcDir));
} else if (files.length) {
  console.error('Pass both images (desktop, mobile), or none to rebuild from art/source/.');
  process.exit(1);
}

const manifestUrl = new URL('manifest.json', outDir);
const manifest = existsSync(manifestUrl) ? JSON.parse(await readFile(manifestUrl, 'utf8')) : {};

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const toLin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (l) => 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055);
const solve = (c, a) => Math.round(Math.min(255, Math.max(0, (c - PAGE * (1 - a)) / a)));

// Deterministic per-cell randomness: the dissolve is identical on every build.
const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

async function build(name) {
  const input = new URL(`${name}.png`, srcDir).pathname;
  if (!existsSync(input)) {
    console.error(`✗ missing dependency: art/source/${name}.png`);
    return;
  }
  const { data, info } = await sharp(input).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const edgeAlpha = (x, y) =>
    smooth(0, EDGE.side * w, Math.min(x, w - 1 - x)) * smooth(0, EDGE.bottom * h, h - 1 - y) * smooth(0, EDGE.top * h, y);

  let out;
  let ow = w;
  let oh = h;
  if (photo) {
    out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 3;
        const a = smooth(BLACK_LO, BLACK_HI, Math.max(data[i], data[i + 1], data[i + 2])) * edgeAlpha(x, y);
        if (a <= 0.004) continue;
        const o = (y * w + x) * 4;
        out[o] = solve(data[i], a);
        out[o + 1] = solve(data[i + 1], a);
        out[o + 2] = solve(data[i + 2], a);
        out[o + 3] = Math.round(a * 255);
      }
  } else {
    // One output pixel per cell: the browser enlarges it with nearest-neighbour
    // (image-rendering: pixelated), so the squares stay exact at any display size.
    // The frame is trimmed (centred, < 1 cell) to a whole number of cells.
    const B = blocks[name];
    const cols = Math.floor(w / B);
    const rows = Math.floor(h / B);
    const ox = Math.floor((w - cols * B) / 2);
    const oy = Math.floor((h - rows * B) / 2);
    ow = cols;
    oh = rows;
    out = Buffer.alloc(cols * rows * 4);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = ox + c * B, y0 = oy + r * B;
        let lr = 0, lg = 0, lb = 0, cov = 0;
        for (let y = y0; y < y0 + B; y++)
          for (let x = x0; x < x0 + B; x++) {
            const i = (y * w + x) * 3;
            lr += toLin(data[i]);
            lg += toLin(data[i + 1]);
            lb += toLin(data[i + 2]);
            cov += smooth(BLACK_LO, BLACK_HI, Math.max(data[i], data[i + 1], data[i + 2]));
          }
        const n = B * B;
        // Edge dissolve: cells drop out at random as the frame edge nears; survivors stay solid.
        const e = edgeAlpha(x0 + B / 2, y0 + B / 2);
        if (hash(c, r) > Math.pow(e, 0.8)) continue;
        const a = Math.min(1, cov / n) * Math.max(0.55, e);
        if (a < 0.06) continue;
        const o = (r * cols + c) * 4;
        out[o] = solve(toSrgb(lr / n), a);
        out[o + 1] = solve(toSrgb(lg / n), a);
        out[o + 2] = solve(toSrgb(lb / n), a);
        out[o + 3] = Math.round(a * 255);
      }
    }
    manifest[name] = { width: cols * B, height: rows * B, offsetX: ox, offsetY: oy, cols, rows, cell: B };
  }

  const file = new URL(`${name}.webp`, outDir).pathname;
  await sharp(out, { raw: { width: ow, height: oh, channels: 4 } })
    .webp(photo ? { quality: 86, alphaQuality: 90, effort: 6, smartSubsample: true } : { lossless: true, effort: 6 })
    .toFile(file);
  // Layout uses source-pixel sizes: they carry the aspect ratio and match the art-direction coordinates.
  if (photo) manifest[name] = { width: w, height: h, offsetX: 0, offsetY: 0, cols: 0, rows: 0, cell: 0 };
  console.log(`✓ ${name}.webp  ${photo ? `photo, ${ow}×${oh}` : `pixel mosaic: ${ow}×${oh} cells of ${blocks[name]} source px`}`);
}

await build('hero-desktop');
await build('hero-mobile');
await writeFile(manifestUrl, JSON.stringify(manifest, null, 2) + '\n');
