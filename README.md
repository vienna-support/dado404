# التطبيقة السوداء: Shadow Generation

A single-screen Tunisian digital experience: *one face, an entire generation, between light and darkness.*
It's in Tunisian Arabic, RTL.

**Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, Framer Motion, Canvas 2D (particles only).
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
- `shadow-generation`: this concept.

## Artwork: missing dependency

The concept calls for **one monumental portrait** of a fictional young Tunisian person. **It has not been delivered yet.**
Until it is, the hero runs on the approved **group artwork** (`art/source/hero-*.png`), shown unprocessed and labelled as interim (`npm run art` warns, the dev console notes it).

To install the portrait, add these files and run `npm run art`. The site switches to them automatically:

```
art/source/portrait-desktop.(png|jpg|webp)   landscape; the head left of centre, ≥ 2880 px wide
art/source/portrait-mobile.(png|jpg|webp)    portrait; the face in the upper half, ≥ 1080 px wide
```
Background near-black (≈ #050505). Natural anatomy, one side of the face in shadow, its own fine texture already applied (the site never adds halftone or pixelation to the image).
Then check `artDirection.portrait` in `src/content/artDirection.ts` (face boxes, subject, masks) and `artwork.label` in `copy.ts`.

`npm run art` does sRGB conversion, downscaling to responsive widths (never upscaling) and AVIF/WebP encoding. Nothing else: no tone curve, contrast, halftone, pixelation or alpha.

## Layers

| layer | file | technique |
|---|---|---|
| ShadowBackground | `ShadowBackground.tsx` | Absolute black (#050505), shadow pools on the typography side, a very fine halftone texture in the dark half only. CSS. |
| HeroArtwork | `HeroArtwork.tsx` | `<picture>` with AVIF/WebP `srcset` at its intrinsic ratio (never stretched). Organic CSS masks: the image emerges from black with no visible edge. A drifting, edgeless shade layer keeps one side in shadow. |
| ShadowLighting | `ShadowLighting.tsx` | The light. Desktop: it eases towards the mouse. Touch or idle: a slow autonomous path over the faces. It moves a soft "lit window" onto a brighter copy of the image (transforms only), reveals nearby echoes (opacity only) and informs the particles. |
| PixelParticles | `PixelParticles.tsx` | Canvas. Fine round halftone dots plus small squares in mixed sizes (bone / gray / orange accents), clustered with noise on the dissolving edges, never inside a face box. Brighter near the light, nudged by the mouse. Batched fills. |
| ShadowEchoes | `ShadowEchoes.tsx` | The 25 expressions as real Arabic HTML text. 2–3 at once in varied sizes and opacities. Each emerges from darkness, stays readable, then sinks into shadow or dissolves into pixels (its glyphs are handed to the particle layer). Never over the text or a face. |
| Typography + navigation | `Hero.tsx`, `MinimalNavigation.tsx` | Title (warm white / orange), statement, supporting line and the editorial narrative. Brand-only navigation and a minimal "حرّك الضوء" hint on mouse devices. |

Shared state (`src/lib/stage.ts`) carries the frame, face boxes, light and echo bursts between layers without React re-renders.

**Entrance:** environment → portrait emerges → fragments → title → statement → echoes. All text is in the DOM from the first paint.

**Layout:**
- **Desktop:** the artwork is fitted against the *measured* edge of the text column, so the subject ends before the type at every width.
- **Mobile:** independently sized, so the last face ends above 52 % of the height and the headline sits in the darkened lower part.

## Accessibility and performance
- `lang="ar-TN" dir="rtl"`, real text, Arabic alt text for the artwork. The echoes are decorative (`aria-hidden`).
- `prefers-reduced-motion`: a complete static composition, with no loops and no echoes.
- Animation loops pause off screen and in hidden tabs. DPR is capped at 2. No layout shift by construction (the artwork is absolutely positioned).
