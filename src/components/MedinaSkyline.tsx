import { useId, useMemo } from 'react';
import { createRng } from '../lib/random';

type Block = { x: number; w: number; h: number; dome?: boolean; arch?: boolean };

const GROUND = 200;

function buildBlocks(seed: number, from: number, to: number, minH: number, maxH: number): Block[] {
  const rng = createRng(seed);
  const blocks: Block[] = [];
  let x = from;
  while (x < to) {
    const w = 26 + Math.floor(rng() * 6) * 10;
    blocks.push({ x, w, h: minH + Math.floor(rng() * ((maxH - minH) / 5)) * 5, dome: rng() < 0.22, arch: rng() < 0.55 });
    x += w - (rng() < 0.4 ? 6 : 0);
  }
  return blocks;
}

/**
 * A Tunisian medina at night — whitewashed cubes, domes, arched doors and a
 * square, tiered minaret — rendered as a pixel-screen silhouette with a faint
 * reflection. Pure SVG: scales crisply and weighs a few KB.
 */
export function MedinaSkyline({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const back = useMemo(() => buildBlocks(7, 0, 1200, 24, 62), []);
  const front = useMemo(() => buildBlocks(31, 260, 1200, 34, 86), []);

  const pix = `pix-${uid}`;
  const pixFine = `pixf-${uid}`;
  const fade = `fade-${uid}`;
  const fadeMask = `fadem-${uid}`;
  const refl = `refl-${uid}`;
  const reflMask = `reflm-${uid}`;

  const silhouette = (blocks: Block[]) =>
    blocks.map((b) => (
      <g key={b.x}>
        <rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} />
        {b.dome && <path d={`M${b.x + b.w * 0.2} ${GROUND - b.h} a ${b.w * 0.3} ${b.w * 0.3} 0 0 1 ${b.w * 0.6} 0z`} />}
      </g>
    ));

  return (
    <svg
      viewBox="0 0 1200 280"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={pix} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect x="0.5" y="0.5" width="4.2" height="4.2" fill="#F2F0EA" />
        </pattern>
        <pattern id={pixFine} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="2.5" height="2.5" fill="#F2F0EA" />
        </pattern>
        <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
        </linearGradient>
        <mask id={fadeMask} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="280">
          <rect width="1200" height="280" fill={`url(#${fade})`} />
        </mask>
        <linearGradient id={refl} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={reflMask} maskUnits="userSpaceOnUse" x="0" y={GROUND} width="1200" height="80">
          <rect y={GROUND} width="1200" height="80" fill={`url(#${refl})`} />
        </mask>
      </defs>

      <g mask={`url(#${fadeMask})`}>
        {/* Far roofs */}
        <g fill={`url(#${pixFine})`} opacity="0.32">
          {silhouette(back)}
        </g>

        {/* Near medina */}
        <g fill={`url(#${pix})`} opacity="0.9">
          {silhouette(front)}
          {/* Tiered square minaret */}
          <rect x="958" y="92" width="74" height={GROUND - 92} />
          <rect x="970" y="62" width="50" height="32" />
          <rect x="980" y="40" width="30" height="24" />
          <path d="M982 40 a13 13 0 0 1 26 0z" />
          <rect x="993.5" y="14" width="3" height="16" />
          {/* Crenellations */}
          {[958, 970, 982, 994, 1006, 1018].map((x) => (
            <rect key={x} x={x} y="86" width="7" height="7" />
          ))}
        </g>

        {/* Doors and windows cut back to the night */}
        <g fill="#080808">
          {front
            .filter((b) => b.arch && b.h > 44)
            .map((b) => {
              const cx = b.x + b.w / 2;
              return (
                <path key={b.x} d={`M${cx - 6} ${GROUND} v-16 a6 6 0 0 1 12 0 v16z`} />
              );
            })}
          <path d="M986 200 v-34 a9 9 0 0 1 18 0 v34z" />
          <rect x="991" y="112" width="8" height="18" rx="4" />
          <rect x="991" y="70" width="8" height="14" rx="4" />
        </g>
        {/* A few lit windows */}
        <g fill="#FF591F">
          <rect x="1001" y="140" width="4" height="4" />
          <rect x="702" y={GROUND - 30} width="4" height="4" />
          <rect x="488" y={GROUND - 22} width="4" height="4" opacity="0.7" />
        </g>
      </g>

      {/* Reflection on the water / wet ground */}
      <g mask={`url(#${reflMask})`} opacity="0.55">
        <g transform={`translate(0 ${GROUND * 2}) scale(1 -1)`} fill={`url(#${pixFine})`}>
          {silhouette(front)}
          <rect x="958" y="92" width="74" height={GROUND - 92} />
        </g>
      </g>
      <rect x="0" y={GROUND} width="1200" height="1" fill="#FF591F" opacity="0.35" />
    </svg>
  );
}
