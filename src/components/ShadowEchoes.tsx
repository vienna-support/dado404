import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { effects } from '../config/effects';
import { echoConfig } from '../config/experience';
import { expressionEntries } from '../content/expressions';
import { reveal } from '../lib/reveal';
import { emitEchoBurst, onEchoRequest, stage } from '../lib/stage';

/*
 * Digital Echoes 2.0: the owner's Tunisian expressions as real Arabic text
 * (phrases: src/content/expressions.ts, tuning: src/config/experience.ts).
 *
 * Depths, each run by independent "slots" with their own staggered rhythm
 * (a slot shows one echo, lets it go, waits 3–6 s, shows another):
 *   - faint:  large, distant, barely-there gray background expressions
 *   - medium: readable gray / warm white expressions
 *   - ember:  the occasional orange highlight (at most one at a time)
 *   - deep:   hidden in the dark, readable only where the reveal field passes
 * Desktop holds about 12 at once, mobile about 5, fewer when the composition
 * has no free room (placement simply waits).
 *
 * Every echo sits in a composition zone, never over a face, the headline, the
 * editorial text, the brand or a sticker ([data-echo-avoid]), never over
 * another echo, never clipped; no phrase is shown twice at once; two-word
 * phrases never wrap. Each emerges from darkness, holds, then sinks into
 * shadow or dissolves into pixels. Decorative: aria-hidden. Off with reduced motion.
 */
type Tone = 'gray' | 'white' | 'ember';
type Kind = 'faint' | 'medium' | 'ember' | 'deep';
type Echo = {
  id: number;
  kind: Kind;
  zone: string;
  text: string;
  lines: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  lineHeight: number;
  tone: Tone;
  alpha: number;
  born: number;
  exit: 'pixels' | 'shadow';
  out: boolean;
};
type Tier = { size: number; tone: Tone; alpha: number };
type Zone = { id: string; x: number; y: number; w: number; h: number; kinds: Kind[]; maxSize?: number };
type Box = { l: number; t: number; r: number; b: number };

const FAMILY = '"Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif';
const WEIGHT = 700;
const EMERGE = 2.6;
const TONE_CLASS: Record<Tone, string> = { gray: 'text-[#8f8d88]', white: 'text-bone', ember: 'text-ember' };

// Size × tone per depth: the further back, the larger and fainter.
const TIERS: Record<'desktop' | 'mobile', Record<Kind, Tier[]>> = {
  desktop: {
    faint: [
      { size: 40, tone: 'gray', alpha: 0.26 },
      { size: 48, tone: 'gray', alpha: 0.2 },
      { size: 34, tone: 'white', alpha: 0.16 },
    ],
    medium: [
      { size: 20, tone: 'white', alpha: 0.62 },
      { size: 22, tone: 'gray', alpha: 0.7 },
      { size: 28, tone: 'gray', alpha: 0.6 },
      { size: 30, tone: 'white', alpha: 0.46 },
    ],
    ember: [
      { size: 24, tone: 'ember', alpha: 0.85 },
      { size: 28, tone: 'ember', alpha: 0.8 },
    ],
    deep: [
      { size: 28, tone: 'white', alpha: 0.78 },
      { size: 30, tone: 'white', alpha: 0.78 },
    ],
  },
  mobile: {
    faint: [
      { size: 22, tone: 'gray', alpha: 0.32 },
      { size: 26, tone: 'gray', alpha: 0.26 },
    ],
    medium: [
      { size: 16, tone: 'white', alpha: 0.55 },
      { size: 18, tone: 'gray', alpha: 0.7 },
    ],
    ember: [{ size: 20, tone: 'ember', alpha: 0.82 }],
    deep: [{ size: 18, tone: 'white', alpha: 0.78 }],
  },
};

const rel = (n: Element, base: DOMRect): Box => {
  const r = n.getBoundingClientRect();
  return { l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top };
};
const rand = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a);

/** Composition zones, from the current layout (artwork frame + measured text blocks). */
function zones(el: HTMLElement, W: number, H: number, compact: boolean): Zone[] {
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
  const ALL: Kind[] = ['faint', 'medium', 'ember', 'deep'];
  if (compact) {
    const faceEnd = Math.max(...stage.faces.map((f) => f.y + f.h));
    return [
      // between the portrait and the title
      { id: 'transition', x: 16, y: faceEnd - 30, w: W - 32, h: Math.max(0, t.t - faceEnd + 22), kinds: ['faint', 'medium', 'ember'] },
      // the left edge of the portrait, where it fragments
      { id: 'edge', x: 6, y: VH * 0.3, w: W * 0.5, h: VH * 0.25, kinds: ['medium', 'ember', 'deep'] },
      // the right edge of the portrait, below the far-right faces
      { id: 'edge-right', x: W * 0.5, y: VH * 0.36, w: W * 0.5 - 6, h: VH * 0.2, kinds: ['faint', 'deep'] },
      // below the narrative, when the screen leaves room
      { id: 'below', x: 16, y: n.b + 8, w: W - 32, h: H - n.b - 20, kinds: ['faint', 'medium', 'deep'] },
    ];
  }
  const artR = F.x + F.w;
  return [
    { id: 'above-left', x: Math.max(12, F.x - 20), y: VH * 0.07, w: F.w * 0.42, h: VH * 0.13, kinds: ALL },
    { id: 'above-mid', x: F.x + F.w * 0.48, y: VH * 0.07, w: Math.min(F.w * 0.5, T.l - F.x - F.w * 0.48), h: VH * 0.12, kinds: ALL },
    { id: 'above-title', x: T.l, y: VH * 0.08, w: T.r - T.l, h: t.t - VH * 0.08 - 6, kinds: ['faint', 'medium', 'ember'] },
    { id: 'gutter', x: artR - F.w * 0.14, y: VH * 0.3, w: T.l - artR + F.w * 0.14, h: VH * 0.5, kinds: ['medium', 'ember', 'deep'], maxSize: 26 },
    { id: 'left-edge', x: 8, y: VH * 0.3, w: Math.max(110, F.x + F.w * 0.05), h: VH * 0.5, kinds: ['medium', 'ember', 'deep'], maxSize: 26 },
    // the dark centre, between the group and the title: deep and distant echoes
    { id: 'centre', x: artR - F.w * 0.1, y: VH * 0.14, w: T.l - artR + F.w * 0.1 - 16, h: VH * 0.76, kinds: ['faint', 'deep'] },
    { id: 'below-text', x: T.l, y: n.b + 12, w: T.r - T.l, h: VH - n.b - 28, kinds: ['faint', 'medium', 'ember'] },
    // where the group sinks below the fold
    { id: 'floor', x: F.x + F.w * 0.05, y: VH * 0.86, w: F.w * 0.6, h: VH * 0.12, kinds: ['faint', 'medium'], maxSize: 34 },
  ];
}

type Props = { root: RefObject<HTMLElement | null>; width: number; height: number; compact: boolean; reduced: boolean };

export function ShadowEchoes({ root, width, height, compact, reduced }: Props) {
  const [echoes, setEchoes] = useState<Echo[]>([]);
  const live = useRef<Echo[]>([]);
  live.current = echoes;

  useEffect(() => {
    if (reduced || width < 2) return;
    let alive = true;
    let id = 0;
    let deck: string[] = [];
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };
    const probe = document.createElement('canvas').getContext('2d')!;
    const layout = compact ? 'mobile' : 'desktop';
    const scale = compact ? 1 : Math.min(1.35, Math.max(0.85, width / 1600));
    const pad = compact ? 10 : 18;
    const tiers = (kind: Kind) => TIERS[layout][kind].map((t) => ({ ...t, size: Math.round(t.size * scale) }));

    // Slots per depth (2.0 density when denseEchoes is off).
    const slots = effects.denseEchoes
      ? { ...echoConfig.slots[layout] }
      : { faint: 0, medium: compact ? 2 : width >= 1440 ? 4 : 3, ember: 0, deep: compact ? 1 : 3 };
    if (compact && width < echoConfig.narrowPhone) slots.faint = Math.max(0, slots.faint - 1);
    if (!effects.revealField || !effects.deepEchoes) slots.deep = 0;

    const setLive = (fn: (list: Echo[]) => Echo[]) => {
      live.current = fn(live.current); // seen at once by the next placement
      setEchoes(fn);
    };

    // Weighted, shuffled deck; never a phrase that is already on screen.
    const draw = (forEmber: boolean) => {
      const onScreen = new Set(live.current.map((e) => e.text)); // leaving ones included
      for (let pass = 0; pass < 2; pass++) {
        if (!deck.length || pass === 1) {
          deck = expressionEntries.flatMap((e) => Array.from({ length: Math.max(1, Math.round(e.weight)) }, () => e.text));
          for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
          }
        }
        const i = deck.findIndex((t) => !onScreen.has(t) && (!forEmber || expressionEntries.find((e) => e.text === t)?.ember !== false));
        if (i >= 0) return deck.splice(i, 1)[0];
      }
      return null;
    };

    // One line, or two balanced lines for 3+ word phrases in narrow zones.
    const layoutText = (text: string, size: number, maxW: number) => {
      probe.font = `${WEIGHT} ${size}px ${FAMILY}`;
      const width1 = probe.measureText(text).width;
      if (width1 + 12 <= maxW) return { lines: [text], w: Math.ceil(width1) + 12 };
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

    const find = (text: string, candidates: Zone[], kind: Kind) => {
      const el = root.current!;
      const base = el.getBoundingClientRect();
      const avoid: Box[] = Array.from(el.querySelectorAll('[data-echo-avoid]'))
        .map((n) => rel(n, base))
        .concat(live.current.filter((e) => !e.out || e.kind !== 'deep').map((e) => ({ l: e.x, t: e.y, r: e.x + e.w, b: e.y + e.h })));
      for (const z of candidates) {
        // A zone holds at most two echoes, one of them faint: echoes, not a list.
        const inZone = live.current.filter((e) => !e.out && e.zone === z.id && e.kind !== 'deep');
        if (kind !== 'deep' && (inZone.length >= echoConfig.perZone || (kind === 'faint' && inZone.some((e) => e.kind === 'faint')))) continue;
        const options = tiers(kind)
          .filter((t) => !z.maxSize || t.size <= z.maxSize * scale)
          .sort(() => Math.random() - 0.5);
        for (const tier of options) {
          const fit = layoutText(text, tier.size, z.w);
          if (!fit) continue;
          const lineHeight = Math.ceil(tier.size * 1.45);
          const h = lineHeight * fit.lines.length;
          if (h > z.h + 8) continue;
          for (let attempt = 0; attempt < 20; attempt++) {
            const x = z.x + Math.random() * Math.max(0, z.w - fit.w);
            const y = z.y + Math.random() * Math.max(0, z.h - h);
            if (x < 6 || y < 6 || x + fit.w > width - 6 || y + h > height - 6) continue; // never clipped
            if (avoid.some((a) => x < a.r + pad && x + fit.w > a.l - pad && y < a.b + pad && y + h > a.t - pad)) continue;
            return { zone: z.id, lines: fit.lines, x, y, w: fit.w, h, size: tier.size, lineHeight, tone: tier.tone, alpha: tier.alpha };
          }
        }
      }
      return null;
    };
    type Spot = NonNullable<ReturnType<typeof find>>;
    const burstOf = (e: Spot) => ({ lines: e.lines, font: `${WEIGHT} ${e.size}px ${FAMILY}`, lineHeight: e.lineHeight, x: e.x, y: e.y, w: e.w, h: e.h, ember: e.tone === 'ember' });

    /** Show one echo; resolves the moment it starts to leave. */
    const show = (kind: Kind, text: string, spot: Spot, onLeave: () => void) => {
      const echo: Echo = { ...spot, id: id++, kind, text, born: performance.now(), exit: Math.random() < 0.5 ? 'pixels' : 'shadow', out: false };
      setLive((list) => [...list, echo]);
      if (kind !== 'deep') emitEchoBurst({ kind: 'aura', ...burstOf(spot) });
      if (kind === 'deep') return echo;
      const hold = rand(echoConfig.hold[kind]);
      later(() => {
        if (echo.exit === 'pixels') emitEchoBurst({ kind: 'dissolve', ...burstOf(spot) });
        setLive((list) => list.map((e) => (e.id === echo.id ? { ...e, out: true } : e)));
        onLeave();
      }, (EMERGE + hold) * 1000);
      return echo;
    };

    /** A slot: one echo at a time, its own rhythm. */
    const runSlot = (kind: Kind, delay: number) => {
      const turn = () => {
        const el = root.current;
        if (!el || document.hidden) return later(turn, 1500);
        if (kind === 'ember' && (live.current.some((e) => !e.out && e.tone === 'ember') || Math.random() > echoConfig.emberChance)) {
          return later(turn, rand(echoConfig.gap) * 1000 * 2);
        }
        const text = draw(kind === 'ember');
        const candidates = zones(el, width, height, compact)
          .filter((z) => z.kinds.includes(kind) && z.w > 60 && z.h > 20)
          .sort(() => Math.random() - 0.5);
        const spot = text ? find(text, candidates, kind) : null;
        if (!text || !spot) return later(turn, 1200 + Math.random() * 1500); // no room right now
        const echo = show(kind, text, spot, () => later(turn, rand(echoConfig.gap) * 1000));
        if (kind === 'deep') {
          // Swapped only while nobody can see it.
          const watch = () => {
            const stale = performance.now() - echo.born > 16000 && reveal.at(echo.x + echo.w / 2, echo.y + echo.h / 2) < 0.01;
            if (!stale) return later(watch, 3000);
            setLive((list) => list.filter((e) => e.id !== echo.id));
            later(turn, rand(echoConfig.gap) * 1000);
          };
          later(watch, 3000);
        }
      };
      later(turn, delay);
    };

    // Staggered start: nothing appears in sync.
    const start = () => {
      let i = 0;
      (['medium', 'faint', 'ember', 'deep'] as Kind[]).forEach((kind) => {
        for (let k = 0; k < slots[kind]; k++) runSlot(kind, 1200 + i++ * 650 + Math.random() * 900);
      });
    };
    Promise.resolve(document.fonts?.ready).then(() => alive && start());

    // A phrase asked for near a point (the thinking man and للمصداقية): ambient, no attribution.
    const offRequest = onEchoRequest((r) => {
      const el = root.current;
      if (!el || live.current.some((e) => e.text === r.text)) return;
      const zone: Zone = { id: 'request', x: r.x - r.radius, y: r.y - r.radius, w: r.radius * 2, h: r.radius * 2, kinds: ['medium'] };
      const spot = find(r.text, [zone], 'medium');
      if (spot) show('medium', r.text, spot, () => {});
    });

    return () => {
      alive = false;
      offRequest();
      timers.forEach((t) => clearTimeout(t));
      live.current = [];
      setEchoes([]);
    };
  }, [root, width, height, compact, reduced]);

  if (reduced) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {echoes.map((e) => (
        // Outer: revealed by the light (opacity set by ShadowLighting).
        <span
          key={e.id}
          data-echo
          data-kind={e.kind}
          data-deep={e.kind === 'deep' || undefined}
          data-cx={e.x + e.w / 2}
          data-cy={e.y + e.h / 2}
          data-hw={e.w / 2}
          className={`absolute inset-0 ${e.kind === 'deep' ? 'opacity-[0.035]' : 'opacity-80'}`}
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
            transition={{ duration: e.kind === 'faint' ? EMERGE * 1.4 : EMERGE, ease: [0.22, 1, 0.36, 1] }}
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
