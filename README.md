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
- tag `shadow-generation-2`: Shadow Generation 2.0.
- `black-screen`: The Black Screen refinement (this version), awaiting approval; `main` and the tags stay untouched.

## Artwork

The hero uses one asset, the **tall group composition** of fictional Tunisian children and teens: `art/source/group.png` (941 × 1672), on desktop and on mobile. `art/source/group-landscape.png` is the earlier landscape version. It is kept for reference and not built.

**Missing asset: a higher-resolution version of the same artwork, ≥ 2000 px wide.** Desktop shows it at 500–1230 CSS px wide, and at up to about 2500 device px on 2× screens. The 941 px source is upscaled there, and its fine texture softens on large and retina screens. Replace `art/source/group.png` and run `npm run art`. If the composition changes, also update the face boxes in `src/content/artDirection.ts`.

`npm run art` does sRGB conversion, downscaling to responsive widths (never upscaling) and AVIF/WebP encoding. Nothing else: no tone curve, contrast, halftone, pixelation or alpha.

## Layers

| layer | file | technique |
|---|---|---|
| ShadowBackground | `ShadowBackground.tsx` | Absolute black (#050505), shadow pools on the typography side, a very fine halftone texture in the dark half only. CSS. |
| HeroArtwork | `HeroArtwork.tsx` | `<picture>` with AVIF/WebP `srcset` at its intrinsic ratio (never stretched). Desktop: about 1.5 screens tall, heads about 9 % from the top, the bottom sinking below the fold, fitted before the measured text column (about 60–65 % of the width). CSS masks keep every edge seamless. A drifting, directional shade turns the side towards the text and the floor into shadow. |
| ShadowLighting (RevealInteraction) | `ShadowLighting.tsx`, `src/lib/reveal.ts` | **THE REVEAL.** An invisible light field, a coarse grid that the light writes into and that fades back to darkness over about 2 s. Where the light passes, hidden expressions become readable, a fine shadow texture and the pixels surface, and the fragments react. There is no visible spotlight shape and the cursor is untouched. Desktop with a mouse and the toggle on: the light follows the pointer. Otherwise it drifts slowly through the artwork and the dark centre. Mobile: the same drift, and a tap leaves a brief reveal (passive listener, scrolling never blocked, no motion permission). A whisper-level lit window (brightness 1.1) gives the faces depth without over-lighting them. |
| PixelEnvironment | `PixelEnvironment.tsx` | Two canvases. **Static** (drawn once per layout): square clusters on a fine pitch, gathered by noise into organic fragments. They are orange-heavy at the group's left edge and sparse at the hair line and where the group sinks. A **bridge** of sparse fragments runs from the artwork's edge across the centre and thins out before the title, so the page reads as one composition, not two columns. Soft-edged halftone dots sit in the dark. **Hidden texture:** a fine shadow halftone, drawn only inside the reveal field. It never covers the body of the artwork (no double halftone), a face or the text. **Live:** squares twinkle, some detach and drift (outward from the edge, or along the bridge, fading before the text), revealed cells glow, fragments gather around an emerging echo and a leaving echo turns into squares. Large areas stay fully dark. |
| ShadowEchoes (Digital Echoes) | `ShadowEchoes.tsx` | The 25 expressions as real Arabic HTML text, in predefined composition zones, with collision checks against faces, title, text, brand and each other, and never clipped. Short expressions never break onto two lines. **Visible echoes:** 3–4 at once on desktop and 1–2 on mobile, gray or warm white with at most one orange. Each emerges, stays readable for 5–8 s, then sinks into shadow or dissolves into pixels. **Deep echoes:** 3 on desktop and 1 on mobile, almost invisible until the reveal field uncovers them, and swapped only while unseen. |
| HeroTypography + MinimalNavigation | `Hero.tsx`, `MinimalNavigation.tsx` | Title (warm white / orange), statement with a small orange line, supporting line, narrative. Brand at the top right. At the top left, "حرّك الضوء" is a real toggle button (`aria-pressed`, mouse devices only) that switches between pointer-following and the autonomous light. |

Shared state (`src/lib/stage.ts`) carries the frame, face boxes, light and echo bursts between layers without React re-renders.

**Entrance:**
- 0–0.5 s: the title, statement and group are already there, and the first fragments appear.
- 0.5–1.3 s: the clusters and shadows deepen.
- From 1.2 s: echoes begin and the light wakes.
- Then a calm ambient state.

No loading screen. All text is in the DOM from the first paint and is not delayed by animation.

## Effect switches

`src/config/effects.ts` holds one flag per effect: `revealField`, `deepEchoes`, `revealTexture`, `touchReveal`, `pixelBridge`, `echoAura`, `litWindow` and `shadowDrift`. Set one to `false` and rebuild to compare or roll it back. With all of them off, the page falls back to the 2.0 behaviour (tested at 1440 × 900 and 390 × 844).

**Layout:**
- **Desktop:** the artwork is fitted against the *measured* edge of the text column, so the subject ends before the type at every width.
- **Mobile:** brand → portrait → transition → title → statement → support → narrative. The last face ends above 52 % of the screen height. The text never starts above it: on short screens the page grows instead of overlapping.

## Accessibility and performance
- `lang="ar-TN" dir="rtl"`, real text, Arabic alt text for the artwork. The echoes are decorative (`aria-hidden`).
- `prefers-reduced-motion`: a complete static composition, with no loops and no echoes.
- Animation loops pause off screen and in hidden tabs. DPR is capped at 2. No layout shift by construction (the artwork is absolutely positioned).
