# Artwork brief: hero assets

The hero shows **two finished artworks**, rendered at build time as a pixel mosaic (cell averages only: no threshold or contrast processing). The originals must already carry the tonal range and the art direction.

## Deliverables
| file | orientation | recommended size | current |
|---|---|---|---|
| `hero-desktop` | landscape 16:9 | ≥ 3344 × 1882 px | 1672 × 941 |
| `hero-mobile`  | portrait 9:16  | ≥ 1882 × 3344 px | 941 × 1672 |

- PNG or lossless/high-quality WebP, sRGB. Either supply true transparency, or put the art on near-black (≤ #0A0A0A) and let `npm run hero` derive the alpha.
- They are independent compositions, not crops of one another.
- No text, logos, watermarks, app or brand marks, or play buttons.

## Composition
- **Desktop:** the group occupies the left ~75 % of the frame. The right ~25 % stays empty black, because the headline sits there. Faces stay clear of the frame edges. The dissolve (pixels, orange specks) leaves mostly from the left and bottom.
- **Mobile:** at least three recognisable faces in the **upper 55 %**. The lower part dissolves into black, because the headline sits on it.
- Natural facial proportions, preserved grayscale detail, and soft organic edges that fall away into black.

## Ethics
These are minors in a story about online exploitation. Use generated images, or images with documented model releases and parental consent. Never use scraped photographs of real children.

## Installing
```bash
npm run hero -- path/to/desktop.png path/to/mobile.png    # copies them to art/source/ and builds
npm run hero                                              # rebuild from art/source/
```
Then:
1. Update the face and group boxes in `src/content/heroArt.ts`, in source pixels.
2. Update `artwork.label` in `src/content/copy.ts`.
3. Check the hero at 1920, 1440, 1280, 768, 430, 390 and 360 px wide.
