import { motion } from 'framer-motion';
import { project } from '../content/copy';
import { PixelMark } from './PixelMark';

/** The only navigation on a single-screen experience: the brand, as a home link. */
export function MinimalNavigation({ showHint }: { showHint: boolean }) {
  return (
    <motion.header
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 lg:px-14 lg:pt-9"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.4 }}
    >
      <a
        href="/"
        data-echo-avoid
        className="pointer-events-auto flex items-center gap-3 font-display text-[0.95rem] font-bold text-bone/90 transition-colors hover:text-bone"
        aria-label={`${project.name}: الصفحة الرئيسية`}
      >
        <PixelMark className="size-6" />
        <span>{project.name}</span>
      </a>
      {showHint && (
        // Minimal interaction indicator, mouse devices only; nothing depends on it.
        <p data-echo-avoid aria-hidden="true" className="hidden items-center gap-2.5 font-body text-sm text-bone/40 [@media(hover:hover)_and_(pointer:fine)]:flex">
          <span className="relative grid size-3 place-items-center">
            <span className="absolute size-3 rounded-full border border-ember/60 motion-safe:animate-ping [animation-duration:3s]" />
            <span className="size-1.5 rounded-full bg-ember" />
          </span>
          حرّك الضوء
        </p>
      )}
    </motion.header>
  );
}
