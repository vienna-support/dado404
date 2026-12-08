import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { shuffle } from '../lib/random';
import { effects } from '../config/effects';
import { reveal } from '../lib/reveal';
import { emitEchoBurst, stage } from '../lib/stage';

/*
 * Digital Echoes: the owner's Tunisian expressions as real Arabic text.
 *
 * They live in predefined composition zones (above the group, above the title,
 * the gutter between artwork and text, the left edge where the group fragments,
 * below the narrative), never over a face, the title, the editorial text or the
 * brand ([data-echo-avoid]), never over each other, never clipped by the
 * viewport. Short expressions never break onto two lines.
 *
 * Two depths:
 *   - visible echoes: 3 to 5 at once on desktop, 1 or 2 on mobile, several
 *     sizes, gray or warm white, at most one orange. Each emerges from
 *     darkness (fragments gather around it), stays readable for several
 *     seconds, then sinks into shadow or dissolves into pixels.
 *   - deep echoes (THE REVEAL): a few more wait in the dark, almost invisible,
 *     and only become readable where the reveal field passes. They are swapped
 *     only while nobody can see them.
 * ShadowLighting sets each wrapper's opacity from the field (compositor-only).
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
  /** Deep echo: invisible until the reveal field uncovers it (THE REVEAL). */
  deep: boolean;
  born: number;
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
      { id: 'edge', x: 6, y: VH * 0.3, w: W * 0.5, h: VH * 0.25, tiers: MOBILE.slice(0, 3), hideable: true },
      // below the narrative, when the screen leaves room
      { id: 'below', x: 16, y: n.b + 8, w: W - 32, h: H - n.b - 20, tiers: MOBILE.slice(0, 3), hideable: true },
    ];
  }
  const artR = F.x + F.w;
  return [
    { id: 'above-left', x: Math.max(12, F.x - 20), y: VH * 0.07, w: F.w * 0.42, h: VH * 0.13, tiers: s([...SMALL, ...MEDIUM]), hideable: true },
    { id: 'above-mid', x: F.x + F.w * 0.48, y: VH * 0.07, w: Math.min(F.w * 0.5, T.l - F.x - F.w * 0.48), h: VH * 0.12, tiers: s(MEDIUM), hideable: true },
    { id: 'above-title', x: T.l, y: VH * 0.08, w: T.r - T.l, h: t.t - VH * 0.08 - 6, tiers: s([...LARGE, ...MEDIUM.slice(0, 2)]), hideable: false },
    { id: 'gutter', x: artR - F.w * 0.14, y: VH * 0.3, w: T.l - artR + F.w * 0.14, h: VH * 0.5, tiers: s(SMALL), hideable: true },
    { id: 'left-edge', x: 8, y: VH * 0.38, w: Math.max(110, F.x + F.w * 0.05), h: VH * 0.36, tiers: s(SMALL), hideable: true },
    // the dark centre, between the group and the title: home of the deep echoes
    { id: 'centre', x: artR - F.w * 0.1, y: VH * 0.14, w: T.l - artR + F.w * 0.1 - 16, h: VH * 0.76, tiers: s(MEDIUM.slice(0, 2)), hideable: true },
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
    const max = compact ? 2 : width >= 1440 ? 4 : 3;
    const deepMax = compact ? 1 : 3;
    const scale = compact ? 1 : Math.min(1.35, Math.max(0.85, width / 1600));
    const pad = compact ? 10 : 18;

    // One line, or two balanced lines when the zone is narrow.
    const layoutText = (text: string, size: number, maxW: number) => {
      probe.font = `${WEIGHT} ${size}px ${FAMILY}`;
      const width1 = probe.measureText(text).width;
      if (width1 + 12 <= maxW) return { lines: [text], w: Math.ceil(width1) + 12 };
      // Short expressions (بوكس بوكس, قطعتلي رزقي) never break: they need another zone or size.
      const words = text.split(' ');
      if (words.length < 3) return null;
      let best: { lines: string[]; w: number } | null = null;
      for (let i = 1; i < words.length; i++) {
        const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const w = Math.ceil(Math.max(...lines.map((l) => probe.measureText(l).width))) + 12;
        if (!best || w < best.w) best = { lines, w };
      }
      return best && best.w <= maxW ? best : null;
    };

    type Spot = Omit<Echo, 'id' | 'out' | 'exit' | 'deep' | 'born'>;
    const find = (text: string, candidates: Zone[], deep: boolean): Spot | null => {
      const el = root.current!;
      const base = el.getBoundingClientRect();
      const avoid: Box[] = Array.from(el.querySelectorAll('[data-echo-avoid]'))
        .map((n) => rel(n, base))
        .concat(live.current.filter((e) => !e.out || !e.deep).map((e) => ({ l: e.x, t: e.y, r: e.x + e.w, b: e.y + e.h })));
      const hasEmber = live.current.some((e) => !e.out && e.tone === 'ember');
      for (const z of candidates) {
        const tiers = deep
          ? shuffle(z.tiers.filter((t) => t.tone !== 'ember')).map((t) => ({ ...t, tone: 'white' as Tone, alpha: 0.78 }))
          : shuffle(z.tiers.filter((t) => t.tone !== 'ember' || (!hasEmber && Math.random() < 0.6)));
        for (const tier of tiers) {
          const fit = layoutText(text, tier.size, z.w);
          if (!fit) continue;
          const lineHeight = Math.ceil(tier.size * 1.45);
          const h = lineHeight * fit.lines.length;
          if (h > z.h + 8) continue;
          for (let attempt = 0; attempt < 24; attempt++) {
            const x = z.x + Math.random() * Math.max(0, z.w - fit.w);
            const y = z.y + Math.random() * Math.max(0, z.h - h);
            // Never clipped by the viewport.
            if (x < 6 || y < 6 || x + fit.w > width - 6 || y + h > height - 6) continue;
            if (avoid.some((a) => x < a.r + pad && x + fit.w > a.l - pad && y < a.b + pad && y + h > a.t - pad)) continue;
            return { zone: z.id, lines: fit.lines, x, y, w: fit.w, h, size: tier.size, lineHeight, tone: tier.tone, alpha: tier.alpha };
          }
        }
      }
      return null;
    };
    const next = () => {
      if (!queue.length) queue = shuffle(phrases.filter((p) => !live.current.some((e) => !e.out && e.lines.join(' ') === p)));
      return queue.pop() ?? phrases[0];
    };
    const fontOf = (e: Spot) => ({ lines: e.lines, font: `${WEIGHT} ${e.size}px ${FAMILY}`, lineHeight: e.lineHeight, x: e.x, y: e.y, w: e.w, h: e.h, ember: e.tone === 'ember' });

    const place = () => {
      const el = root.current;
      if (el && !document.hidden) {
        const all = zones(el, width, height, compact, scale);
        const visible = live.current.filter((e) => !e.out && !e.deep);
        const deep = live.current.filter((e) => !e.out && e.deep);
        const now = performance.now();

        // 1. Visible echoes: one per zone, the lifecycle runs on its own.
        if (visible.length < max) {
          const used = new Set(visible.map((e) => e.zone));
          const text = next();
          const spot = find(text, shuffle(all.filter((z) => z.id !== 'centre' && z.w > 60 && z.h > 20 && !used.has(z.id) && z.id !== lastZone)), false);
          if (!spot) queue.unshift(text);
          else {
            const echo: Echo = { ...spot, id: id++, deep: false, born: now, exit: Math.random() < 0.5 ? 'pixels' : 'shadow', out: false };
            lastZone = '';
            live.current = [...live.current, echo]; // seen by the next placement in this same tick
            setEchoes((list) => [...list, echo]);
            emitEchoBurst({ kind: 'aura', ...fontOf(spot) });
            // Readable for a while, then leave: into pixels, or back into shadow.
            later(
              () => {
                if (echo.exit === 'pixels') emitEchoBurst({ kind: 'dissolve', ...fontOf(spot) });
                lastZone = echo.zone;
                setEchoes((list) => list.map((e) => (e.id === echo.id ? { ...e, out: true } : e)));
              },
              (EMERGE + 5 + Math.random() * 3) * 1000,
            );
          }
        }

        // 2. Deep echoes: waiting in the dark for the reveal. Swapped only while
        //    nobody can see them (the field there is back to zero).
        if (effects.revealField && effects.deepEchoes) {
          const stale = deep.find((e) => now - e.born > 16000 && reveal.at(e.x + e.w / 2, e.y + e.h / 2) < 0.01);
          if (stale) setEchoes((list) => list.filter((e) => e.id !== stale.id));
          if (deep.length - (stale ? 1 : 0) < deepMax) {
            const text = next();
            const spot = find(text, shuffle(all.filter((z) => z.hideable && z.w > 60 && z.h > 20)), true);
            if (!spot) queue.unshift(text);
            else {
              const echo: Echo = { ...spot, id: id++, deep: true, born: now, exit: 'shadow', out: false };
              live.current = [...live.current, echo];
              setEchoes((list) => [...list, echo]);
            }
          }
        }
      }
      later(place, (compact ? 2400 : 1500) + Math.random() * 1200);
    };

    // Echoes begin once the title and statement are in.
    Promise.resolve(document.fonts?.ready).then(() => later(place, 1200));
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
          data-deep={e.deep || undefined}
          data-cx={e.x + e.w / 2}
          data-cy={e.y + e.h / 2}
          data-hw={e.w / 2}
          className={`absolute inset-0 ${e.deep ? 'opacity-[0.035]' : 'opacity-80'}`}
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
