import { useEffect, useRef, type RefObject } from 'react';

type Frame = (time: number, delta: number) => void;

/**
 * requestAnimationFrame loop that pauses when the element leaves the viewport
 * or the tab is hidden. `frame` may change between renders without restarting.
 */
export function useAnimationLoop(target: RefObject<Element | null>, frame: Frame, enabled = true) {
  const frameRef = useRef(frame);
  frameRef.current = frame;

  useEffect(() => {
    const el = target.current;
    if (!enabled || !el) return;

    let raf = 0;
    let last = 0;
    let inView = true;
    const start = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      frameRef.current((now - start) / 1000, delta);
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (!raf && inView && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) play();
      else stop();
    });
    io.observe(el);
    const onVisibility = () => (document.hidden ? stop() : play());
    document.addEventListener('visibilitychange', onVisibility);
    play();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [target, enabled]);
}
