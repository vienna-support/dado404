import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { shuffle } from '../lib/random';
import { emitEchoBurst } from '../lib/stage';

/*
 * Shadow Echoes: the owner's Tunisian expressions as real Arabic text.
 *
 * Each echo emerges from darkness, stays readable for a few seconds, then
 * either sinks back into shadow or dissolves into pixels (its glyphs are
 * handed to <PixelParticles/>). Two (mobile) or three (desktop) at a time, at
 * different sizes and opacities, never over the headline, the editorial text
 * or a face ([data-echo-avoid]). The light reveals them locally: ShadowLighting
 * sets each echo wrapper's opacity from its distance to the light.
 *
 * Decorative: aria-hidden. Not shown with reduced motion.
 */
type Echo = {
  id: number;
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  weight: 700 | 900;
  alpha: number;
  ember: boolean;
  exit: 'pixels' | 'shadow';
  out: boolean;
};

const FAMILY = '"Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif';
const EMERGE = 2.2;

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
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };
    const probe = document.createElement('canvas').getContext('2d')!;
    const max = compact ? 2 : 3;
    const tiers = compact
      ? [
          { size: 16, weight: 700 as const, alpha: 0.34 },
          { size: 20, weight: 700 as const, alpha: 0.3 },
          { size: 26, weight: 900 as const, alpha: 0.24 },
        ]
      : [
          { size: 22, weight: 700 as const, alpha: 0.34 },
          { size: 30, weight: 700 as const, alpha: 0.3 },
          { size: 42, weight: 900 as const, alpha: 0.22 },
          { size: 58, weight: 900 as const, alpha: 0.16 },
        ];

    const place = () => {
      const el = root.current;
      if (el && !document.hidden && live.current.filter((e) => !e.out).length < max) {
        if (!queue.length) queue = shuffle(phrases);
        const text = queue.pop()!;
        const tier = tiers[Math.floor(Math.random() * tiers.length)];
        const font = `${tier.weight} ${tier.size}px ${FAMILY}`;
        probe.font = font;
        const w = Math.ceil(probe.measureText(text).width) + 16;
        const h = Math.ceil(tier.size * 1.6);
        const base = el.getBoundingClientRect();
        const pad = compact ? 14 : 28;
        const avoid = Array.from(el.querySelectorAll<HTMLElement>('[data-echo-avoid]'))
          .map((n) => n.getBoundingClientRect())
          .map((r) => ({ l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top }))
          .concat(live.current.map((e) => ({ l: e.x, t: e.y, r: e.x + e.w, b: e.y + e.h })));
        const top = compact ? 72 : 96;
        for (let attempt = 0; attempt < 48; attempt++) {
          const x = pad + Math.random() * Math.max(0, width - w - pad * 2);
          const y = top + Math.random() * Math.max(0, height - h - top - pad);
          if (avoid.some((a) => x < a.r + pad && x + w > a.l - pad && y < a.b + pad && y + h > a.t - pad)) continue;
          const ember = Math.random() < 1 / 6;
          const echo: Echo = {
            id: id++,
            text,
            x,
            y,
            w,
            h,
            size: tier.size,
            weight: tier.weight,
            alpha: ember ? 0.42 : tier.alpha,
            ember,
            exit: Math.random() < 0.5 ? 'pixels' : 'shadow',
            out: false,
          };
          setEchoes((list) => [...list, echo]);
          // Readable for a while, then leave: into pixels, or back into shadow.
          later(() => {
            if (echo.exit === 'pixels') emitEchoBurst({ text, font, x, y, w, h, ember });
            setEchoes((list) => list.map((e) => (e.id === echo.id ? { ...e, out: true } : e)));
          }, (EMERGE + 4.5 + Math.random() * 2.5) * 1000);
          break;
        }
      }
      later(place, 2600 + Math.random() * 1600);
    };

    // Entrance step 6: echoes begin once the title and statement are in.
    Promise.resolve(document.fonts?.ready).then(() => later(place, 2600));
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
        // Outer: revealed locally by the light (opacity set by ShadowLighting, compositor-only).
        <span key={e.id} data-echo data-cx={e.x + e.w / 2} data-cy={e.y + e.h / 2} className="absolute inset-0 opacity-60">
          <motion.span
            className={`absolute font-display whitespace-nowrap select-none ${e.ember ? 'text-ember' : 'text-bone'}`}
            style={{ left: e.x, top: e.y, width: e.w, height: e.h, fontSize: e.size, fontWeight: e.weight, lineHeight: `${e.h}px`, textAlign: 'center' }}
            initial={{ opacity: 0, filter: 'blur(6px)' }}
            animate={
              !e.out
                ? { opacity: e.alpha, filter: 'blur(0px)', y: 0 }
                : e.exit === 'pixels'
                  ? { opacity: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: 'easeIn' } }
                  : { opacity: 0, filter: 'blur(5px)', y: 6, transition: { duration: 2.6, ease: [0.4, 0, 0.2, 1] } }
            }
            transition={{ duration: EMERGE, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => {
              if (e.out) setEchoes((list) => list.filter((x) => x.id !== e.id));
            }}
          >
            {e.text}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
