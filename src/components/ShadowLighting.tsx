import { useEffect, useRef, type RefObject } from 'react';
import { effects } from '../config/effects';
import { reveal } from '../lib/reveal';
import { stage, onStageChange } from '../lib/stage';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

/*
 * RevealInteraction (THE REVEAL — ما وراء الشاشة). No DOM of its own.
 *
 * An invisible light moves through the environment and writes the reveal
 * field (src/lib/reveal.ts): where it passes, hidden expressions become
 * readable, the shadow texture and pixels surface; afterwards everything
 * settles back into darkness over a couple of seconds. There is no visible
 * spotlight shape and the cursor is untouched.
 *
 *   desktop + mouse + toggle on: the light eases towards the pointer
 *   otherwise: a slow autonomous drift through the whole composition
 *   mobile: the same drift, and a touch leaves a brief reveal where it lands
 *           (passive listener: scrolling and gestures are never blocked)
 *
 * It also moves the very subtle lit window of <HeroArtwork/> (transforms only)
 * and publishes `stage.light` for the particles. Reduced motion: nothing moves.
 */
type Props = {
  root: RefObject<HTMLElement | null>;
  reduced: boolean;
  compact: boolean;
  /** Desktop: the light follows the mouse (the light toggle in the header). */
  interactive: boolean;
};

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function ShadowLighting({ root, reduced, compact, interactive }: Props) {
  const pointer = useRef({ x: 0, y: 0, active: false, last: 0 });
  const touch = useRef({ x: 0, y: 0, at: -1 });
  const cur = useRef({ x: -1, y: -1, o: 0 });
  const els = useRef<{ win: HTMLElement | null; inner: HTMLElement | null; echoes: HTMLElement[]; version: number; count: number }>({
    win: null,
    inner: null,
    echoes: [],
    version: -1,
    count: -1,
  });
  const size = compact ? 300 : 540;

  // Centre of the faces: where the light rests before it starts to wander.
  const home = () => {
    const f = stage.faces.length ? stage.faces : [stage.frame];
    return { x: f.reduce((s, r) => s + r.x + r.w / 2, 0) / f.length, y: f.reduce((s, r) => s + r.y + r.h / 2, 0) / f.length };
  };

  const apply = (x: number, y: number, o: number) => {
    const el = root.current;
    if (!el) return;
    stage.light.x = x;
    stage.light.y = y;
    const count = el.querySelectorAll('[data-echo]').length;
    if (els.current.version !== stage.version || els.current.count !== count || !els.current.win?.isConnected) {
      els.current = {
        win: el.querySelector<HTMLElement>('[data-light-window]'),
        inner: el.querySelector<HTMLElement>('[data-light-inner]'),
        echoes: Array.from(el.querySelectorAll<HTMLElement>('[data-echo]')),
        version: stage.version,
        count,
      };
    }
    // Echoes read the field (opacity only: compositor work, no repaint).
    for (const n of els.current.echoes) {
      const cx = Number(n.dataset.cx);
      const cy = Number(n.dataset.cy);
      const hw = Number(n.dataset.hw);
      const v = Math.max(reveal.at(cx, cy), reveal.at(cx - hw, cy), reveal.at(cx + hw, cy));
      n.style.opacity = (n.dataset.deep !== undefined ? 0.035 + 0.965 * smooth(0.12, 0.7, v) : 0.82 + 0.18 * v).toFixed(3);
    }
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

  // Initial position (and the static light for reduced motion).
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

  // Desktop: the mouse.
  useEffect(() => {
    if (reduced || compact || !interactive) {
      pointer.current.active = false;
      return;
    }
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
  }, [reduced, compact, interactive, root]);

  // Touch: a brief reveal where a finger lands. Passive, never prevents scrolling.
  useEffect(() => {
    if (reduced || !effects.revealField || !effects.touchReveal) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !root.current) return;
      const r = root.current.getBoundingClientRect();
      touch.current = { x: e.clientX - r.left, y: e.clientY - r.top, at: performance.now() };
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [reduced, root]);

  useAnimationLoop(
    root,
    (time, delta) => {
      if (stage.frame.w === 0) return;
      const p = pointer.current;
      // A pointer that rests for a while hands the light back to the autonomous drift.
      const following = p.active && performance.now() - p.last < 6000;
      stage.light.pointer = following;
      const f = stage.frame;
      const W = root.current?.clientWidth ?? 0;
      const VH = Math.min(root.current?.clientHeight ?? 0, window.innerHeight);
      // Autonomous drift: a slow figure through the artwork and the darkness around it,
      // so it also finds the hidden expressions between the group and the text.
      let tx: number;
      let ty: number;
      if (following) {
        tx = p.x;
        ty = p.y;
      } else {
        const ax = compact ? W * 0.08 : Math.max(0, f.x);
        const bx = compact ? W * 0.92 : Math.max(ax + 10, stage.textLeft - 40);
        const ay = compact ? VH * 0.06 : VH * 0.1;
        const by = compact ? Math.max(...stage.faces.map((r) => r.y + r.h), VH * 0.4) + 40 : VH * 0.86;
        const u = 0.5 + 0.5 * Math.sin(time * 0.083 - 1.2) * Math.cos(time * 0.031);
        const v = 0.5 + 0.5 * Math.sin(time * 0.127 + 0.6);
        tx = ax + (bx - ax) * u;
        ty = ay + (by - ay) * v;
        // Start where the faces are.
        const settle = Math.min(1, time / 6);
        const h = home();
        tx = h.x + (tx - h.x) * settle;
        ty = h.y + (ty - h.y) * settle;
      }
      const inFrame = tx > f.x - 40 && tx < f.x + f.w + 40 && ty > f.y && ty < f.y + f.h;
      // The lit window stays a whisper: depth on the faces, never a spotlight.
      const intro = Math.min(1, Math.max(0, (time - 0.8) / 1.6));
      const to = effects.litWindow ? intro * (inFrame ? (following ? 0.55 : 0.4) : 0) : 0;
      const c = cur.current;
      const k = 1 - Math.exp(-delta * (following ? 4 : 1.4));
      c.x += (tx - c.x) * k;
      c.y += (ty - c.y) * k;
      c.o += (to - c.o) * (1 - Math.exp(-delta * 2));

      if (effects.revealField) {
        reveal.resize(W, root.current?.clientHeight ?? 0); // no-op unless the hero changed size
        reveal.decay(delta);
        const speed = Math.hypot(tx - c.x, ty - c.y);
        // Holding the light uncovers more; moving it leaves a fading trail.
        reveal.stamp(c.x, c.y, compact ? 130 : following ? 200 : 180, intro * delta * (following ? 2.6 + Math.min(2, speed / 200) : 1.5));
        const t = touch.current;
        const since = (performance.now() - t.at) / 1000;
        if (t.at >= 0 && since < 1.4) reveal.stamp(t.x, t.y, 90 + since * 60, delta * 3 * (1 - since / 1.4));
      }
      apply(c.x, c.y, c.o);
    },
    !reduced,
  );

  return null;
}
