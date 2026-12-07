import { motion } from 'framer-motion';

/*
 * The environment: absolute black with a few pools of deeper shadow for depth,
 * and a very fine halftone texture that only lives in the dark half of the
 * screen, opposite the portrait. Pure CSS, no animation loop.
 */
export function ShadowBackground() {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 bg-ink"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            // Pools of depth on the typography side only; behind the portrait the black stays absolute.
            'radial-gradient(ellipse 45% 40% at 88% 92%, #0c0c0c 0%, transparent 75%), radial-gradient(ellipse 30% 25% at 92% 6%, #0a0a0a 0%, transparent 80%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(circle, #f2f0ea 0.65px, transparent 1.1px)',
          backgroundSize: '6px 6px',
          maskImage: 'radial-gradient(ellipse 50% 55% at 82% 70%, #000 0%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 50% 55% at 82% 70%, #000 0%, transparent 100%)',
        }}
      />
    </motion.div>
  );
}
