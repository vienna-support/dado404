import { useEffect, useRef, type RefObject } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { HeroArt } from '../content/heroArt';
import { fitCanvas } from '../lib/canvas';
import { palette } from '../lib/palette';
import { valueNoise } from '../lib/random';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { useElementSize } from '../hooks/useElementSize';

/*
 * Layer 3 of the hero: a few dozen square pixels (white, gray, orange) leaving
 * the group, mostly from its left and lower rim. Supplementary only: the
 * artwork itself is never drawn here.
 *
 * - emission is clustered with noise, so there is no even border of dots
 * - nothing spawns inside a protected face box, and a particle that drifts
 *   towards one fades out before reaching it
 * - pauses off screen / in a hidden tab; one static frame with reduced motion
 */
type Particle = {
  x: number; // source-image px
  y: number;
  vx: number; // source-image px / s
  vy: number;
  age: number;
  life: number;
  size: number; // CSS px
  alpha: number;
  tone: 0 | 1 | 2;
};

const COLORS = [palette.bone, palette.ember, palette.ash] as const;
const FACE_PAD = 22; // source px kept clear around each face

type Props = {
  art: HeroArt;
  frameRef: RefObject<HTMLDivElement | null>;
  active: boolean;
  compact: boolean;
};

export function HeroParticles({ art, frameRef, active, compact }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { width, height } = useElementSize(wrapRef);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const frame = useRef({ x: 0, y: 0, scale: 1 }); // source px → CSS px inside the hero
  const list = useRef<Particle[]>([]);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const count = compact ? 26 : 60;

  const insideFace = (x: number, y: number, pad = FACE_PAD) =>
    art.faces.some(([fx, fy, fw, fh]) => x > fx - pad && x < fx + fw + pad && y > fy - pad && y < fy + fh + pad);

  const spawn = (p: Particle | null, warm: boolean): Particle | null => {
    const [gx, gy, gw, gh] = art.group;
    for (let attempt = 0; attempt < 12; attempt++) {
      const roll = Math.random();
      let x: number, y: number, vx: number, vy: number;
      if (roll < 0.46) {
        // Left rim
        x = gx + (Math.random() - 0.35) * gw * 0.14;
        y = gy + Math.random() * gh;
        vx = -(5 + Math.random() * 14);
        vy = (Math.random() - 0.4) * 6;
      } else if (roll < 0.72) {
        // Lower rim
        x = gx + Math.random() * gw * 0.9;
        y = gy + gh - Math.random() * gh * 0.16;
        vx = -(2 + Math.random() * 8);
        vy = 2 + Math.random() * 7;
      } else if (roll < 0.86) {
        // Upper rim
        x = gx + Math.random() * gw * 0.95;
        y = gy + (Math.random() - 0.5) * gh * 0.1;
        vx = -(2 + Math.random() * 7);
        vy = -(2 + Math.random() * 5);
      } else {
        // Gaps between people
        x = gx + Math.random() * gw;
        y = gy + Math.random() * gh;
        vx = -(2 + Math.random() * 6);
        vy = (Math.random() - 0.5) * 4;
      }
      if (insideFace(x, y)) continue;
      // Clustered, not a uniform band: thin out where the noise is low.
      if (valueNoise(x * 0.008 + 3, y * 0.008) < 0.42 && Math.random() < 0.8) continue;
      const roll2 = Math.random();
      const life = 4.5 + Math.random() * 5;
      const next: Particle = p ?? ({} as Particle);
      Object.assign(next, {
        x,
        y,
        vx,
        vy,
        life,
        age: warm ? Math.random() * life : 0,
        size: (compact ? 1.2 : 1.5) + Math.floor(Math.random() * 3) * (compact ? 0.8 : 1),
        alpha: 0.45 + Math.random() * 0.45,
        tone: roll2 < 0.38 ? 1 : roll2 < 0.62 ? 2 : 0,
      });
      return next;
    }
    return null;
  };

  // Track where the artwork sits inside the hero.
  useEffect(() => {
    const wrap = wrapRef.current;
    const box = frameRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !box || !canvas || width < 2 || height < 2) return;
    ctxRef.current = fitCanvas(canvas, width, height).ctx;
    const a = wrap.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    frame.current = { x: b.left - a.left, y: b.top - a.top, scale: b.width / art.width };
    if (list.current.length !== count) {
      list.current = [];
      for (let i = 0; i < count * 3 && list.current.length < count; i++) {
        const p = spawn(null, true);
        if (p) list.current.push(p);
      }
    }
    if (reduced) paint(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, art, count, reduced, active]);

  useEffect(() => {
    if (reduced) return;
    const onMove = (ev: PointerEvent) => {
      const r = wrapRef.current?.getBoundingClientRect();
      if (!r) return;
      pointer.current = { x: ev.clientX - r.left, y: ev.clientY - r.top, active: ev.pointerType === 'mouse' };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  const paint = (_time: number, delta: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { x: ox, y: oy, scale } = frame.current;
    ctx.clearRect(0, 0, width, height);
    if (!active) return;
    const ptr = pointer.current;
    for (let tone = 0; tone < 3; tone++) {
      ctx.fillStyle = COLORS[tone];
      for (const p of list.current) {
        if (p.tone !== tone) continue;
        if (!reduced) {
          p.age += delta;
          p.x += p.vx * delta;
          p.y += p.vy * delta;
          // Heading into a face: fade out early instead of crossing it.
          if (p.age < p.life - 0.6 && insideFace(p.x, p.y, FACE_PAD * 0.5)) p.life = p.age + 0.6;
          if (p.age >= p.life && !spawn(p, false)) p.age = p.life;
        }
        const k = Math.min(1, p.age / p.life);
        let sx = ox + p.x * scale;
        let sy = oy + p.y * scale;
        if (ptr.active) {
          const dx = sx - ptr.x;
          const dy = sy - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 90 * 90) {
            const d = Math.sqrt(d2) + 0.001;
            const push = (1 - d / 90) * 10;
            sx += (dx / d) * push;
            sy += (dy / d) * push;
          }
        }
        ctx.globalAlpha = p.alpha * Math.sin(Math.PI * k);
        // Snapped to whole pixels: crisp squares, in keeping with the pixel language.
        ctx.fillRect(Math.round(sx), Math.round(sy), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  };

  useAnimationLoop(wrapRef, paint, !reduced);

  return (
    <div ref={wrapRef} aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
