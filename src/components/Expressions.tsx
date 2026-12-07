import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { shuffle } from '../lib/random';
import { useMediaQuery } from '../hooks/useMediaQuery';

/*
 * Layer 4: Tunisian expressions as real Arabic text (not rasterised pixels).
 *
 * Two (mobile) or three (desktop) are visible at once, each at its own stage:
 * it surfaces right-to-left, holds, drifts a little and fades. Placement keeps
 * clear of the header, of every [data-pixel-avoid] element (headline, band,
 * support line, the artwork group) and of the other expressions.
 *
 * Decorative (aria-hidden); the full list is also exposed to screen readers
 * elsewhere. Nothing is shown with reduced motion.
 */
type Item = { id: number; text: string; x: number; y: number; w: number; h: number; size: number; accent: boolean };

const LIFE = 9.5; // s
const FONT = '900 {size}px "Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif';

export function Expressions({ phrases }: { phrases: readonly string[] }) {
  const reduced = useReducedMotion() ?? false;
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [items, setItems] = useState<Item[]>([]);
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    if (reduced) {
      setItems([]);
      return;
    }
    let alive = true;
    let timer = 0;
    let id = 0;
    let queue: string[] = [];
    const max = desktop ? 3 : 2;
    const probe = document.createElement('canvas').getContext('2d')!;

    const place = () => {
      if (!alive) return;
      if (!document.hidden && itemsRef.current.length < max) {
        if (!queue.length) queue = shuffle(phrases);
        const text = queue.pop()!;
        const size = desktop ? 30 + Math.random() * 22 : 20 + Math.random() * 8;
        probe.font = FONT.replace('{size}', String(size));
        const w = probe.measureText(text).width + 24;
        const h = size * 1.5;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const pad = 28;
        const avoid = Array.from(document.querySelectorAll<HTMLElement>('[data-pixel-avoid]'))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.bottom > 0 && r.top < vh)
          .concat(itemsRef.current.map((i) => new DOMRect(i.x, i.y, i.w, i.h)));
        for (let attempt = 0; attempt < 40; attempt++) {
          const x = pad + Math.random() * Math.max(0, vw - w - pad * 2);
          const y = 84 + Math.random() * Math.max(0, vh - h - 84 - 72);
          const hit = avoid.some((a) => x < a.right + pad && x + w > a.left - pad && y < a.bottom + pad && y + h > a.top - pad);
          if (!hit) {
            const item = { id: id++, text, x, y, w, h, size, accent: Math.random() < 0.18 };
            setItems((list) => [...list, item]);
            break;
          }
        }
      }
      // Staggered so the visible ones are always at different stages.
      timer = window.setTimeout(place, 2600 + Math.random() * 1600);
    };

    // Measure with the real display face, not a fallback.
    Promise.resolve(document.fonts?.ready).then(() => {
      if (alive) timer = window.setTimeout(place, 900);
    });
    return () => {
      alive = false;
      clearTimeout(timer);
      setItems([]);
    };
  }, [phrases, desktop, reduced]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {items.map((it) => (
        <motion.span
          key={it.id}
          className={`display absolute whitespace-nowrap select-none ${it.accent ? 'text-ember' : 'text-bone'}`}
          style={{ left: it.x, top: it.y, fontSize: it.size, lineHeight: 1.5 }}
          initial={{ opacity: 0, x: 10, clipPath: 'inset(0 0 0 100%)' }}
          animate={{
            opacity: [0, it.accent ? 0.42 : 0.24, it.accent ? 0.42 : 0.24, 0],
            x: [10, 0, -22, -34],
            clipPath: ['inset(0 0 0 100%)', 'inset(0 0 0 0%)', 'inset(0 0 0 0%)', 'inset(0 0 0 0%)'],
          }}
          transition={{ duration: LIFE, times: [0, 0.16, 0.84, 1], ease: 'easeInOut' }}
          onAnimationComplete={() => setItems((list) => list.filter((i) => i.id !== it.id))}
        >
          {it.text}
        </motion.span>
      ))}
    </div>
  );
}
