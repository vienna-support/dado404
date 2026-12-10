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

/**
 * Sticker → pixel environment. `trail`: a few orange squares left behind (the
 * rocket). `image`: a sticker dissolves; its own pixels are sampled and handed
 * over as squares.
 */
export type PixelEvent =
  | { kind: 'trail'; x: number; y: number; vx: number; vy: number }
  | { kind: 'image'; img: HTMLImageElement; x: number; y: number; w: number; h: number };
const pixelEvents = new Set<(e: PixelEvent) => void>();
export function onPixelEvent(fn: (e: PixelEvent) => void) {
  pixelEvents.add(fn);
  return () => void pixelEvents.delete(fn);
}
export function emitPixelEvent(e: PixelEvent) {
  pixelEvents.forEach((fn) => fn(e));
}

/** Ask the echo system to bring up a given phrase near a point, if there is room (ambient only). */
export type EchoRequest = { text: string; x: number; y: number; radius: number };
const echoRequests = new Set<(r: EchoRequest) => void>();
export function onEchoRequest(fn: (r: EchoRequest) => void) {
  echoRequests.add(fn);
  return () => void echoRequests.delete(fn);
}
export function requestEcho(r: EchoRequest) {
  echoRequests.forEach((fn) => fn(r));
}
