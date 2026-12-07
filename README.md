# التطبيقة السوداء

A Tunisian digital storytelling landing page about the Tunisian TikTok scene: a generation slowly breaking up into pixels.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Canvas 2D. Fonts are self-hosted with Fontsource: Noto Kufi Arabic for display text, IBM Plex Sans Arabic for body text.

```bash
npm install
npm run dev        # local development
npm run build      # type-check + production build to dist/
npm run preview    # serve the build
```

## Structure

```
src/
  content/copy.ts            All Tunisian-Arabic copy, the artwork's alt text and the 25 expressions
  content/heroArt.ts         Art direction for the two hero assets: protected face boxes + group box
  components/
    PixelField.tsx           Layer 1: fixed canvas, a barely visible pixel grid on deep black
    HeroArtwork.tsx          Layer 2: the pre-rendered artwork as an <img>, intrinsic aspect ratio
    HeroParticles.tsx        Layer 3: lightweight canvas overlay of orange / gray / white pixels
    Expressions.tsx          Layer 4: the expressions as real Arabic HTML text
    Hero.tsx                 Layer 5: brand typography (desktop: art left, type right; mobile: art top, type below)
    MedinaSkyline.tsx        Pure-SVG medina, a low faint horizon
    Manifesto.tsx / Voices.tsx / Closing.tsx
    SiteHeader.tsx           Header + full-screen menu (Esc to close, focus handling, scroll lock)
    PixelDivider.tsx, PixelMark.tsx, Eyebrow.tsx, Reveal.tsx
  hooks/                     useAnimationLoop (pauses offscreen / hidden tab), useElementSize, useMediaQuery
  lib/                       palette, seeded PRNG + value noise, canvas helpers
  assets/hero/               hero-desktop.webp, hero-mobile.webp, manifest.json
scripts/prepare-hero.mjs     Builds the two pixel-mosaic hero assets from art/source/
art/source/                  The original artworks (not bundled)
docs/ARTWORK_BRIEF.md        Specs for the hero assets
```

## Hero artwork

The hero is a **pre-rendered pixel mosaic** of the art-directed originals in `art/source/`. No face or body is generated in code, and nothing is thresholded or contrast-processed, either at build time or at runtime. Canvas is used only for the supplementary particles.

**Build** (`npm run hero`, or `npm run hero -- <desktop> <mobile>` for new originals):
- every cell of N × N source pixels (desktop 7, mobile 8: `--block-desktop`, `--block-mobile`) becomes one pixel of the asset. Its colour is the cell average in linear light, so tones, the sepia cast and the orange specks are kept;
- near-black background cells become transparent. Towards the cut edges of the frame (sides, bottom), cells drop out at random (deterministic), so the art ends in pixels, never on a straight line;
- colour is solved against the page black (#080808);
- output: `hero-desktop.webp` (238 × 134 cells, ~39 KB) and `hero-mobile.webp` (117 × 209 cells, ~29 KB), lossless, plus `manifest.json` (cell grid, trimmed frame size, offset);
- `--photo` builds the unpixelated version instead (original art + alpha).

**Display** (`HeroArtwork.tsx`): the asset is enlarged with `image-rendering: pixelated`. Its display size is snapped to a whole number of **device** pixels per cell, so every square is identical, nothing is stretched, and there's no moiré. A CSS mask tiled to the exact cell size cuts a 1-device-pixel gap between squares (12 % of the cell for large cells). Desktop: left edge, ≤ 72 % width / 1360 px / 88 % height, centred vertically. Mobile: centred at the top, ≤ 47 % of the viewport height.

If an asset is missing, the build still succeeds, the hero shows typography only, and the dev console reports the missing dependency.

The face and group boxes in `src/content/heroArt.ts` are in source pixels of the originals. Update them, and `artwork.label` in `copy.ts`, if the composition changes.

**Particles** (`HeroParticles.tsx`): 60 (desktop) / 26 (mobile) square pixels in bone, orange and #777. They are emitted mostly from the group's left and lower rim, clustered with value noise (so there is no even border), and drift slowly outward. They never spawn inside a face box, and any particle heading into one fades out first. Pointer repulsion is subtle.

**Expressions** (`Expressions.tsx`): real text in the display face. Two (mobile) or three (desktop) are visible, each at a different stage: they reveal right to left, hold, drift a few pixels and fade, over 9.5 s. Opacity is 0.24 (bone) or 0.42 (orange, about 1 in 5). Placement avoids the header, the bottom strip, the other expressions and every `[data-pixel-avoid]` element: headline, band, support line, scroll cue and the artwork group.

## Accessibility and performance

- `lang="ar-TN" dir="rtl"`, semantic landmarks, skip link; the hero image has Arabic alt text.
- The background expressions and the marquee are decorative (`aria-hidden`). The expressions are also in a screen-reader list.
- `prefers-reduced-motion`: the canvases draw one static frame, the expressions are not shown, CSS loops stop, and Framer Motion drops transforms.
- The motion is deliberately calm: no light effects, glow or film grain. Background expressions fade in and out with a slow drift and no frames.
- Canvas loops pause when off screen or when the tab is hidden. Device pixel ratio is capped and particles are drawn in colour batches.
- If the hero image fails to load, the hero falls back to typography only.
