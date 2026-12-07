import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import manifest from '../assets/hero/manifest.json';
import { artDirection, type ArtKind, type Box, type Layout } from '../content/artDirection';
import { stage, stageChanged, type Rect } from '../lib/stage';

/*
 * The artwork layer. The asset is shown as an optimised responsive image,
 * exactly as delivered: no canvas resampling, no runtime tone processing.
 * Darkness is built around it with non-destructive CSS:
 *   - an organic mask, so the picture emerges from black with no visible edge
 *   - a slowly drifting shade layer (one side in shadow, depth at the cut edges)
 *   - a "lit window": a soft circular view onto a brighter copy of the same
 *     image, moved by <ShadowLighting/> with transforms only (no repaints)
 */
type Meta = { kind: ArtKind; width: number; height: number; widths: number[] };
const META = manifest as Partial<Record<Layout, Meta>>;
const files = import.meta.glob<string>('../assets/hero/*.{avif,webp}', { eager: true, query: '?url', import: 'default' });
const url = (layout: Layout, w: number, ext: 'avif' | 'webp') => files[`../assets/hero/${layout}-${w}.${ext}`];
const srcSet = (layout: Layout, ext: 'avif' | 'webp') =>
  META[layout]?.widths
    .map((w) => (url(layout, w, ext) ? `${url(layout, w, ext)} ${w}w` : ''))
    .filter(Boolean)
    .join(', ');

if (import.meta.env.DEV) {
  for (const layout of ['desktop', 'mobile'] as const) {
    if (!META[layout]) console.warn(`[hero] Missing dependency: no ${layout} artwork (art/source/portrait-${layout}.*). Run \`npm run art\`.`);
    else if (META[layout]!.kind !== 'portrait')
      console.info(`[hero] ${layout}: interim group artwork in use; art/source/portrait-${layout}.* not delivered yet.`);
  }
}

const toRect = ([x, y, w, h]: Box, f: Rect, pad = 0): Rect => ({
  x: f.x + x * f.w - pad,
  y: f.y + y * f.h - pad,
  w: w * f.w + pad * 2,
  h: h * f.h + pad * 2,
});

type Props = {
  layout: Layout;
  width: number;
  height: number;
  /** Desktop: x (hero px) where the text column begins; the subject stops before it. */
  textLeft: number;
  label: string;
  reduced: boolean;
};

export function HeroArtwork({ layout, width: W, height: H, textLeft, label, reduced }: Props) {
  const meta = META[layout];
  const dir = meta ? artDirection[meta.kind][layout] : null;
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [litSrc, setLitSrc] = useState<string>('');
  const imgRef = useRef<HTMLImageElement>(null);

  // Frame geometry (intrinsic ratio, never stretched).
  //   desktop: the subject spans `span` of the width, starting near the left edge, centred vertically
  //   mobile:  full width at the top, capped so the last face ends above 52 % of the height
  const frame = useMemo<Rect | null>(() => {
    if (!meta || !dir || W < 2 || H < 2) return null;
    const ratio = meta.width / meta.height;
    if (layout === 'desktop') {
      // The subject spans `span` of the width, but always ends a clear gap before the text column.
      const room = Math.min(W * dir.span, (textLeft > 0 ? textLeft : W) - W * 0.025 - Math.max(32, W * 0.02));
      const w = Math.min(room / dir.subject[2], H * 0.94 * ratio);
      const h = w / ratio;
      return { x: Math.round(W * 0.025 - dir.subject[0] * w), y: Math.round((H - h) / 2 + H * 0.02), w: Math.round(w), h: Math.round(h) };
    }
    const w = Math.min(W, ((H * 0.52) / dir.faceEnd) * ratio);
    const h = w / ratio;
    return { x: Math.round((W - w) / 2), y: 0, w: Math.round(w), h: Math.round(h) };
  }, [meta, dir, layout, W, H, textLeft]);

  const faces = useMemo(() => (frame && dir ? dir.faces.map((b) => toRect(b, frame, 10)) : []), [frame, dir]);

  // Publish to the other layers.
  useLayoutEffect(() => {
    if (!frame || !dir) return;
    stage.frame = frame;
    stage.faces = faces;
    stage.subject = toRect(dir.subject, frame);
    stage.dissolve = [...dir.dissolve];
    stageChanged();
  }, [frame, dir, faces]);

  const key = `${layout}:${meta?.width}`;
  if (!meta || !dir || !frame || failed === key) return null;
  const masked: CSSProperties = { maskImage: dir.mask, WebkitMaskImage: dir.mask, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' };
  const sizes = `${frame.w}px`;
  const fallback = url(layout, meta.widths[meta.widths.length - 1], 'webp');
  const ready = loaded === key;

  return (
    <div className="pointer-events-none absolute" style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
      {/* 1. The image, emerging from darkness. */}
      <motion.picture
        className="absolute inset-0 block"
        // Emerges from a dim presence (never fully invisible once loaded, so it counts as painted).
        initial={false}
        animate={{ opacity: ready ? 1 : 0.08 }}
        transition={{ duration: reduced ? 0 : 2.4, delay: reduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <source type="image/avif" srcSet={srcSet(layout, 'avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet(layout, 'webp')} sizes={sizes} />
        <img
          ref={imgRef}
          src={fallback}
          alt={label}
          width={meta.width}
          height={meta.height}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="block h-full w-full select-none"
          style={masked}
          onLoad={(e) => {
            setLoaded(key);
            setLitSrc(e.currentTarget.currentSrc);
          }}
          onError={() => setFailed(key)}
        />
      </motion.picture>

      {/* 2. The lit window: a brighter view of the same image, moved by ShadowLighting. */}
      {litSrc && !reduced && (
        <div
          data-light-window
          aria-hidden="true"
          className="absolute top-0 left-0 opacity-0 will-change-transform"
          style={{
            width: 'var(--light-size)',
            height: 'var(--light-size)',
            maskImage: 'radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.55) 32%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.55) 32%, transparent 68%)',
            // One soft disc; outside the window's box the mask leaves nothing visible.
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        >
          <div data-light-inner className="absolute top-0 left-0 will-change-transform" style={{ width: frame.w, height: frame.h }}>
            <img src={litSrc} alt="" draggable={false} className="block h-full w-full brightness-[1.45]" style={masked} />
          </div>
        </div>
      )}

      {/* 3. Darkness that conceals and reveals: drifts slowly, never covers the faces fully. */}
      <div
        aria-hidden="true"
        className="shadow-drift absolute -inset-[6%]"
        style={{
          background: dir.shade,
          // The darkness itself has no edges either.
          maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)',
        }}
      />

      {/* Protected faces: echoes keep out. */}
      {faces.map((f, i) => (
        <div key={i} data-echo-avoid data-face aria-hidden="true" className="absolute" style={{ left: f.x - frame.x, top: f.y - frame.y, width: f.w, height: f.h }} />
      ))}
    </div>
  );
}
