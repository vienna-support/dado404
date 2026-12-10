import { motion } from 'framer-motion';
import { brand, content } from '../content';
import { PixelMark } from './PixelMark';

type Props = {
  /** Show the light control (desktop, mouse, motion allowed). */
  showLight: boolean;
  lightOn: boolean;
  onToggleLight: () => void;
};

/**
 * The only navigation on a single-screen experience: the brand (top right in
 * RTL), as a home link, and the light control (top left). The control is a
 * real toggle: on, the light follows the mouse; off, it returns to its own
 * slow path.
 */
export function MinimalNavigation({ showLight, lightOn, onToggleLight }: Props) {
  const toggle = content.navigation.lightToggle;
  return (
    <motion.header
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 lg:px-[max(3.5rem,4vw)] lg:pt-9"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.4 }}
    >
      <a
        href="/"
        data-echo-avoid
        className="pointer-events-auto flex items-center gap-3 font-display text-[0.95rem] font-bold text-bone/90 transition-colors hover:text-bone lg:text-[1.05rem]"
        aria-label={brand.homeLinkLabel}
      >
        <PixelMark className="size-6" />
        <span>{brand.name}</span>
      </a>
      {showLight && (
        <button
          type="button"
          data-echo-avoid
          aria-pressed={lightOn}
          title={lightOn ? toggle.tooltipOn : toggle.tooltipOff}
          onClick={onToggleLight}
          className="group pointer-events-auto -m-2 flex cursor-pointer items-center gap-2.5 rounded-full p-2 font-body text-sm text-bone/50 transition-colors hover:text-bone/85"
        >
          <span className="relative grid size-3 place-items-center" aria-hidden="true">
            <span
              className={`absolute size-3 rounded-full border border-ember/60 transition-opacity duration-500 [animation-duration:3s] ${lightOn ? 'opacity-100 motion-safe:animate-ping' : 'opacity-0'}`}
            />
            <span className={`size-1.5 rounded-full transition-colors duration-500 ${lightOn ? 'bg-ember' : 'bg-ash'}`} />
          </span>
          {toggle.label}
        </button>
      )}
    </motion.header>
  );
}
