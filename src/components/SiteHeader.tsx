import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { nav, project } from '../content/copy';
import { PixelMark } from './PixelMark';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <a
        href="#manifesto"
        className="sr-only z-[80] bg-ember px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-4 focus:right-4"
      >
        تعدّى للمحتوى
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled && !open ? 'bg-ink/70 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-14">
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'سكّر القائمة' : 'حلّ القائمة'}
            className="group relative -m-2 grid size-12 place-items-center"
          >
            <span className="flex w-9 flex-col items-end gap-[7px]" aria-hidden="true">
              <span
                className={`h-[3px] bg-bone transition-all duration-500 ease-out-expo ${
                  open ? 'w-9 translate-y-[10px] -rotate-45' : 'w-9'
                }`}
              />
              <span className={`h-[3px] bg-bone transition-all duration-300 ${open ? 'w-0 opacity-0' : 'w-7 group-hover:w-9'}`} />
              <span
                className={`h-[3px] bg-bone transition-all duration-500 ease-out-expo ${
                  open ? 'w-9 -translate-y-[10px] rotate-45' : 'w-9'
                }`}
              />
            </span>
          </button>

          <a href="#top" className="flex items-center gap-3" aria-label={project.name}>
            <span className="display hidden text-base font-bold text-bone/90 sm:inline">{project.name}</span>
            <PixelMark className="size-7" />
          </a>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            aria-label="القائمة الرئيسية"
            className="fixed inset-0 z-40 flex flex-col justify-center overflow-hidden bg-ink px-6 sm:px-12 lg:px-24"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,#181818_1px,transparent_1px),linear-gradient(to_bottom,#181818_1px,transparent_1px)] [background-size:24px_24px]"
            />
            <ol className="relative space-y-2 sm:space-y-4">
              {nav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-5 py-1"
                  >
                    <span className="font-body text-sm tabular-nums text-ember" dir="ltr">
                      0{i + 1}
                    </span>
                    <span className="display text-[clamp(3rem,10vw,7.5rem)] text-bone transition-colors duration-300 group-hover:text-ember group-focus-visible:text-ember">
                      {item.label}
                    </span>
                  </a>
                </motion.li>
              ))}
            </ol>
            <p className="relative mt-14 max-w-md font-body text-bone/50">{project.support}</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
