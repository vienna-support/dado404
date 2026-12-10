/**
 * Tuning for the living layers: Digital Echoes density and the sticker engine.
 * Everything here is safe to change; each feature also has an on/off flag in
 * ./effects.ts.
 */

/** Digital Echoes 2.0: independent "slots" per depth, each with its own staggered rhythm. */
export const echoConfig = {
  /** Seconds between a slot's echo leaving and its next one appearing (random in range). */
  gap: [3, 6] as const,
  /** Simultaneous echoes per depth. Totals: desktop ≈ 12, mobile ≈ 4 (fewer if no free space; mobile kept low for readability). */
  slots: {
    desktop: { faint: 4, medium: 4, ember: 1, deep: 3 },
    mobile: { faint: 1, medium: 2, ember: 0, deep: 1 },
  },
  /** How long an echo stays readable before it leaves (seconds, random in range). */
  hold: { faint: [9, 15], medium: [5, 8], ember: [4, 6] } as const,
  /** The orange highlight is rare: chance that the ember slot shows anything on a turn. */
  emberChance: 0.55,
  /** Readable echoes per composition zone (at most one of them faint). */
  perZone: 2,
  /** Small phones (< 380 px) keep one less faint echo. */
  narrowPhone: 380,
};

/** The sticker engine. Sizes are CSS px for the sticker's longest side. */
export const stickerConfig = {
  size: { desktop: [90, 130] as const, mobile: [60, 85] as const },
  maxActive: { desktop: 2, mobile: 1 },
  /** Seconds between appearances (random in range), measured from the last start. */
  interval: [8, 20] as const,
  /** First appearance, after the entrance has settled. */
  firstDelay: [7, 11] as const,
  /** Typical time on screen (seconds). */
  duration: [3, 6] as const,
  /** Relative frequency of each character; the rocket is the rare event. */
  weights: { rocket: 0.12, dadoAlien: 0.32, manAlien: 0.28, manThinking: 0.28 },
  /** Never two rocket flights within this many seconds. */
  rocketCooldown: 45,
  /** Chance that the thinking man appears near its ambient expression, content.json → stickers.thinkingEcho (no bubble, no attribution). */
  thinkingNearEcho: 0.35,
  /** Chance that the surprised man peeks in right after Dado and his alien (desktop: two at once). */
  pairChance: 0.35,
  /** Safe area: margins kept free at the top (header) and the other edges, in CSS px. */
  safe: { top: { desktop: 96, mobile: 64 }, edge: 12 },
  /** Clearance around faces, headline, logo and text. */
  clearance: 16,
};
