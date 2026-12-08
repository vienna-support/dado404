import { useLayoutEffect, useMemo, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import manifest from '../assets/hero/manifest.json';
import { group, shadow, type Box, type Layout } from '../content/artDirection';
import { effects } from '../config/effects';
import { stage, stageChanged, type Rect } from '../lib/stage';

/*
 * HeroArtwork: the group artwork, shown exactly as delivered (responsive
 * AVIF/WebP, intrinsic ratio, no canvas resampling or tone processing).
 * Darkness is built around it with non-destructive CSS:
 *   - an organic mask, so the picture emerges from black with no visible edge
 *   - a slowly drifting shade (directional: the side towards the text and the
 *     floor of the screen sink into shadow)
 *   - a "lit window": a soft disc onto a slightly brighter copy of the same
 *     image, moved by <ShadowLighting/> with transforms only (no repaints)
 */
type Meta = { width: number; height: number; widths: number[] };
const META = (manifest as { group?: Meta }).group;
const files = import.meta.glob<string>('../assets/hero/*.{avif,webp}', { eager: true, query: '?url', import: 'default' });
const url = (w: number, ext: 'avif' | 'webp') => files[`../assets/hero/group-${w}.${ext}`];
const srcSet = (ext: 'avif' | 'webp') =>
  META?.widths
    .map((w) => (url(w, ext) ? `${url(w, ext)} ${w}w` : ''))
    .filter(Boolean)
    .join(', ');

if (import.meta.env.DEV && !META) console.warn('[hero] Missing dependency: art/source/group.(png|jpg|webp). Run `npm run art`.');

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
  /** Height of the visible viewport (the hero may be taller on short phones). */
  viewHeight: number;
  /** Desktop: x (hero px) where the text column begins; the artwork stops before it. */
  textLeft: number;
  label: string;
  reduced: boolean;
  /** Mobile: y (hero px) where the last face ends; the text starts below it. */
  onFaceEnd?: (y: number) => void;
};

export function HeroArtwork({ layout, width: W, height: H, viewHeight, textLeft, label, reduced, onFaceEnd }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [litSrc, setLitSrc] = useState('');
  const VH = Math.min(H, viewHeight || H);

  // Frame geometry (intrinsic ratio, never stretched or cropped by CSS: the viewport cuts it).
  //   desktop: about 1.5 screens tall, heads near the top, bottom sinking below the fold;
  //            as wide as the space before the text column allows, centred in it
  //   mobile:  full width at the top, the last face ending above ≈52 % of the screen
  const frame = useMemo<Rect | null>(() => {
    if (!META || W < 2 || VH < 2) return null;
    const ratio = META.width / META.height;
    if (layout === 'desktop') {
      const left = Math.max(24, W * 0.03);
      const gap = Math.max(32, W * 0.022);
      const room = (textLeft > 0 ? textLeft : W * 0.62) - gap - left;
      const h = Math.min(VH * 1.52, room / ratio);
      const w = h * ratio;
      // Hair begins ≈9 % below the top: no empty band above the group.
      const y = VH * 0.09 - group.hairTop * h;
      return { x: Math.round(left + (room - w) / 2), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
    }
    const w = Math.min(W, ((VH * 0.52) / group.faceEnd) * ratio);
    return { x: Math.round((W - w) / 2), y: 0, w: Math.round(w), h: Math.round(w / ratio) };
  }, [layout, W, VH, textLeft]);

  const faces = useMemo(() => (frame ? group.faces.map((b) => toRect(b, frame, 10)) : []), [frame]);

  // Publish to the other layers.
  useLayoutEffect(() => {
    if (!frame) return;
    stage.frame = frame;
    stage.faces = faces;
    stage.subject = toRect(group.subject, frame);
    stage.layout = layout;
    stage.textLeft = layout === 'desktop' ? textLeft : 0;
    stageChanged();
    onFaceEnd?.(Math.max(...faces.map((f) => f.y + f.h)));
  }, [frame, faces, layout, textLeft, onFaceEnd]);

  const look = useMemo(() => {
    if (!frame) return null;
    if (layout === 'mobile') return shadow.mobile;
    return shadow.desktop((VH - frame.y) / frame.h);
  }, [frame, layout, VH]);

  if (!META || !frame || !look || failed) return null;
  const masked: CSSProperties = { maskImage: look.mask, WebkitMaskImage: look.mask, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' };
  const sizes = `${frame.w}px`;
  const fallback = url(META.widths[META.widths.length - 1], 'webp');
  const disc = 'radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.5) 34%, transparent 68%)';

  return (
    <div className="pointer-events-none absolute" style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
      {/* 1. The image, emerging from darkness (never fully invisible, so it counts as painted). */}
      <motion.picture
        className="absolute inset-0 block"
        initial={false}
        animate={{ opacity: loaded ? 1 : 0.08 }}
        transition={{ duration: reduced ? 0 : 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
        <img
          src={fallback}
          alt={label}
          width={META.width}
          height={META.height}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="block h-full w-full select-none"
          style={masked}
          onLoad={(e) => {
            setLoaded(true);
            setLitSrc(e.currentTarget.currentSrc);
          }}
          onError={() => setFailed(true)}
        />
      </motion.picture>

      {/* 2. The lit window: a gently brighter view of the same image, moved by ShadowLighting. */}
      {litSrc && !reduced && effects.litWindow && (
        <div
          data-light-window
          aria-hidden="true"
          className="absolute top-0 left-0 opacity-0 will-change-transform"
          style={{
            width: 'var(--light-size)',
            height: 'var(--light-size)',
            maskImage: disc,
            WebkitMaskImage: disc,
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        >
          <div data-light-inner className="absolute top-0 left-0 will-change-transform" style={{ width: frame.w, height: frame.h }}>
            <img src={litSrc} alt="" draggable={false} className="block h-full w-full brightness-[1.1] contrast-[1.04]" style={masked} />
          </div>
        </div>
      )}

      {/* 3. Darkness that conceals and reveals: drifts slowly, never covers the faces fully. */}
      <div
        aria-hidden="true"
        className={`${effects.shadowDrift ? 'shadow-drift ' : ''}absolute -inset-[4%]`}
        style={{
          background: look.shade,
          maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)',
        }}
      />

      {/* Protected faces: echoes keep out. */}
      {faces.map((f, i) => (
        <div key={i} data-echo-avoid data-face aria-hidden="true" className="absolute" style={{ left: f.x - frame.x, top: f.y - frame.y, width: f.w, height: f.h }} />
      ))}
    </div>
  );
}
