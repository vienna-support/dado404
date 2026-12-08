/**
 * THE REVEAL: an invisible light field over the hero.
 *
 * A coarse grid of values in 0..1. The light "stamps" it where it passes; every
 * value then fades back towards darkness over a couple of seconds, so what the
 * light uncovers lingers and returns to its original state gradually, without
 * any visible spotlight shape. Written by <ShadowLighting/>, read every frame
 * by the pixel environment and the echoes. Plain typed arrays: no allocation
 * per frame, no React state.
 */
const CELL = 24;
const FADE = 2.2; // seconds for a revealed area to settle back (1/e)

let cols = 0;
let rows = 0;
let field = new Float32Array(0);

export const reveal = {
  cell: CELL,
  get cols() {
    return cols;
  },
  get rows() {
    return rows;
  },
  resize(width: number, height: number) {
    const c = Math.max(1, Math.ceil(width / CELL));
    const r = Math.max(1, Math.ceil(height / CELL));
    if (c === cols && r === rows) return;
    cols = c;
    rows = r;
    field = new Float32Array(c * r);
  },
  /** Fade everything back towards darkness. */
  decay(dt: number) {
    const k = Math.exp(-dt / FADE);
    for (let i = 0; i < field.length; i++) field[i] = field[i] < 0.004 ? 0 : field[i] * k;
  },
  /** Raise the field around (x, y): soft falloff, never above 1. */
  stamp(x: number, y: number, radius: number, amount: number) {
    if (!cols || amount <= 0) return;
    const c0 = Math.max(0, Math.floor((x - radius) / CELL));
    const c1 = Math.min(cols - 1, Math.floor((x + radius) / CELL));
    const r0 = Math.max(0, Math.floor((y - radius) / CELL));
    const r1 = Math.min(rows - 1, Math.floor((y + radius) / CELL));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const d = Math.hypot((c + 0.5) * CELL - x, (r + 0.5) * CELL - y) / radius;
        if (d >= 1) continue;
        const f = 1 - d * d;
        const i = r * cols + c;
        field[i] = Math.min(1, field[i] + amount * f * f);
      }
    }
  },
  /** Field value at a point (bilinear, so nothing reads as blocks). */
  at(x: number, y: number) {
    if (!cols) return 0;
    const fx = Math.min(cols - 1, Math.max(0, x / CELL - 0.5));
    const fy = Math.min(rows - 1, Math.max(0, y / CELL - 0.5));
    const c = Math.floor(fx);
    const r = Math.floor(fy);
    const c2 = Math.min(cols - 1, c + 1);
    const r2 = Math.min(rows - 1, r + 1);
    const tx = fx - c;
    const ty = fy - r;
    const a = field[r * cols + c] + (field[r * cols + c2] - field[r * cols + c]) * tx;
    const b = field[r2 * cols + c] + (field[r2 * cols + c2] - field[r2 * cols + c]) * tx;
    return a + (b - a) * ty;
  },
  /** Raw cell value (for iterating only the revealed cells). */
  cellValue(i: number) {
    return field[i];
  },
};
