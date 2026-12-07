# التطبيقة السوداء: Shadow Generation

A single-screen Tunisian digital experience: *one face, an entire generation, between light and darkness.*
It's in Tunisian Arabic, RTL.

**Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, Framer Motion, Canvas 2D (pixel environment only).
Fonts are self-hosted with Fontsource: Noto Kufi Arabic (display) and IBM Plex Sans Arabic (text).

```bash
npm install
npm run art        # build the responsive hero images from art/source/
npm run dev
npm run build      # type-check + production build
npm run typecheck
```
No linter is configured in this project.

## Versions
- `main`, tag `approved-pixel-mosaic`: the previously approved version, kept intact.
- tag `shadow-generation-1`: the first Shadow Generation pass.
- `shadow-generation`: this concept (Shadow Generation 2.0).

## Artwork

The hero uses one asset, the **tall group composition** of fictional Tunisian children and teens: `art/source/group.png` (941 × 1672), on desktop and on mobile. `art/source/group-landscape.png` is the earlier landscape version. It is kept for reference and not built.

**Missing asset: a higher-resolution version of the same artwork, ≥ 2000 px wide.** Desktop shows it at 500–1230 CSS px wide, and at up to about 2500 device px on 2× screens. The 941 px source is upscaled there, and its fine texture softens on large and retina screens. Replace `art/source/group.png` and run `npm run art`. If the composition changes, also update the face boxes in `src/content/artDirection.ts`.

`npm run art` does sRGB conversion, downscaling to responsive widths (never upscaling) and AVIF/WebP encoding. Nothing else: no tone curve, contrast, halftone, pixelation or alpha.

## Layers

| layer | file | technique |
|---|---|---|
| ShadowBackground | `ShadowBackground.tsx` | Absolute black (#050505), shadow pools on the typography side, a very fine halftone texture in the dark half only. CSS. |
| HeroArtwork | `HeroArtwork.tsx` | `<picture>` with AVIF/WebP `srcset` at its intrinsic ratio (never stretched). Desktop: about 1.5 screens tall, heads about 9 % from the top, the bottom sinking below the fold, fitted before the measured text column (about 60–65 % of the width). CSS masks keep every edge seamless. A drifting, directional shade turns the side towards the text and the floor into shadow. |
| ShadowLighting | `ShadowLighting.tsx` | The light. Desktop with a mouse and the toggle on: eases towards the pointer. Otherwise: a slow autonomous path over the group. It moves a soft "lit window" onto a slightly brighter copy of the image (brightness 1.22, transforms only), reveals nearby and hidden echoes (opacity only) and lights the pixel environment. |
| PixelEnvironment | `PixelEnvironment.tsx` | Two canvases. **Static** (drawn once per layout): square clusters on a fine pitch, gathered by noise into organic fragments. They are dense and orange-heavy at the group's left edge, and sparse at the hair line, where the group sinks below the fold and at the transition to the text. Halftone dots with soft-edged zones sit in the dark around them. **Live:** some squares twinkle, others detach and drift away. Squares near the light glow. Fragments gather around an emerging echo, and a leaving echo turns into squares. Never inside a face box or over the text. The artwork itself is never redrawn. |
| ShadowEchoes | `ShadowEchoes.tsx` | The 25 expressions as real Arabic HTML text, placed in predefined composition zones: above the group, above the title, the gutter, the left edge, below the narrative. One per zone, with collision checks against faces, text and other echoes. 3–5 at once on desktop, 1–2 on mobile, gray or warm white with at most one orange, wrapping onto two lines in narrow zones. Each one emerges, stays readable for 5–8 s, then sinks into shadow or dissolves into pixels. One may wait hidden near the artwork until the light finds it. |
| HeroTypography + MinimalNavigation | `Hero.tsx`, `MinimalNavigation.tsx` | Title (warm white / orange), statement with a small orange line, supporting line, narrative. Brand at the top right. At the top left, "حرّك الضوء" is a real toggle button (`aria-pressed`, mouse devices only) that switches between pointer-following and the autonomous light. |

Shared state (`src/lib/stage.ts`) carries the frame, face boxes, light and echo bursts between layers without React re-renders.

**Entrance:** environment → group emerges → fragments → title → statement → echoes. All text is in the DOM from the first paint.

**Layout:**
- **Desktop:** the artwork is fitted against the *measured* edge of the text column, so the subject ends before the type at every width.
- **Mobile:** brand → portrait → transition → title → statement → support → narrative. The last face ends above 52 % of the screen height. The text never starts above it: on short screens the page grows instead of overlapping.

## Accessibility and performance
- `lang="ar-TN" dir="rtl"`, real text, Arabic alt text for the artwork. The echoes are decorative (`aria-hidden`).
- `prefers-reduced-motion`: a complete static composition, with no loops and no echoes.
- Animation loops pause off screen and in hidden tabs. DPR is capped at 2. No layout shift by construction (the artwork is absolutely positioned).
