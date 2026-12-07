/**
 * Art direction for the hero artwork, per layout and per kind of asset.
 *
 *  - portrait:       the Shadow Generation portrait (one face). NOT DELIVERED
 *                    YET: the values below are defaults for a single head in
 *                    the left-centre of the frame, to be checked against the
 *                    real asset.
 *  - group-interim:  the approved group artwork, used until the portrait exists.
 *
 * All boxes are fractions of the image (x, y, w, h in 0..1), so they hold at
 * any resolution.
 *
 *  faces     protected areas: no particle and no echo ever covers them
 *  subject   the bounding box of the people; particles leave its `dissolve` edges
 *  faceEnd   (mobile) fraction of the image height where the last face ends;
 *            the image is sized so this stays above the headline
 *  span      (desktop) share of the viewport width the subject should occupy
 *  mask      CSS mask: where the image emerges from / sinks into darkness
 *  shade     CSS background of the darkness layer above the image (one side in
 *            shadow, depth at the cut edges); it drifts slowly
 */
export type Box = readonly [x: number, y: number, w: number, h: number];
export type Edge = 'left' | 'right' | 'top' | 'bottom';
export type Direction = {
  faces: readonly Box[];
  subject: Box;
  dissolve: readonly Edge[];
  faceEnd: number;
  span: number;
  mask: string;
  shade: string;
};
export type ArtKind = 'portrait' | 'group-interim';
export type Layout = 'desktop' | 'mobile';

/** Source-pixel boxes → fractions. */
const frac = (w: number, h: number, boxes: ReadonlyArray<readonly [number, number, number, number]>): Box[] =>
  boxes.map(([x, y, bw, bh]) => [x / w, y / h, bw / w, bh / h] as const);

const groupDesktopFaces = frac(1672, 941, [
  [165, 205, 185, 185], // cap
  [365, 160, 160, 170], // glasses
  [535, 110, 175, 200], // curls, top
  [800, 225, 170, 185], // hijab
  [955, 140, 190, 200], // right, top
  [395, 390, 265, 260], // curls, front
  [690, 550, 200, 235], // phone, face
  [995, 530, 195, 200], // right, bottom
]);
const groupMobileFaces = frac(941, 1672, [
  [85, 160, 175, 180], // glasses
  [270, 150, 210, 220], // cap
  [530, 100, 200, 210], // curls, top right
  [750, 280, 160, 150], // cap, far right
  [45, 360, 295, 290], // girl, left
  [335, 370, 355, 360], // curls, centre
  [690, 570, 251, 260], // phone, face
]);

export const artDirection: Record<ArtKind, Record<Layout, Direction>> = {
  'group-interim': {
    desktop: {
      faces: groupDesktopFaces,
      subject: [40 / 1672, 90 / 941, 1240 / 1672, 851 / 941],
      dissolve: ['left', 'bottom', 'top'],
      faceEnd: 1,
      span: 0.6,
      mask:
        'radial-gradient(ellipse 60% 74% at 42% 46%, #000 62%, transparent 100%), linear-gradient(to top, transparent 0%, #000 24%, #000 90%, transparent 100%), linear-gradient(to right, transparent 0%, #000 7%, #000 88%, transparent 100%)',
      shade:
        'radial-gradient(ellipse 40% 50% at 0% 100%, rgb(5 5 5 / 0.9), transparent 70%), linear-gradient(100deg, transparent 52%, rgb(5 5 5 / 0.62) 82%), radial-gradient(ellipse 50% 30% at 40% 0%, rgb(5 5 5 / 0.5), transparent 80%)',
    },
    mobile: {
      faces: groupMobileFaces,
      subject: [20 / 941, 80 / 1672, 921 / 941, 1150 / 1672],
      dissolve: ['left', 'bottom'],
      faceEnd: 0.56,
      span: 1,
      mask:
        'linear-gradient(to bottom, transparent 0%, #000 5%, #000 50%, transparent 82%), linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)',
      shade:
        'linear-gradient(to bottom, transparent 40%, rgb(5 5 5 / 0.75) 70%), radial-gradient(ellipse 60% 40% at 100% 60%, rgb(5 5 5 / 0.55), transparent 80%)',
    },
  },
  portrait: {
    desktop: {
      faces: [[0.3, 0.18, 0.34, 0.5]],
      subject: [0.12, 0.05, 0.7, 0.95],
      dissolve: ['left', 'bottom'],
      faceEnd: 1,
      span: 0.6,
      mask:
        'radial-gradient(ellipse 58% 70% at 46% 44%, #000 58%, transparent 100%), linear-gradient(to top, transparent 0%, #000 26%, #000 90%, transparent 100%), linear-gradient(to right, transparent 0%, #000 7%, #000 90%, transparent 100%)',
      shade:
        'linear-gradient(95deg, transparent 48%, rgb(5 5 5 / 0.7) 78%), radial-gradient(ellipse 45% 55% at 0% 100%, rgb(5 5 5 / 0.9), transparent 70%)',
    },
    mobile: {
      faces: [[0.22, 0.12, 0.56, 0.4]],
      subject: [0.05, 0.04, 0.9, 0.7],
      dissolve: ['left', 'bottom'],
      faceEnd: 0.55,
      span: 1,
      mask: 'linear-gradient(to bottom, transparent 0%, #000 5%, #000 50%, transparent 84%), linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)',
      shade: 'linear-gradient(to bottom, transparent 42%, rgb(5 5 5 / 0.75) 72%)',
    },
  },
};
