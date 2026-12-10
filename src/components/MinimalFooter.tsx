import { motion } from 'framer-motion';
import { content } from '../content';

/**
 * The footer: one quiet line at the bottom of the screen. Platform text
 * (muted), the satirical signature (subtle orange) at the RTL start, the
 * domain (left to right, spaced capitals) at the end. Text from content.json
 * → footer.
 *
 * It sits in the flow below the hero text (never over it). The whole strip is
 * [data-echo-avoid], so echoes and stickers keep out of it; the pixel
 * environment only keeps clear of its two text blocks, so the clusters along
 * the bottom of the portrait stay. Non-interactive; fades in with the header.
 */
export function MinimalFooter() {
  const { platform, signature, domain } = content.footer;
  return (
    <motion.footer
      data-echo-avoid
      className="relative z-10 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 pt-2 pb-[max(0.875rem,calc(env(safe-area-inset-bottom)+0.5rem))] font-body text-[0.7rem] leading-relaxed text-bone/40 sm:gap-x-6 sm:px-8 lg:px-[max(3.5rem,4vw)] lg:pt-0 lg:pb-6 lg:text-xs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.6 }}
    >
      <p data-echo-avoid className="flex flex-wrap items-baseline gap-x-2.5">
        <span>{platform}</span>
        <span aria-hidden="true" className="inline-block size-[3px] translate-y-[-0.2em] bg-bone/25" />
        <span className="text-ember/75">{signature}</span>
      </p>
      <p data-echo-avoid dir="ltr" className="tracking-[0.14em] text-bone/30 sm:tracking-[0.22em]">
        {domain}
      </p>
    </motion.footer>
  );
}
