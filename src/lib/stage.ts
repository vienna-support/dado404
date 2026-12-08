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
  /** Bounding box of the people, hero coordinates. */
  subject: { x: 0, y: 0, w: 0, h: 0 } as Rect,
  layout: 'desktop' as 'desktop' | 'mobile',
  /** Desktop: x where the text column begins (hero px); 0 on mobile. */
  textLeft: 0,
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

/**
 * Echo → pixel environment. `aura`: an echo emerges, a few fragments gather
 * around it. `dissolve`: it leaves, its glyphs are handed over as squares.
 */
export type EchoBurst = {
  kind: 'aura' | 'dissolve';
  lines: string[];
  font: string;
  lineHeight: number;
  x: number;
  y: number;
  w: number;
  h: number;
  ember: boolean;
};
const bursts = new Set<(b: EchoBurst) => void>();
export function onEchoBurst(fn: (b: EchoBurst) => void) {
  bursts.add(fn);
  return () => void bursts.delete(fn);
}
export function emitEchoBurst(b: EchoBurst) {
  bursts.forEach((fn) => fn(b));
}
