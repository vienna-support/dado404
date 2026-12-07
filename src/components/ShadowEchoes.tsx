import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { shuffle } from '../lib/random';
import { emitEchoBurst, stage } from '../lib/stage';

/*
 * Shadow Echoes: the owner's Tunisian expressions as real Arabic text.
 *
 * They live in predefined composition zones (above the group, above the title,
 * in the gutter between artwork and text, at the left edge where the group
 * fragments, below the narrative), at most one per zone, never over a face,
 * the title or the editorial text ([data-echo-avoid]) and never over each
 * other. Desktop shows 3 to 5 at once, mobile 1 or 2, in several sizes, gray
 * or warm white, at most one orange.
 *
 * Each emerges from darkness (fragments gather around it), stays readable for
 * several seconds, then sinks back into shadow or dissolves into pixels (its
 * glyphs are handed to <PixelEnvironment/>). Some, near the artwork, stay
 * hidden in the dark until the light finds them: ShadowLighting sets each
 * wrapper's opacity from its distance to the light (compositor-only).
 *
 * Decorative: aria-hidden. Not shown with reduced motion.
 */
type Tone = 'gray' | 'white' | 'ember';
type Echo = {
  id: number;
  zone: string;
  lines: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  lineHeight: number;
  tone: Tone;
  alpha: number;
  hidden: boolean;
  exit: 'pixels' | 'shadow';
  out: boolean;
};
type Tier = { size: number; tone: Tone; alpha: number };
type Zone = { id: string; x: number; y: number; w: number; h: number; tiers: Tier[]; hideable: boolean };
type Box = { l: number; t: number; r: number; b: number };

const FAMILY = '"Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif';
const WEIGHT = 700;
const EMERGE = 2.6;
const TONE_CLASS: Record<Tone, string> = { gray: 'text-[#8f8d88]', white: 'text-bone', ember: 'text-ember' };

// Size × tone combinations: small ones are lighter and clearer, big ones recede.
const SMALL: Tier[] = [
  { size: 20, tone: 'white', alpha: 0.62 },
  { size: 22, tone: 'gray', alpha: 0.7 },
  { size: 24, tone: 'ember', alpha: 0.85 },
];
const MEDIUM: Tier[] = [
  { size: 28, tone: 'gray', alpha: 0.62 },
  { size: 30, tone: 'white', alpha: 0.48 },
  { size: 28, tone: 'ember', alpha: 0.82 },
];
const LARGE: Tier[] = [
  { size: 44, tone: 'gray', alpha: 0.42 },
  { size: 52, tone: 'gray', alpha: 0.34 },
];
const MOBILE: Tier[] = [
  { size: 16, tone: 'white', alpha: 0.55 },
  { size: 18, tone: 'gray', alpha: 0.7 },
  { size: 20, tone: 'ember', alpha: 0.82 },
  { size: 24, tone: 'gray', alpha: 0.5 },
];

const rel = (n: Element, base: DOMRect): Box => {
  const r = n.getBoundingClientRect();
  return { l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top };
};

/** Composition zones, from the current layout (artwork frame + measured text blocks). */
function zones(el: HTMLElement, W: number, H: number, compact: boolean, scale: number): Zone[] {
  const base = el.getBoundingClientRect();
  const F = stage.frame;
  const text = el.querySelector('[data-text-column]');
  const title = el.querySelector('#hero-title');
  const last = el.querySelector('[data-narrative]');
  if (!text || !title || !last) return [];
  const T = rel(text, base);
  const t = rel(title, base);
  const n = rel(last, base);
  const VH = Math.min(H, window.innerHeight);
  const s = (list: Tier[]) => list.map((x) => ({ ...x, size: Math.round(x.size * scale) }));
  if (compact) {
    const faceEnd = Math.max(...stage.faces.map((f) => f.y + f.h));
    return [
      // between the portrait and the title
      { id: 'transition', x: 16, y: faceEnd - 30, w: W - 32, h: Math.max(0, t.t - faceEnd + 22), tiers: MOBILE, hideable: false },
      // the left edge of the portrait, where it fragments
      { id: 'edge', x: 6, y: VH * 0.3, w: W * 0.5, h: VH * 0.25, tiers: MOBILE.slice(0, 3), hideable: false },
      // below the narrative, when the screen leaves room
      { id: 'below', x: 16, y: n.b + 8, w: W - 32, h: H - n.b - 20, tiers: MOBILE.slice(0, 3), hideable: false },
    ];
  }
  const artR = F.x + F.w;
  return [
    { id: 'above-left', x: Math.max(12, F.x - 20), y: VH * 0.07, w: F.w * 0.42, h: VH * 0.13, tiers: s([...SMALL, ...MEDIUM]), hideable: true },
    { id: 'above-mid', x: F.x + F.w * 0.48, y: VH * 0.07, w: Math.min(F.w * 0.5, T.l - F.x - F.w * 0.48), h: VH * 0.12, tiers: s(MEDIUM), hideable: true },
    { id: 'above-title', x: T.l, y: VH * 0.08, w: T.r - T.l, h: t.t - VH * 0.08 - 6, tiers: s([...LARGE, ...MEDIUM.slice(0, 2)]), hideable: false },
    { id: 'gutter', x: artR - F.w * 0.14, y: VH * 0.3, w: T.l - artR + F.w * 0.14, h: VH * 0.5, tiers: s(SMALL), hideable: true },
    { id: 'left-edge', x: 8, y: VH * 0.38, w: Math.max(110, F.x + F.w * 0.05), h: VH * 0.36, tiers: s(SMALL), hideable: true },
    { id: 'below-text', x: T.l, y: n.b + 12, w: T.r - T.l, h: VH - n.b - 28, tiers: s([...SMALL, ...MEDIUM.slice(0, 2)]), hideable: false },
  ];
}

type Props = { phrases: readonly string[]; root: RefObject<HTMLElement | null>; width: number; height: number; compact: boolean; reduced: boolean };

export function ShadowEchoes({ phrases, root, width, height, compact, reduced }: Props) {
  const [echoes, setEchoes] = useState<Echo[]>([]);
  const live = useRef<Echo[]>([]);
  live.current = echoes;

  useEffect(() => {
    if (reduced || width < 2) return;
    let alive = true;
    let id = 0;
    let queue: string[] = [];
    let lastZone = '';
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };
    const probe = document.createElement('canvas').getContext('2d')!;
    const max = compact ? 2 : width >= 1440 ? 5 : 4;
    const scale = compact ? 1 : Math.min(1.35, Math.max(0.85, width / 1600));
    const pad = compact ? 10 : 18;

    // One line, or two balanced lines when the zone is narrow.
    const layoutText = (text: string, size: number, maxW: number) => {
      probe.font = `${WEIGHT} ${size}px ${FAMILY}`;
      const width1 = probe.measureText(text).width;
      if (width1 + 12 <= maxW) return { lines: [text], w: Math.ceil(width1) + 12 };
      const words = text.split(' ');
      if (words.length < 2) return null;
      let best: { lines: string[]; w: number } | null = null;
      for (let i = 1; i < words.length; i++) {
        const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const w = Math.ceil(Math.max(...lines.map((l) => probe.measureText(l).width))) + 12;
        if (!best || w < best.w) best = { lines, w };
      }
      return best && best.w <= maxW ? best : null;
    };

    const place = () => {
      const el = root.current;
      const visible = live.current.filter((e) => !e.out);
      if (el && !document.hidden && visible.length < max) {
        if (!queue.length) queue = shuffle(phrases);
        const text = queue[queue.length - 1];
        const used = new Set(live.current.map((e) => e.zone));
        const free = shuffle(zones(el, width, height, compact, scale).filter((z) => z.w > 60 && z.h > 20 && !used.has(z.id) && z.id !== lastZone));
        const base = el.getBoundingClientRect();
        const avoid: Box[] = Array.from(el.querySelectorAll('[data-echo-avoid]'))
          .map((n) => rel(n, base))
          .concat(live.current.map((e) => ({ l: e.x, t: e.y, r: e.x + e.w, b: e.y + e.h })));
        const hasEmber = live.current.some((e) => !e.out && e.tone === 'ember');
        const hasHidden = live.current.some((e) => !e.out && e.hidden);

        search: for (const z of free) {
          const tiers = shuffle(z.tiers.filter((t) => t.tone !== 'ember' || (!hasEmber && Math.random() < 0.6)));
          for (const tier of tiers) {
            const fit = layoutText(text, tier.size, z.w);
            if (!fit) continue;
            const lineHeight = Math.ceil(tier.size * 1.45);
            const h = lineHeight * fit.lines.length;
            if (h > z.h + 8) continue;
            for (let attempt = 0; attempt < 24; attempt++) {
              const x = z.x + Math.random() * Math.max(0, z.w - fit.w);
              const y = z.y + Math.random() * Math.max(0, z.h - h);
              if (x < 4 || y < 4 || x + fit.w > width - 4 || y + h > height - 4) continue;
              if (avoid.some((a) => x < a.r + pad && x + fit.w > a.l - pad && y < a.b + pad && y + h > a.t - pad)) continue;
              const echo: Echo = {
                id: id++,
                zone: z.id,
                lines: fit.lines,
                x,
                y,
                w: fit.w,
                h,
                size: tier.size,
                lineHeight,
                tone: tier.tone,
                alpha: tier.alpha,
                // One may wait in the dark near the artwork, for the light to find it.
                hidden: !compact && z.hideable && !hasHidden && visible.length >= 3 && Math.random() < 0.5,
                exit: Math.random() < 0.5 ? 'pixels' : 'shadow',
                out: false,
              };
              queue.pop();
              lastZone = '';
              const burst = {
                lines: fit.lines,
                font: `${WEIGHT} ${tier.size}px ${FAMILY}`,
                lineHeight,
                x,
                y,
                w: fit.w,
                h,
                ember: tier.tone === 'ember',
              };
              setEchoes((list) => [...list, echo]);
              emitEchoBurst({ kind: 'aura', ...burst });
              // Readable for a while, then leave: into pixels, or back into shadow.
              later(
                () => {
                  if (echo.exit === 'pixels') emitEchoBurst({ kind: 'dissolve', ...burst });
                  lastZone = echo.zone;
                  setEchoes((list) => list.map((e) => (e.id === echo.id ? { ...e, out: true } : e)));
                },
                (EMERGE + 5 + Math.random() * 3) * 1000,
              );
              break search;
            }
          }
        }
        // Nothing fits this one now: try another expression next time.
        if (queue.length && queue[queue.length - 1] === text && free.length) queue.unshift(queue.pop()!);
      }
      later(place, (compact ? 2600 : 1700) + Math.random() * 1500);
    };

    // Echoes begin once the title and statement are in.
    Promise.resolve(document.fonts?.ready).then(() => later(place, 2400));
    return () => {
      alive = false;
      timers.forEach((t) => clearTimeout(t));
      setEchoes([]);
    };
  }, [phrases, root, width, height, compact, reduced]);

  if (reduced) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {echoes.map((e) => (
        // Outer: revealed by the light (opacity set by ShadowLighting).
        <span
          key={e.id}
          data-echo
          data-hidden={e.hidden || undefined}
          data-cx={e.x + e.w / 2}
          data-cy={e.y + e.h / 2}
          className={`absolute inset-0 ${e.hidden ? 'opacity-10' : 'opacity-80'}`}
        >
          <motion.span
            className={`absolute font-display whitespace-pre select-none ${TONE_CLASS[e.tone]}`}
            style={{ left: e.x, top: e.y, width: e.w, height: e.h, fontSize: e.size, fontWeight: WEIGHT, lineHeight: `${e.lineHeight}px`, textAlign: 'center' }}
            initial={{ opacity: 0, filter: 'blur(6px)' }}
            animate={
              !e.out
                ? { opacity: e.alpha, filter: 'blur(0px)', y: 0 }
                : e.exit === 'pixels'
                  ? { opacity: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: 'easeIn' } }
                  : { opacity: 0, filter: 'blur(5px)', y: 6, transition: { duration: 3, ease: [0.4, 0, 0.2, 1] } }
            }
            transition={{ duration: EMERGE, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => {
              if (e.out) setEchoes((list) => list.filter((x) => x.id !== e.id));
            }}
          >
            {e.lines.join('\n')}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
