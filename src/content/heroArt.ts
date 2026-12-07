/**
 * Art direction for the two pre-rendered hero assets
 * (src/assets/hero/hero-desktop.webp, hero-mobile.webp — see scripts/prepare-hero.mjs).
 *
 * Coordinates are in the SOURCE image's pixels, so they stay correct at any
 * display size. If an asset is replaced by a different composition, update its
 * `faces` and `group` here.
 *
 *  - faces: protected rectangles. Particles never spawn or drift across them and
 *           the background expressions keep out of them.
 *  - group: the bounding box of the people; particles are emitted around its
 *           rim (mostly left and bottom) and inside the gaps between faces.
 */
export type Box = readonly [x: number, y: number, w: number, h: number];

export type HeroArt = {
  /** Intrinsic size of the composition the boxes were measured on. */
  width: number;
  height: number;
  faces: readonly Box[];
  group: Box;
};

export const desktopArt: HeroArt = {
  width: 1672,
  height: 941,
  faces: [
    [165, 205, 185, 185], // cap
    [365, 160, 160, 170], // glasses
    [535, 110, 175, 200], // curls, top
    [800, 225, 170, 185], // hijab
    [955, 140, 190, 200], // right, top
    [395, 390, 265, 260], // curls, front
    [690, 550, 200, 235], // phone, face
    [820, 770, 190, 140], // phone, hands
    [995, 530, 195, 200], // right, bottom
  ],
  group: [40, 90, 1240, 851],
};

export const mobileArt: HeroArt = {
  width: 941,
  height: 1672,
  faces: [
    [85, 160, 175, 180], // glasses
    [270, 150, 210, 220], // cap
    [530, 100, 200, 210], // curls, top right
    [750, 280, 160, 150], // cap, far right
    [45, 360, 295, 290], // girl, left
    [335, 370, 355, 360], // curls, centre
    [690, 570, 251, 260], // phone, face
    [800, 810, 141, 110], // phone, hands
  ],
  group: [20, 80, 921, 1150],
};
