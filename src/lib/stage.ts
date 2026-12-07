/**
 * Shared, mutable scene state for the hero layers. Written by the layer that
 * owns it, read every frame by the others: no React state, no re-renders.
 */
export type Rect = { x: number; y: number; w: number; h: number };

export const stage = {
  /** Where the artwork is drawn, in hero (CSS px) coordinates. */
  frame: { x: 0, y: 0, w: 0, h: 0 } as Rect,
  /** Protected face areas, hero coordinates (padded). */
  faces: [] as Rect[],
  /** Edges of the subject that dissolve into particles, hero coordinates. */
  subject: { x: 0, y: 0, w: 0, h: 0 } as Rect,
  dissolve: [] as Array<'left' | 'right' | 'top' | 'bottom'>,
  /** Light position in hero coordinates; `pointer` = following a mouse. */
  light: { x: 0, y: 0, pointer: false },
  version: 0,
};

const listeners = new Set<() => void>();
export function onStageChange(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
export function stageChanged() {
  stage.version++;
  listeners.forEach((fn) => fn());
}

/** An echo that dissolves into pixels: its glyphs are handed to the particle layer. */
export type EchoBurst = { text: string; font: string; x: number; y: number; w: number; h: number; ember: boolean };
const bursts = new Set<(b: EchoBurst) => void>();
export function onEchoBurst(fn: (b: EchoBurst) => void) {
  bursts.add(fn);
  return () => void bursts.delete(fn);
}
export function emitEchoBurst(b: EchoBurst) {
  bursts.forEach((fn) => fn(b));
}
