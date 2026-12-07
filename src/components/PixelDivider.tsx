import { useMemo } from 'react';
import { createRng } from '../lib/random';

/** A rule that breaks apart into pixels toward the left (the dissolve direction). */
export function PixelDivider({ seed = 3, className }: { seed?: number; className?: string }) {
  const cells = useMemo(() => {
    const rng = createRng(seed);
    const out: { x: number; y: number; ember: boolean; o: number }[] = [];
    for (let x = 0; x < 120; x++) {
      const keep = x / 120; // 0 at left → sparse, 1 at right → solid
      for (let y = 0; y < 3; y++) {
        if (rng() < keep * keep * 1.1 + 0.04) out.push({ x, y, ember: rng() < 0.12 + (1 - keep) * 0.2, o: 0.25 + keep * 0.75 });
      }
    }
    return out;
  }, [seed]);
  return (
    <svg viewBox="0 0 480 12" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x * 4}
          y={c.y * 4}
          width="3"
          height="3"
          fill={c.ember ? '#FF591F' : '#F2F0EA'}
          opacity={c.ember ? 0.9 : c.o * 0.5}
        />
      ))}
    </svg>
  );
}
