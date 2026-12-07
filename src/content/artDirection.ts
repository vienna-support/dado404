/**
 * Art direction for the hero artwork (art/source/group.png, the tall group
 * composition), shared by desktop and mobile.
 *
 * All boxes are fractions of the image (x, y, w, h in 0..1), so they hold at
 * any resolution.
 *
 *  faces     protected areas: no particle, pixel cluster or echo ever covers them
 *  subject   bounding box of the people; pixels gather and leave at its edges
 *  hairTop   fraction of the image height where the highest head begins
 *  faceEnd   fraction of the image height where the last face ends
 */
export type Box = readonly [x: number, y: number, w: number, h: number];
export type Layout = 'desktop' | 'mobile';
export type Direction = { faces: readonly Box[]; subject: Box; hairTop: number; faceEnd: number };

const W = 941;
const H = 1672;
const frac = ([x, y, w, h]: readonly [number, number, number, number]): Box => [x / W, y / H, w / W, h / H];

export const group: Direction = {
  faces: [
    [85, 160, 175, 180], // glasses
    [270, 150, 210, 220], // cap
    [530, 100, 200, 210], // curls, top
    [750, 280, 160, 150], // cap, far right
    [45, 360, 295, 290], // girl, left
    [335, 370, 355, 360], // curls, centre
    [690, 570, 251, 260], // phone
  ].map((b) => frac(b as [number, number, number, number])),
  subject: frac([20, 70, 921, 1180]),
  hairTop: 70 / H,
  faceEnd: 930 / H,
};

/**
 * Masks (where the picture emerges from / sinks into darkness) and the shade
 * above it (one side in shadow, directional light from the upper left).
 * `visibleEnd` is the fraction of the image height that is still on screen.
 */
export const shadow = {
  desktop: (visibleEnd: number) => {
    const end = Math.min(1, visibleEnd);
    const solid = Math.max(0.5, end - 0.24);
    return {
      mask: [
        `linear-gradient(to bottom, transparent 0%, #000 7%, #000 ${(solid * 100).toFixed(1)}%, transparent ${(end * 100).toFixed(1)}%)`,
        'linear-gradient(to right, transparent 0%, #000 9%, #000 86%, transparent 100%)',
      ].join(', '),
      shade: [
        // the side that turns away from the light, towards the text
        'linear-gradient(98deg, transparent 50%, rgb(5 5 5 / 0.55) 84%, rgb(5 5 5 / 0.85) 100%)',
        // depth where the group sinks into the floor of the screen
        `linear-gradient(to bottom, transparent ${((solid - 0.12) * 100).toFixed(1)}%, rgb(5 5 5 / 0.7) ${(end * 100).toFixed(1)}%)`,
        // a soft hollow at the lower left, where the pixels gather
        'radial-gradient(ellipse 38% 26% at 0% 58%, rgb(5 5 5 / 0.6), transparent 80%)',
      ].join(', '),
    };
  },
  mobile: {
    mask: 'linear-gradient(to bottom, transparent 0%, #000 4%, #000 50%, transparent 78%), linear-gradient(to right, transparent 0%, #000 5%, #000 95%, transparent 100%)',
    shade:
      'linear-gradient(to bottom, transparent 40%, rgb(5 5 5 / 0.75) 70%), radial-gradient(ellipse 60% 40% at 100% 60%, rgb(5 5 5 / 0.5), transparent 80%)',
  },
};
