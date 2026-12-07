import { useEffect, useRef } from 'react';
import { palette } from '../lib/palette';
import { valueNoise } from '../lib/random';
import { fitCanvas } from '../lib/canvas';
import { stage, onStageChange, onEchoBurst, type EchoBurst } from '../lib/stage';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

/*
 * Supplementary particles only (the portrait is never drawn here):
 *  - fine round halftone dots and small square fragments, mixed sizes
 *  - emitted along the subject's dissolving edges, clustered with noise
 *    (no uniform border), drifting outward, never inside a face box
 *  - brighter near the light; a mouse nudges them aside
 *  - an echo that dissolves hands over its glyphs, which become squares
 * Drawn in a dozen batched fills per frame (colour × alpha bucket).
 */
type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number; // dot radius or square side
  square: boolean;
  tone: number; // 0 bone, 1 ash, 2 ember
  a: number;
  burst: boolean;
};

const COLORS = [palette.bone, '#8a8884', palette.ember];
const BUCKETS = 4;

type Props = { width: number; height: number; reduced: boolean; compact: boolean };

export function PixelParticles({ width, height, reduced, compact }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const list = useRef<P[]>([]);
  const glyphProbe = useRef<CanvasRenderingContext2D | null>(null);
  const count = compact ? 70 : 170;

  const inFace = (x: number, y: number) => stage.faces.some((f) => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h);

  const spawn = (p: P | null, warm: boolean): P | null => {
    const s = stage.subject;
    const edges = stage.dissolve.length ? stage.dissolve : (['left'] as const);
    for (let attempt = 0; attempt < 14; attempt++) {
      const edge = edges[Math.floor(Math.random() * edges.length)];
      const depth = Math.pow(Math.random(), 1.6); // dense at the edge, thinning outward
      let x: number, y: number, vx: number, vy: number;
      if (edge === 'left') {
        x = s.x + s.w * (0.06 - depth * 0.16);
        y = s.y + Math.random() * s.h;
        vx = -(3 + Math.random() * 10);
        vy = (Math.random() - 0.5) * 4;
      } else if (edge === 'right') {
        x = s.x + s.w * (0.94 + depth * 0.12);
        y = s.y + Math.random() * s.h;
        vx = 3 + Math.random() * 8;
        vy = (Math.random() - 0.5) * 4;
      } else if (edge === 'top') {
        x = s.x + Math.random() * s.w;
        y = s.y + s.h * (0.04 - depth * 0.1);
        vx = -(1 + Math.random() * 5);
        vy = -(2 + Math.random() * 5);
      } else {
        x = s.x + Math.random() * s.w;
        y = s.y + s.h * (0.9 - depth * 0.2);
        vx = -(1 + Math.random() * 6);
        vy = 2 + Math.random() * 6;
      }
      if (inFace(x, y) || x < 0 || y < 0 || x > width || y > height) continue;
      // Organic distribution: thin out where the noise is low.
      if (valueNoise(x * 0.012 + 7, y * 0.012) < 0.4 && Math.random() < 0.85) continue;
      const roll = Math.random();
      const square = Math.random() < 0.42;
      const life = 6 + Math.random() * 7;
      const next = p ?? ({} as P);
      Object.assign(next, {
        x,
        y,
        vx,
        vy,
        life,
        age: warm ? Math.random() * life : 0,
        r: square ? 1 + Math.floor(Math.random() * 3) : 0.55 + Math.random() * 0.9,
        square,
        tone: roll < 0.14 ? 2 : roll < 0.45 ? 1 : 0,
        a: 0.3 + Math.random() * 0.55,
        burst: false,
      });
      return next;
    }
    return null;
  };

  const seed = () => {
    list.current = list.current.filter((p) => p.burst);
    for (let i = 0; i < count * 4 && list.current.length < count; i++) {
      const p = spawn(null, true);
      if (p) list.current.push(p);
    }
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || width < 2 || height < 2) return;
    ctxRef.current = fitCanvas(c, width, height).ctx;
    if (stage.subject.w) seed();
    if (reduced) paint(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, reduced]);

  useEffect(
    () =>
      onStageChange(() => {
        seed();
        if (reduced) paint(0, 0);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduced, count, width, height],
  );

  // Echo → pixels: sample the glyphs of the expression where it stands.
  useEffect(() => {
    if (reduced) return;
    return onEchoBurst((b: EchoBurst) => {
      if (!glyphProbe.current) glyphProbe.current = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const g = glyphProbe.current!;
      const w = Math.ceil(b.w);
      const h = Math.ceil(b.h);
      if (w < 2 || h < 2) return;
      g.canvas.width = w;
      g.canvas.height = h;
      g.clearRect(0, 0, w, h);
      g.font = b.font;
      g.direction = 'rtl';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#fff';
      g.fillText(b.text, w / 2, h / 2);
      const data = g.getImageData(0, 0, w, h).data;
      const step = compact ? 3 : 4;
      const pts: number[] = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 120) pts.push(x, y);
      const budget = compact ? 120 : 220;
      const keep = Math.min(1, budget / (pts.length / 2));
      const live = list.current.filter((p) => p.burst).length;
      if (live > budget * 2) return;
      for (let i = 0; i < pts.length; i += 2) {
        if (Math.random() > keep) continue;
        const lx = pts[i];
        list.current.push({
          x: b.x + lx,
          y: b.y + pts[i + 1],
          vx: -(2 + Math.random() * 10) - (1 - lx / w) * 6, // the left side lets go first, and faster
          vy: (Math.random() - 0.6) * 6,
          age: -(1 - lx / w) * 0.5, // staggered, right to left
          life: 1.6 + Math.random() * 1.6,
          r: 1 + Math.floor(Math.random() * 2),
          square: true,
          tone: b.ember ? 2 : Math.random() < 0.3 ? 1 : 0,
          a: 0.45 + Math.random() * 0.3,
          burst: true,
        });
      }
    });
  }, [reduced, compact]);

  const paint = (time: number, delta: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const L = stage.light;
    const push = stage.light.pointer;
    const items = list.current;
    // Entrance: fragments appear once the portrait has surfaced.
    const intro = reduced ? 1 : Math.min(1, Math.max(0, (time - 1.2) / 1.8));
    // Update.
    if (!reduced) {
      for (let i = items.length - 1; i >= 0; i--) {
        const p = items[i];
        p.age += delta;
        if (p.age < 0) continue;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (!p.burst && p.age < p.life - 0.5 && inFace(p.x, p.y)) p.life = p.age + 0.5; // fade before a face
        if (p.age >= p.life) {
          if (p.burst || !spawn(p, false)) items.splice(i, 1);
        }
      }
    }
    // Draw in batches: per colour, per alpha bucket.
    for (let tone = 0; tone < 3; tone++) {
      ctx.fillStyle = COLORS[tone];
      for (let b = 0; b < BUCKETS; b++) {
        ctx.beginPath();
        let any = false;
        for (const p of items) {
          if (p.tone !== tone || p.age < 0) continue;
          const k = p.age / p.life;
          const dx = p.x - L.x;
          const dy = p.y - L.y;
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 320);
          let alpha = p.a * Math.sin(Math.PI * Math.min(1, k)) * (0.55 + near * 0.8) * (p.burst ? 1 : intro);
          if (reduced) alpha = p.a * 0.7;
          const bucket = Math.min(BUCKETS - 1, Math.floor(alpha * BUCKETS));
          if (bucket !== b || alpha < 0.03) continue;
          let x = p.x;
          let y = p.y;
          if (push && near > 0.75) {
            const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
            x += (dx / d) * (near - 0.75) * 40;
            y += (dy / d) * (near - 0.75) * 40;
          }
          any = true;
          if (p.square) ctx.rect(Math.round(x), Math.round(y), p.r, p.r);
          else {
            ctx.moveTo(x + p.r, y);
            ctx.arc(x, y, p.r, 0, Math.PI * 2);
          }
        }
        if (!any) continue;
        ctx.globalAlpha = (b + 0.5) / BUCKETS;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  useAnimationLoop(canvasRef, paint, !reduced);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block h-full w-full" />;
}
