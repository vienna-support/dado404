import { useEffect, useRef, type RefObject } from 'react';
import { stage, onStageChange } from '../lib/stage';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

/*
 * Interactive light. No DOM of its own: it drives the lit window inside
 * <HeroArtwork/> (transforms only), the opacity of nearby echoes (revealed
 * locally), and `stage.light` for the particles.
 *
 * Desktop with a mouse: the light eases towards the pointer.
 * Otherwise (touch, idle): a slow autonomous path over the faces.
 * Nothing essential depends on it; reduced motion keeps it still.
 */
type Props = { root: RefObject<HTMLElement | null>; reduced: boolean; compact: boolean };

export function ShadowLighting({ root, reduced, compact }: Props) {
  const pointer = useRef({ x: 0, y: 0, active: false, last: 0 });
  const cur = useRef({ x: -1, y: -1, o: 0 });
  const els = useRef<{ win: HTMLElement | null; inner: HTMLElement | null; version: number }>({ win: null, inner: null, version: -1 });
  const size = compact ? 300 : 540;

  // Centre of the faces: where the light rests and around which it wanders.
  const home = () => {
    const f = stage.faces.length ? stage.faces : [stage.frame];
    const x = f.reduce((s, r) => s + r.x + r.w / 2, 0) / f.length;
    const y = f.reduce((s, r) => s + r.y + r.h / 2, 0) / f.length;
    return { x, y };
  };

  const apply = (x: number, y: number, o: number) => {
    const el = root.current;
    if (!el) return;
    stage.light.x = x;
    stage.light.y = y;
    if (els.current.version !== stage.version || !els.current.win?.isConnected) {
      els.current = {
        win: el.querySelector<HTMLElement>('[data-light-window]'),
        inner: el.querySelector<HTMLElement>('[data-light-inner]'),
        version: stage.version,
      };
    }
    // Echoes near the light become more legible (opacity only: no repaint).
    el.querySelectorAll<HTMLElement>('[data-echo]').forEach((n) => {
      const d = Math.hypot(Number(n.dataset.cx) - x, Number(n.dataset.cy) - y);
      n.style.opacity = (0.6 + 0.4 * Math.max(0, 1 - d / 420)).toFixed(2);
    });
    const { win, inner } = els.current;
    if (win && inner) {
      const lx = x - stage.frame.x - size / 2;
      const ly = y - stage.frame.y - size / 2;
      win.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
      inner.style.transform = `translate3d(${(-lx).toFixed(1)}px, ${(-ly).toFixed(1)}px, 0)`;
      win.style.opacity = o.toFixed(3);
    }
  };

  useEffect(() => {
    root.current?.style.setProperty('--light-size', `${size}px`);
  }, [root, size]);

  // Static light for reduced motion (and an initial position for everyone).
  useEffect(
    () =>
      onStageChange(() => {
        const h = home();
        if (cur.current.x < 0 || reduced) cur.current = { x: h.x, y: h.y, o: cur.current.o };
        apply(cur.current.x, cur.current.y, cur.current.o);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduced],
  );

  useEffect(() => {
    if (reduced || compact) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !root.current) return;
      const r = root.current.getBoundingClientRect();
      pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true, last: performance.now() };
    };
    const onLeave = () => (pointer.current.active = false);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced, compact, root]);

  useAnimationLoop(
    root,
    (time, delta) => {
      if (stage.frame.w === 0) return;
      const h = home();
      const p = pointer.current;
      // A pointer that has rested for a while hands the light back to the autonomous path.
      const following = p.active && performance.now() - p.last < 6000;
      stage.light.pointer = following;
      const f = stage.frame;
      const tx = following ? p.x : h.x + f.w * 0.2 * Math.sin(time * 0.17);
      const ty = following ? p.y : h.y + f.h * 0.14 * Math.sin(time * 0.11 + 1.3);
      const inFrame = tx > f.x - 60 && tx < f.x + f.w + 60 && ty > f.y - 60 && ty < f.y + f.h + 60;
      // Fade in with the entrance; stronger when the visitor holds the light.
      const intro = Math.min(1, Math.max(0, (time - 2) / 2.5));
      const to = intro * (following ? (inFrame ? 0.95 : 0.2) : 0.6);
      const c = cur.current;
      const k = 1 - Math.exp(-delta * (following ? 4.5 : 1.2));
      c.x += (tx - c.x) * k;
      c.y += (ty - c.y) * k;
      c.o += (to - c.o) * (1 - Math.exp(-delta * 2));
      apply(c.x, c.y, c.o);
    },
    !reduced,
  );

  return null;
}
