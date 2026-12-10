/**
 * Visual effects, each independently switchable for comparison and rollback.
 * Set a flag to `false` and rebuild: the layer falls back to the 2.0 behaviour
 * (or disappears, for purely additive effects). Nothing essential depends on any.
 */
export const effects = {
  /** THE REVEAL: an invisible light field that follows the pointer (desktop) or drifts (mobile), with a memory that fades. */
  revealField: true,
  /** Hidden expressions that only become readable where the reveal field passes. */
  deepEchoes: true,
  /** A fine shadow texture in the darkness, only visible inside the reveal field. */
  revealTexture: true,
  /** Mobile: a touch leaves a brief reveal where it lands (passive, never blocks scrolling). */
  touchReveal: true,
  /** Pixels that bridge the artwork and the typography across the centre. */
  pixelBridge: true,
  /** Fragments gather around an emerging echo. */
  echoAura: true,
  /** The soft brighter view of the artwork under the light (kept very subtle). */
  litWindow: true,
  /** The slow drift of the shade above the artwork. */
  shadowDrift: true,
  /** Digital Echoes 2.0: more simultaneous expressions at several depths (off: the 2.0 density). */
  denseEchoes: true,
  /** The sticker engine (all four characters). */
  stickers: true,
  /** Individual characters. */
  stickerRocket: true,
  stickerDadoAlien: true,
  stickerManAlien: true,
  stickerManThinking: true,
  /** The rocket's orange pixel trail. */
  stickerTrail: true,
} as const;
