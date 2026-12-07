import { useEffect, useRef, type RefObject } from 'react';
import { palette } from '../lib/palette';
import { createRng, valueNoise } from '../lib/random';
import { fitCanvas } from '../lib/canvas';
import { stage, onStageChange, onEchoBurst, type EchoBurst, type Rect } from '../lib/stage';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

/*
 * PixelEnvironment: the pixels around the artwork (the artwork itself is never
 * redrawn, re-textured or traced here).
 *
 * Static layer (drawn once per layout, no per-frame cost):
 *   - square clusters on a fine pixel pitch, gathered by noise into organic
 *     fragments: dense and orange-heavy at the subject's left edge, sparse at
 *     the hair line, where the group sinks below the fold and at the
 *     artwork/darkness transition towards the text
 *   - a few halftone dots (radius from noise) in the background around them
 *   Nothing inside a face box or over the text.
 * Live layer (one canvas, batched fills):
 *   - a share of the squares twinkles; some detach and drift away
 *   - squares near the light glow brighter (the light reveals the environment)
 *   - fragments gather around an emerging echo; a leaving echo turns into squares
 *   - a mouse nudges the drifting fragments aside
 */
type Tone = 0 | 1 | 2 | 3; // bone, ash, ember, deep ash
const COLORS = [palette.bone, '#8a8884', palette.ember, '#3a3936'];
const BUCKETS = 4;

type Cell = { x: number; y: number; s: number; tone: Tone; a: number; dot: boolean; live: boolean; phase: number; speed: number; edge: boolean };
type P = { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; dot: boolean; tone: Tone; a: number; transient: boolean };

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Props = { root: RefObject<HTMLElement | null>; width: number; height: number; viewHeight: number; reduced: boolean; compact: boolean };

export function PixelEnvironment({ root, width: W, height: H, viewHeight, reduced, compact }: Props) {
  const staticRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const liveCtx = useRef<CanvasRenderingContext2D | null>(null);
  const cells = useRef<Cell[]>([]);
  const edgeCells = useRef<Cell[]>([]);
  const parts = useRef<P[]>([]);
  const glyphProbe = useRef<CanvasRenderingContext2D | null>(null);
  const batchRef = useRef<number[][]>(Array.from({ length: COLORS.length * BUCKETS }, () => []));
  const count = compact ? 40 : 110;
  const VH = Math.min(H, viewHeight || H);

  /* ---------- static environment ---------- */
  const build = () => {
    const S = stage.subject;
    const F = stage.frame;
    if (!S.w) return;
    const rng = createRng(0x5eed + Math.round(W) * 31 + Math.round(VH) * 17);
    const g = compact ? 4 : 6;
    const out: Cell[] = [];
    const host = root.current?.getBoundingClientRect();
    const avoid: Rect[] = stage.faces.map((f) => ({ x: f.x - 4, y: f.y - 4, w: f.w + 8, h: f.h + 8 }));
    if (host)
      root.current!.querySelectorAll<HTMLElement>('main [data-echo-avoid], header [data-echo-avoid]').forEach((n) => {
        const r = n.getBoundingClientRect();
        avoid.push({ x: r.left - host.left - 20, y: r.top - host.top - 16, w: r.width + 40, h: r.height + 32 });
      });
    const blocked = (x: number, y: number, s: number) =>
      x < 0 || y < 0 || x > W - s || y > H - s || avoid.some((a) => x + s > a.x && x < a.x + a.w && y + s > a.y && y < a.y + a.h);
    const add = (x: number, y: number, s: number, tone: Tone, a: number, dot = false, edge = false) => {
      if (blocked(x, y, s)) return;
      const live = !dot && rng() < 0.12;
      out.push({ x, y, s, tone, a, dot, live, phase: rng() * Math.PI * 2, speed: 0.4 + rng() * 1.1, edge });
    };
    const pickTone = (warm: number): Tone => {
      const r = rng();
      return r < warm ? 2 : r < warm + 0.3 ? 1 : r < warm + 0.45 ? 3 : 0;
    };
    const snap = (v: number) => Math.round(v / g) * g;

    // 1. The left edge: the group fragments into pixels (strongest, orange-heavy).
    const edgeX = S.x + S.w * (compact ? 0.03 : 0.07);
    const spanOut = compact ? Math.max(24, W * 0.07) : Math.max(90, W * 0.1);
    const spanIn = S.w * (compact ? 0.09 : 0.13);
    const yTop = S.y + S.h * (compact ? 0.12 : 0.1);
    const yBot = Math.min(compact ? S.y + S.h * 0.62 : VH, S.y + S.h);
    for (let y = snap(yTop); y < yBot; y += g) {
      // Heavier in the middle of the edge, thinning at its ends.
      const along = smooth(0, 0.25, (y - yTop) / (yBot - yTop)) * (1 - smooth(0.8, 1, (y - yTop) / (yBot - yTop)));
      for (let x = snap(Math.max(0, edgeX - spanOut)); x < edgeX + spanIn; x += g) {
        const t = x < edgeX ? (edgeX - x) / spanOut : (x - edgeX) / spanIn;
        if (t > 1) continue;
        const n = valueNoise(x * 0.012 + 3.1, y * 0.012);
        const n2 = valueNoise(x * 0.06 + 9, y * 0.06);
        const p = Math.pow(1 - t, 1.6) * smooth(0.3, 0.78, n) * (0.55 + 0.45 * n2) * along * (compact ? 0.7 : 1);
        if (rng() > p) continue;
        // Orange gathers in clusters (where the fine noise is high), gray and bone around them.
        const warm = n2 > 0.5 ? 0.78 : 0.3;
        const big = rng() < (warm > 0.5 ? 0.16 : 0.05) * (1 - t);
        const s = big ? g * 2 - 1 : rng() < 0.6 ? g - 1 : Math.max(1, Math.floor(g / 2));
        add(x, y, s, pickTone(warm), (0.4 + rng() * 0.6) * (1 - t * 0.45), false, true);
      }
    }

    // 2. Hair line: a sparse crown of fragments above the heads.
    for (const f of stage.faces) {
      const n = compact ? 5 : 10;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI * (1.05 + rng() * 0.9); // upper arc
        const r = 0.55 + rng() * 0.25;
        const x = snap(f.x + f.w / 2 + Math.cos(ang) * f.w * r);
        const y = snap(f.y + f.h * 0.4 + Math.sin(ang) * f.h * (r + 0.1));
        add(x, y, rng() < 0.5 ? g - 1 : Math.max(1, Math.floor(g / 2)), pickTone(0.25), 0.25 + rng() * 0.4);
      }
    }

    // 3. Where the group sinks: the bottom of the visible artwork (desktop) / of the portrait (mobile).
    const sinkTop = compact ? F.y + F.h * 0.5 : VH * 0.8;
    const sinkBot = compact ? F.y + F.h * 0.7 : VH;
    for (let y = snap(sinkTop); y < sinkBot; y += g) {
      const depth = (y - sinkTop) / (sinkBot - sinkTop);
      for (let x = snap(S.x); x < S.x + S.w * 0.75; x += g) {
        const n = valueNoise(x * 0.015 + 41, y * 0.015);
        const p = smooth(0.5, 0.9, n) * (1 - (x - S.x) / (S.w * 0.75)) * (0.25 + depth * 0.5) * (compact ? 0.35 : 0.45);
        if (rng() < p) add(x, y, rng() < 0.6 ? g - 1 : Math.floor(g / 2), pickTone(0.3), 0.2 + rng() * 0.45);
      }
    }

    // 4. Halftone dots in the dark around the edge and at the transition towards the text.
    const pitch = compact ? 5 : 7;
    const dotZones: Rect[] = [
      { x: 0, y: S.y - VH * 0.06, w: edgeX + spanIn * 0.3, h: S.h }, // left margin
      { x: S.x, y: Math.max(0, S.y - VH * 0.08), w: S.w, h: VH * 0.1 }, // above the heads
    ];
    if (!compact) dotZones.push({ x: F.x + F.w * 0.84, y: VH * 0.12, w: F.w * 0.22, h: VH * 0.84 }); // art → darkness
    for (const z of dotZones) {
      for (let y = Math.max(0, Math.round(z.y / pitch) * pitch); y < Math.min(H, z.y + z.h); y += pitch) {
        for (let x = Math.max(0, Math.round(z.x / pitch) * pitch); x < Math.min(W, z.x + z.w); x += pitch) {
          const n = valueNoise(x * 0.009 + 17, y * 0.009 + 5);
          // Soft on every side: the zone itself never shows as a shape.
          const e = Math.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y) / (Math.min(z.w, z.h) * 0.45);
          const r = smooth(0.55, 0.95, n) * smooth(0, 1, e) * (compact ? 1 : 1.25);
          if (r < 0.3 || rng() < 0.35) continue;
          add(x, y, r, rng() < 0.7 ? 1 : 0, 0.12 + 0.22 * n, true);
        }
      }
    }

    cells.current = out;
    edgeCells.current = out.filter((c) => c.edge);
    drawStatic();
  };

  const drawStatic = () => {
    const c = staticRef.current;
    if (!c || W < 2 || H < 2) return;
    const { ctx } = fitCanvas(c, W, H);
    ctx.clearRect(0, 0, W, H);
    const list = cells.current.filter((p) => reduced || !p.live);
    for (let tone = 0; tone < COLORS.length; tone++) {
      ctx.fillStyle = COLORS[tone];
      for (let b = 0; b < BUCKETS; b++) {
        ctx.beginPath();
        let any = false;
        for (const p of list) {
          if (p.tone !== tone || Math.min(BUCKETS - 1, Math.floor(p.a * BUCKETS)) !== b) continue;
          any = true;
          if (p.dot) {
            ctx.moveTo(p.x + p.s, p.y);
            ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
          } else ctx.rect(p.x, p.y, p.s, p.s);
        }
        if (!any) continue;
        ctx.globalAlpha = (b + 0.5) / BUCKETS;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- drifting fragments ---------- */
  const inFace = (x: number, y: number) => stage.faces.some((f) => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h);

  const spawn = (p: P | null, warm: boolean): P | null => {
    const src = edgeCells.current;
    if (!src.length) return null;
    for (let attempt = 0; attempt < 8; attempt++) {
      const c = src[Math.floor(Math.random() * src.length)];
      if (inFace(c.x, c.y)) continue;
      const life = 5 + Math.random() * 7;
      const next = p ?? ({} as P);
      // A fragment detaches from its cluster and drifts outward, slowly.
      Object.assign(next, {
        x: c.x,
        y: c.y,
        vx: -(2 + Math.random() * 9),
        vy: (Math.random() - 0.65) * 5,
        life,
        age: warm ? Math.random() * life : 0,
        s: Math.random() < 0.3 ? 0.6 + Math.random() * 0.8 : Math.max(1, c.s * (0.4 + Math.random() * 0.5)),
        dot: false,
        tone: c.tone === 3 ? 1 : c.tone,
        a: 0.3 + Math.random() * 0.5,
        transient: false,
      });
      next.dot = next.s < 1.5;
      return next;
    }
    return null;
  };

  const seed = () => {
    parts.current = parts.current.filter((p) => p.transient);
    for (let i = 0; i < count * 3 && parts.current.length < count; i++) {
      const p = spawn(null, true);
      if (p) parts.current.push(p);
    }
  };

  useEffect(() => {
    const c = liveRef.current;
    if (!c || W < 2 || H < 2) return;
    liveCtx.current = fitCanvas(c, W, H).ctx;
    if (stage.subject.w) {
      build();
      seed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H, VH, reduced]);

  useEffect(
    () =>
      onStageChange(() => {
        // After the text has laid out (it is avoided).
        requestAnimationFrame(() => {
          build();
          seed();
        });
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduced, count, W, H, VH],
  );

  // Echoes: fragments gather around an emerging one; a leaving one turns into squares.
  useEffect(() => {
    if (reduced) return;
    return onEchoBurst((b: EchoBurst) => {
      const live = parts.current.filter((p) => p.transient).length;
      if (b.kind === 'aura') {
        if (live > 300) return;
        const n = compact ? 8 : 16;
        for (let i = 0; i < n; i++) {
          const side = Math.random();
          const x = side < 0.5 ? b.x + (side < 0.25 ? -6 - Math.random() * 26 : b.w + 6 + Math.random() * 26) : b.x + Math.random() * b.w;
          const y = side < 0.5 ? b.y + Math.random() * b.h : b.y + (side < 0.75 ? -Math.random() * 14 : b.h + Math.random() * 14);
          if (inFace(x, y)) continue;
          parts.current.push({
            x: Math.round(x),
            y: Math.round(y),
            vx: (Math.random() - 0.5) * 3,
            vy: -(0.5 + Math.random() * 2.5),
            age: -Math.random() * 1.5,
            life: 3 + Math.random() * 3,
            s: Math.random() < 0.5 ? 2 : 3,
            dot: false,
            tone: b.ember ? 2 : Math.random() < 0.5 ? 1 : 0,
            a: 0.35 + Math.random() * 0.35,
            transient: true,
          });
        }
        return;
      }
      if (!glyphProbe.current) glyphProbe.current = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const gp = glyphProbe.current!;
      const w = Math.ceil(b.w);
      const h = Math.ceil(b.h);
      if (w < 2 || h < 2) return;
      gp.canvas.width = w;
      gp.canvas.height = h;
      gp.clearRect(0, 0, w, h);
      gp.font = b.font;
      gp.direction = 'rtl';
      gp.textAlign = 'center';
      gp.textBaseline = 'middle';
      gp.fillStyle = '#fff';
      b.lines.forEach((line, i) => gp.fillText(line, w / 2, (i + 0.5) * b.lineHeight));
      const data = gp.getImageData(0, 0, w, h).data;
      const step = compact ? 3 : 4;
      const pts: number[] = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 120) pts.push(x, y);
      const budget = compact ? 120 : 240;
      if (live > budget * 2) return;
      const keep = Math.min(1, budget / (pts.length / 2));
      for (let i = 0; i < pts.length; i += 2) {
        if (Math.random() > keep) continue;
        const lx = pts[i];
        parts.current.push({
          x: b.x + lx,
          y: b.y + pts[i + 1],
          vx: -(2 + Math.random() * 9) - (1 - lx / w) * 6, // the left side lets go first, and faster
          vy: (Math.random() - 0.6) * 6,
          age: -(1 - lx / w) * 0.6,
          life: 1.8 + Math.random() * 1.8,
          s: 1 + Math.floor(Math.random() * 2),
          dot: false,
          tone: b.ember ? 2 : Math.random() < 0.35 ? 1 : 0,
          a: 0.45 + Math.random() * 0.3,
          transient: true,
        });
      }
    });
  }, [reduced, compact]);

  /* ---------- frame ---------- */
  const R = compact ? 150 : 260;
  const paint = (time: number, delta: number) => {
    const ctx = liveCtx.current;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    const L = stage.light;
    const push = L.pointer;
    const intro = Math.min(1, Math.max(0, (time - 1.2) / 1.8));
    const items = parts.current;
    for (let i = items.length - 1; i >= 0; i--) {
      const p = items[i];
      p.age += delta;
      if (p.age < 0) continue;
      // Fragments start slow and gather speed as they let go.
      const k = Math.min(1, p.age / 2);
      p.x += p.vx * delta * k;
      p.y += p.vy * delta * k;
      if (!p.transient && p.age < p.life - 0.5 && inFace(p.x, p.y)) p.life = p.age + 0.5;
      if (p.age >= p.life && (p.transient || !spawn(p, false))) items.splice(i, 1);
    }

    // One pass to sort everything into (colour × alpha bucket) batches, then one fill per batch.
    const batches = batchRef.current;
    for (const list of batches) list.length = 0;
    const put = (tone: Tone, alpha: number, x: number, y: number, s: number, dot: boolean) => {
      if (alpha < 0.03) return;
      const b = Math.min(BUCKETS - 1, Math.floor(alpha * BUCKETS));
      batches[(tone === 3 ? 1 : tone) * BUCKETS + b].push(x, y, dot ? -s : s);
    };

    // Twinkling cells, and every cell near the light (the light reveals the environment).
    const R2 = R * R;
    for (const c of cells.current) {
      const dx = c.x - L.x;
      const dy = c.y - L.y;
      const d2 = dx * dx + dy * dy;
      const near = d2 < R2 ? 1 - Math.sqrt(d2) / R : 0;
      if (c.live) put(c.tone, c.a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * c.speed + c.phase))) * intro + near * 0.5, c.x, c.y, c.s, c.dot);
      else if (near > 0) put(c.tone, near * near * (c.dot ? 0.35 : 0.55) * intro, c.x, c.y, c.s, c.dot);
    }

    // Drifting fragments.
    for (const p of items) {
      if (p.age < 0) continue;
      const k = p.age / p.life;
      const dx = p.x - L.x;
      const dy = p.y - L.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const near = Math.max(0, 1 - dist / 320);
      let x = p.x;
      let y = p.y;
      if (push && near > 0.75) {
        x += (dx / (dist + 0.01)) * (near - 0.75) * 40;
        y += (dy / (dist + 0.01)) * (near - 0.75) * 40;
      }
      put(p.tone, p.a * Math.sin(Math.PI * Math.min(1, k)) * (0.6 + near * 0.7) * (p.transient ? 1 : intro), p.dot ? x : Math.round(x), p.dot ? y : Math.round(y), p.s, p.dot);
    }

    for (let i = 0; i < batches.length; i++) {
      const list = batches[i];
      if (!list.length) continue;
      ctx.fillStyle = COLORS[Math.floor(i / BUCKETS)];
      ctx.globalAlpha = ((i % BUCKETS) + 0.5) / BUCKETS;
      ctx.beginPath();
      for (let j = 0; j < list.length; j += 3) {
        const s = list[j + 2];
        if (s < 0) {
          ctx.moveTo(list[j] - s, list[j + 1]);
          ctx.arc(list[j], list[j + 1], -s, 0, Math.PI * 2);
        } else ctx.rect(list[j], list[j + 1], s, s);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  useAnimationLoop(liveRef, paint, !reduced);

  return (
    <>
      <canvas ref={staticRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block h-full w-full" />
      <canvas ref={liveRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block h-full w-full" />
    </>
  );
}
