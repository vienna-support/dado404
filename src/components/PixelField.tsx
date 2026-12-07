import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { palette } from '../lib/palette';
import { createRng, valueNoise } from '../lib/random';
import { createLayer, fitCanvas } from '../lib/canvas';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { useElementSize } from '../hooks/useElementSize';

type Flicker = { x: number; y: number; seed: number; ember: boolean };

/**
 * Layer 1: the page background. A barely visible pixel matrix on deep black,
 * with a handful of cells that slowly breathe. Expressions live in
 * <Expressions/> as real text.
 */
export function PixelField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { width, height } = useElementSize(wrapRef);
  const state = useRef({ ctx: null as CanvasRenderingContext2D | null, base: null as HTMLCanvasElement | null, grid: 16, flickers: [] as Flicker[] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width < 2 || height < 2) return;
    const s = state.current;
    const { ctx, dpr } = fitCanvas(canvas, width, height, 1.5);
    s.ctx = ctx;
    const grid = width < 768 ? 12 : 16;
    s.grid = grid;
    const rng = createRng(216);
    const { layer, ctx: b } = createLayer(width, height, dpr);
    const flickers: Flicker[] = [];
    for (let r = 0; r < Math.ceil(height / grid); r++) {
      for (let c = 0; c < Math.ceil(width / grid); c++) {
        const x = c * grid;
        const y = r * grid;
        b.fillStyle = palette.graphite;
        b.globalAlpha = 0.18;
        b.fillRect(x + 1, y + 1, grid - 2, grid - 2);
        const n = valueNoise(c * 0.12, r * 0.12);
        if (n > 0.6) {
          b.fillStyle = palette.bone;
          b.globalAlpha = (n - 0.6) * 0.05;
          b.fillRect(x + 4, y + 4, grid - 8, grid - 8);
        }
        if (rng() < 0.004) flickers.push({ x, y, seed: rng(), ember: rng() < 0.2 });
      }
    }
    b.globalAlpha = 1;
    s.base = layer;
    s.flickers = flickers;
    if (reduced) paint(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, reduced]);

  const paint = (time: number) => {
    const s = state.current;
    if (!s.ctx || !s.base) return;
    const ctx = s.ctx;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(s.base, 0, 0, width, height);
    const g = s.grid;
    for (const f of s.flickers) {
      const a = reduced ? 0.25 : Math.max(0, Math.sin(time * (0.2 + f.seed * 0.35) + f.seed * 50));
      if (a < 0.05) continue;
      ctx.globalAlpha = a * (f.ember ? 0.18 : 0.06);
      ctx.fillStyle = f.ember ? palette.ember : palette.bone;
      ctx.fillRect(f.x + 3, f.y + 3, g - 6, g - 6);
    }
    ctx.globalAlpha = 1;
  };

  useAnimationLoop(wrapRef, paint, !reduced);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,transparent_0%,rgb(8_8_8/0.55)_70%,rgb(8_8_8/0.9)_100%)]" />
    </div>
  );
}
