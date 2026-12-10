import { useEffect, useRef, type RefObject } from 'react';
import { effects } from '../config/effects';
import { stickerConfig as C } from '../config/experience';
import { content } from '../content';
import { emitPixelEvent, requestEcho, stage } from '../lib/stage';

/*
 * Interactive Sticker Engine: four of the owner's own stickers (public/stickers,
 * shown untouched: original colours, proportions and transparency) appear
 * now and then as easter eggs: absurd, colourful, against the serious portrait.
 *
 *   rocket       rare: flies diagonally across, leaves a faint orange pixel trail
 *   dadoAlien    comes up from the bottom or a side, leans toward the pointer,
 *                hops when tapped / Enter, leaves in a pixel dissolve
 *   manAlien     peeks in from an edge, a small surprised start, retreats into
 *                the dark; likes to turn up near dadoAlien
 *   manThinking  floats in negative space, sometimes an ambient echo
 *                (content.json → stickers.thinkingEcho) surfaces near him
 *                (never as his words: no bubble)
 *
 * Never over a face, the headline, the text, the brand or an echo
 * ([data-echo-avoid] + measured echoes + clearance); no overflow, no layout
 * shift (absolutely positioned, transforms and opacity only, Web Animations).
 * Tuning in src/config/experience.ts, switches in src/config/effects.ts.
 * Off with reduced motion; everything pauses while the tab is hidden.
 */
type Kind = 'rocket' | 'dadoAlien' | 'manAlien' | 'manThinking';
type Box = { l: number; t: number; r: number; b: number };
type Active = { kind: Kind; el: HTMLElement; box: Box; side?: 'left' | 'right' | 'bottom'; leave: () => void };

// Labels come from content.json → stickers.labels; the rocket is decorative (aria-hidden, no label).
const ASSETS: Record<Kind, { src: string; label: string; flag: keyof typeof effects }> = {
  rocket: { src: 'stickers/dado-rocket-23.webp', label: '', flag: 'stickerRocket' },
  dadoAlien: { src: 'stickers/dado-alien.webp', label: content.stickers.labels.dadoAlien, flag: 'stickerDadoAlien' },
  manAlien: { src: 'stickers/man-alien.webp', label: content.stickers.labels.manAlien, flag: 'stickerManAlien' },
  manThinking: { src: 'stickers/man-thinking.webp', label: content.stickers.labels.manThinking, flag: 'stickerManThinking' },
};
const KINDS = Object.keys(ASSETS) as Kind[];
const rand = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a);
const hits = (a: Box, b: Box, pad = 0) => a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad;
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN = 'cubic-bezier(0.55, 0, 0.75, 0.2)';

/** Timers that stop while the tab is hidden. */
function pausableTimers() {
  type T = { fn: () => void; due: number; left: number; id: number };
  const all = new Set<T>();
  let paused = document.hidden;
  const arm = (t: T) => {
    t.due = performance.now() + t.left;
    t.id = window.setTimeout(() => {
      all.delete(t);
      t.fn();
    }, t.left);
  };
  return {
    after(ms: number, fn: () => void) {
      const t: T = { fn, due: 0, left: ms, id: 0 };
      all.add(t);
      if (!paused) arm(t);
      return () => {
        clearTimeout(t.id);
        all.delete(t);
      };
    },
    pause() {
      if (paused) return;
      paused = true;
      all.forEach((t) => {
        clearTimeout(t.id);
        t.left = Math.max(0, t.due - performance.now());
      });
    },
    resume() {
      if (!paused) return;
      paused = false;
      all.forEach(arm);
    },
    clear() {
      all.forEach((t) => clearTimeout(t.id));
      all.clear();
    },
  };
}

type Props = { root: RefObject<HTMLElement | null>; compact: boolean; reduced: boolean };

export function StickerEngine({ root, compact, reduced }: Props) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = layer.current;
    if (reduced || !effects.stickers || !host) return;
    const enabled = KINDS.filter((k) => effects[ASSETS[k].flag]);
    if (!enabled.length) return;

    let alive = true;
    const timers = pausableTimers();
    const active: Active[] = [];
    const images = new Map<Kind, HTMLImageElement>();
    const cleanups = new Set<() => void>();
    const layout = compact ? 'mobile' : 'desktop';
    const maxActive = C.maxActive[layout];
    let lastRocket = -Infinity;

    // Load (and decode) the stickers only once the page has settled.
    const load = (k: Kind) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `${import.meta.env.BASE_URL}${ASSETS[k].src}`;
      img
        .decode()
        .then(() => alive && images.set(k, img))
        .catch(() => {}); // a missing sticker simply never appears
    };

    /* ---------- geometry ---------- */
    // The footer is the stage's floor: the layer ends at its top edge (clipped there), so
    // stickers rise from behind the footer line and never cover it.
    const view = () => {
      const r = root.current!.getBoundingClientRect();
      const footer = root.current!.querySelector('footer')?.getBoundingClientRect();
      const floor = footer ? footer.top - r.top : r.height;
      host.style.bottom = `${Math.max(0, r.height - floor)}px`;
      const top = Math.max(0, -r.top);
      return { W: r.width, top, bottom: Math.min(floor, window.innerHeight - r.top), base: r };
    };
    /** echoes: 'all' (first choice), 'readable' (faint background echoes may sit behind), 'none' (the rocket's flyby). */
    const obstacles = (self: HTMLElement | null, echoes: 'all' | 'readable' | 'none'): Box[] => {
      const el = root.current!;
      const base = el.getBoundingClientRect();
      const rel = (n: Element): Box => {
        const r = n.getBoundingClientRect();
        return { l: r.left - base.left, t: r.top - base.top, r: r.right - base.left, b: r.bottom - base.top };
      };
      const list = Array.from(el.querySelectorAll('[data-echo-avoid]'))
        .filter((n) => n !== self && !self?.contains(n) && !n.closest('footer')) // below the floor anyway
        .map(rel);
      stage.faces.forEach((f) => list.push({ l: f.x, t: f.y, r: f.x + f.w, b: f.y + f.h }));
      // The hidden echoes count too: they surface under the light.
      if (echoes !== 'none')
        el.querySelectorAll(echoes === 'all' ? '[data-echo] > span' : '[data-echo]:not([data-kind="faint"]) > span').forEach((n) => list.push(rel(n)));
      return list;
    };
    const free = (b: Box, avoid: Box[], pad = C.clearance) => !avoid.some((a) => hits(a, b, pad));
    const sizeOf = (img: HTMLImageElement) => {
      const w = Math.round(rand(C.size[layout]));
      return { w, h: Math.round((w * img.naturalHeight) / img.naturalWidth) };
    };

    /* ---------- the element ---------- */
    const make = (kind: Kind, img: HTMLImageElement, w: number, h: number, x: number, y: number) => {
      const interactive = kind !== 'rocket';
      const el = document.createElement(interactive ? 'button' : 'div');
      el.dataset.sticker = kind;
      el.dataset.echoAvoid = '';
      if (interactive) {
        (el as HTMLButtonElement).type = 'button';
        el.setAttribute('aria-label', ASSETS[kind].label);
      } else el.setAttribute('aria-hidden', 'true');
      el.className =
        'pointer-events-auto absolute top-0 left-0 block cursor-pointer touch-manipulation rounded-full border-0 bg-transparent p-0 opacity-0 outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-ember/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ink';
      if (!interactive) el.classList.replace('pointer-events-auto', 'pointer-events-none');
      Object.assign(el.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${x}px, ${y}px)`, willChange: 'transform, opacity' });
      const inner = document.createElement('span');
      inner.className = 'block h-full w-full';
      inner.style.transformOrigin = '50% 85%';
      const pic = img.cloneNode() as HTMLImageElement;
      pic.alt = '';
      pic.draggable = false;
      pic.className = 'pointer-events-none block h-full w-full object-contain select-none';
      inner.append(pic);
      el.append(inner);
      host.append(el);
      return { el, inner, pic };
    };

    const finish = (a: Active) => {
      const i = active.indexOf(a);
      if (i >= 0) active.splice(i, 1);
      a.el.remove();
    };

    /** A sticker that stays a while: exit timer, paused while focused or hovered. */
    const stay = (a: Active, ms: number) => {
      let cancel = timers.after(ms, a.leave);
      const hold = () => cancel();
      const release = () => {
        cancel();
        cancel = timers.after(1800, a.leave);
      };
      a.el.addEventListener('focus', hold);
      a.el.addEventListener('blur', release);
      a.el.addEventListener('pointerenter', hold);
      a.el.addEventListener('pointerleave', release);
      return () => cancel();
    };

    const dissolve = (a: Active, img: HTMLImageElement) => {
      const { l, t, r, b } = a.box;
      emitPixelEvent({ kind: 'image', img, x: l, y: t, w: r - l, h: b - t });
      a.el.animate([{ opacity: 1, filter: 'brightness(1)' }, { opacity: 0, filter: 'brightness(0.4)' }], { duration: 420, easing: EASE_IN, fill: 'forwards' }).finished.then(
        () => finish(a),
        () => finish(a),
      );
    };

    /* ---------- the four characters ---------- */
    const rocket = (img: HTMLImageElement) => {
      const { W, top, bottom } = view();
      const { w, h } = sizeOf(img);
      const avoid = obstacles(null, 'none');
      const safeTop = top + C.safe.top[layout] * 0.5;
      // Lower left → upper right only, never mirrored (the «23» stays readable).
      for (let attempt = 0; attempt < 60; attempt++) {
        const fromBottom = Math.random() < 0.4;
        const x0 = fromBottom ? rand([-w * 0.2, W * 0.45]) : -w - 10;
        const y0 = fromBottom ? bottom + 10 : rand([top + (bottom - top) * 0.25, bottom - h]);
        const angle = (rand(compact ? [8, 30] : [8, 34]) * Math.PI) / 180; // above the horizon
        // Travel until fully outside (right edge or top edge).
        const toRight = (W + 10 - x0) / Math.cos(angle);
        const toTop = (y0 - (top - h - 10)) / Math.sin(angle);
        const dist = Math.min(toRight, toTop);
        const x1 = x0 + Math.cos(angle) * dist;
        const y1 = y0 - Math.sin(angle) * dist;
        let ok = true;
        for (let s = 0; s <= 24 && ok; s++) {
          const x = x0 + ((x1 - x0) * s) / 24;
          const y = y0 + ((y1 - y0) * s) / 24;
          const core = compact ? 0.18 : 0.1; // the transparent margin of the art never counts
          const b = { l: x + w * core, t: y + h * core, r: x + w * (1 - core), b: y + h * (1 - core) };
          if (b.r < 0 || b.l > W || b.b < top || b.t > bottom) continue; // still off screen
          if (b.t < safeTop || !free(b, avoid, compact ? 4 : 10)) ok = false;
        }
        if (!ok) continue;
        const { el } = make('rocket', img, w, h, x0, y0);
        // The art already points ~25° up; lean a little toward the real course.
        const tilt = Math.max(-8, Math.min(8, -((angle * 180) / Math.PI - 25) * 0.6));
        const duration = rand([3500, 5000]) * Math.min(1.25, Math.max(0.75, dist / 1100));
        const anim = el.animate(
          [
            { transform: `translate(${x0}px, ${y0}px) rotate(${tilt - 2}deg)`, opacity: 1 },
            { transform: `translate(${(x0 + x1) / 2}px, ${(y0 + y1) / 2 - 6}px) rotate(${tilt + 1.5}deg)`, opacity: 1 },
            { transform: `translate(${x1}px, ${y1}px) rotate(${tilt - 1}deg)`, opacity: 1 },
          ],
          { duration, easing: 'linear', fill: 'forwards' },
        );
        const a: Active = { kind: 'rocket', el, box: { l: x0, t: y0, r: x0 + w, b: y0 + h }, leave: () => {} };
        active.push(a);
        // The trail: a few orange squares from the flame.
        let raf = 0;
        let last = 0;
        const vx = (x1 - x0) / (duration / 1000);
        const vy = (y1 - y0) / (duration / 1000);
        const trail = (now: number) => {
          const p = Math.min(1, Number(anim.currentTime ?? 0) / duration);
          const x = x0 + (x1 - x0) * p;
          const y = y0 + (y1 - y0) * p;
          a.box = { l: x, t: y, r: x + w, b: y + h };
          if (effects.stickerTrail && now - last > 55 && !document.hidden) {
            last = now;
            emitPixelEvent({ kind: 'trail', x: x + w * 0.08, y: y + h * 0.8, vx, vy });
          }
          if (p < 1) raf = requestAnimationFrame(trail);
        };
        raf = requestAnimationFrame(trail);
        const stop = () => cancelAnimationFrame(raf);
        cleanups.add(stop);
        anim.finished.then(
          () => {
            stop();
            cleanups.delete(stop);
            finish(a);
          },
          stop,
        );
        lastRocket = performance.now();
        return true;
      }
      return false;
    };

    /** A resting place along an edge (bottom, left or right), clear of everything. */
    const edgeSpot = (w: number, h: number, sides: ('left' | 'right' | 'bottom')[], near?: Box, peek = 0) => {
      const { W, top, bottom } = view();
      const clear = obstacles(null, 'all');
      const readable = obstacles(null, 'readable');
      const minY = top + C.safe.top[layout];
      for (let attempt = 0; attempt < 60; attempt++) {
        const avoid = attempt < 35 ? clear : readable;
        const side = sides[Math.floor(Math.random() * sides.length)];
        let x: number;
        let y: number;
        if (side === 'bottom') {
          x = near ? near.l + rand([-w * 1.4, w * 1.4]) : rand([C.safe.edge, W - w - C.safe.edge]);
          y = bottom - h * (1 - peek) - (peek ? 0 : C.safe.edge);
        } else {
          x = side === 'left' ? -w * peek + (peek ? 0 : C.safe.edge) : W - w * (1 - peek) - (peek ? 0 : C.safe.edge);
          y = near ? near.t + rand([-h * 1.2, h * 1.2]) : rand([minY, bottom - h - C.safe.edge]);
        }
        if (y < minY || y + h > bottom + h * peek + 1 || x + w * (1 - peek) < 0) continue;
        const box = { l: x, t: y, r: x + w, b: y + h };
        if (free(box, avoid)) return { x, y, side, box };
      }
      return null;
    };

    const dadoAlien = (img: HTMLImageElement) => {
      const { w, h } = sizeOf(img);
      const spot = edgeSpot(w, h, ['bottom', 'left', 'right']);
      if (!spot) return false;
      const { el, inner } = make('dadoAlien', img, w, h, spot.x, spot.y);
      const from = spot.side === 'bottom' ? `0px, ${h * 0.9}px` : `${spot.side === 'left' ? -w * 0.9 : w * 0.9}px, 0px`;
      el.animate(
        [
          { transform: `translate(${spot.x}px, ${spot.y}px) translate(${from})`, opacity: 0 },
          { transform: `translate(${spot.x}px, ${spot.y}px)`, opacity: 1 },
        ],
        { duration: 900, easing: EASE_OUT, fill: 'forwards' },
      );
      // Leans toward the pointer / the last touch.
      let lean = 0;
      const onPointer = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) > 520) return;
        const next = Math.max(-7, Math.min(7, dx / 40));
        if (Math.abs(next - lean) < 0.5) return;
        lean = next;
        inner.style.transition = 'transform 600ms cubic-bezier(0.22,1,0.36,1)';
        inner.style.transform = `rotate(${lean}deg)`;
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerdown', onPointer, { passive: true });
      const hop = () => {
        inner.animate(
          [
            { transform: `rotate(${lean}deg) translateY(0)` },
            { transform: `rotate(${lean - 4}deg) translateY(-10px)`, offset: 0.35 },
            { transform: `rotate(${lean + 3}deg) translateY(0)`, offset: 0.7 },
            { transform: `rotate(${lean}deg) translateY(0)` },
          ],
          { duration: 620, easing: 'ease-out' },
        );
      };
      el.addEventListener('click', hop);
      const off = () => {
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('pointerdown', onPointer);
      };
      cleanups.add(off);
      const a: Active = {
        kind: 'dadoAlien',
        el,
        box: spot.box,
        side: spot.side,
        leave: () => {
          off();
          cleanups.delete(off);
          dissolve(a, img);
        },
      };
      active.push(a);
      stay(a, 900 + rand(C.duration) * 1000);
      return true;
    };

    const manAlien = (img: HTMLImageElement) => {
      const { w, h } = sizeOf(img);
      const friend = active.find((a) => a.kind === 'dadoAlien');
      const sides: ('left' | 'right' | 'bottom')[] = friend?.side ? [friend.side] : ['left', 'right', 'bottom'];
      const spot = edgeSpot(w, h, sides, friend?.box, 0.3) ?? (friend ? edgeSpot(w, h, ['left', 'right', 'bottom'], undefined, 0.3) : null);
      if (!spot) return false;
      const { el, inner } = make('manAlien', img, w, h, spot.x, spot.y);
      const hidden =
        spot.side === 'bottom' ? `0px, ${h * 0.75}px` : `${spot.side === 'left' ? -w * 0.75 : w * 0.75}px, 0px`;
      inner.style.transformOrigin = spot.side === 'left' ? '0% 60%' : spot.side === 'right' ? '100% 60%' : '50% 100%';
      el.animate(
        [
          { transform: `translate(${spot.x}px, ${spot.y}px) translate(${hidden})`, opacity: 0, filter: 'brightness(0.3)' },
          { transform: `translate(${spot.x}px, ${spot.y}px) translate(${hidden})`, opacity: 1, filter: 'brightness(0.3)', offset: 0.15 },
          { transform: `translate(${spot.x}px, ${spot.y}px)`, opacity: 1, filter: 'brightness(1)' },
        ],
        { duration: 1100, easing: EASE_OUT, fill: 'forwards' },
      );
      const startle = () =>
        inner.animate(
          [
            { transform: 'scale(1) translateY(0)' },
            { transform: 'scale(1.07) translateY(-6px)', offset: 0.3 },
            { transform: 'scale(0.98) translateY(0)', offset: 0.65 },
            { transform: 'scale(1) translateY(0)' },
          ],
          { duration: 520, easing: 'ease-out' },
        );
      const cancelStartle = timers.after(1300, () => startle());
      el.addEventListener('click', () => startle());
      const a: Active = {
        kind: 'manAlien',
        el,
        box: spot.box,
        side: spot.side,
        leave: () => {
          cancelStartle();
          // Back into the dark, the way he came.
          el.animate(
            [
              { transform: `translate(${spot.x}px, ${spot.y}px)`, opacity: 1, filter: 'brightness(1)' },
              { transform: `translate(${spot.x}px, ${spot.y}px) translate(${hidden})`, opacity: 0, filter: 'brightness(0.15)' },
            ],
            { duration: 900, easing: EASE_IN, fill: 'forwards' },
          ).finished.then(
            () => finish(a),
            () => finish(a),
          );
        },
      };
      active.push(a);
      stay(a, 1100 + rand(C.duration) * 1000);
      return true;
    };

    const manThinking = (img: HTMLImageElement) => {
      const { w, h } = sizeOf(img);
      const { W, top, bottom } = view();
      // Negative space only: never over the body of the portrait (its fragmenting edges are fine).
      const F = stage.frame;
      const inset = compact ? 0.08 : 0.14;
      const faceEnd = stage.faces.length ? Math.max(...stage.faces.map((f) => f.y + f.h)) : F.y + F.h;
      const portrait = {
        l: F.x + F.w * inset,
        t: F.y + F.h * inset,
        r: F.x + F.w * (1 - inset),
        // Mobile: the portrait dissolves into the transition band below the last face; that band is free.
        b: compact ? Math.min(F.y + F.h, faceEnd + 24) : F.y + F.h * (1 - inset),
      };
      const clear = [...obstacles(null, 'all'), portrait];
      const readable = [...obstacles(null, 'readable'), portrait];
      const minY = top + C.safe.top[layout];
      let spot: Box | null = null;
      // The dark between the group and the text first, then anywhere free.
      const centre = !compact && stage.textLeft > 0 ? { l: F.x + F.w * 0.7, r: stage.textLeft - 10 } : { l: C.safe.edge, r: W - C.safe.edge };
      for (let attempt = 0; attempt < 100 && !spot; attempt++) {
        const range = attempt % 2 ? centre : { l: C.safe.edge, r: W - C.safe.edge };
        const avoid = attempt < 60 ? clear : readable;
        if (range.r - range.l < w) continue;
        const x = rand([range.l, range.r - w]);
        const y = rand([minY, bottom - h - C.safe.edge]);
        const box = { l: x, t: y, r: x + w, b: y + h };
        if (free(box, avoid, compact ? C.clearance / 2 : C.clearance + 8)) spot = box;
      }
      if (!spot) return false;
      const s = spot;
      const { el, inner } = make('manThinking', img, w, h, s.l, s.t);
      el.animate(
        [
          { transform: `translate(${s.l}px, ${s.t + 10}px)`, opacity: 0, filter: 'blur(4px) brightness(0.3)' },
          { transform: `translate(${s.l}px, ${s.t}px)`, opacity: 1, filter: 'blur(0px) brightness(1)' },
        ],
        { duration: 1400, easing: EASE_OUT, fill: 'forwards' },
      );
      const float = inner.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], {
        duration: 3200,
        iterations: Infinity,
        easing: 'ease-in-out',
      });
      // Sometimes the ambient echo surfaces nearby (an echo of the site, not his words).
      const ask = () => requestEcho({ text: content.stickers.thinkingEcho, x: (s.l + s.r) / 2, y: (s.t + s.b) / 2, radius: Math.max(w, h) * 1.6 });
      const cancelEcho = Math.random() < C.thinkingNearEcho ? timers.after(1600, ask) : () => {};
      el.addEventListener('click', () => {
        inner.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0deg)' }], { duration: 700, easing: 'ease-in-out', composite: 'add' });
      });
      const a: Active = {
        kind: 'manThinking',
        el,
        box: s,
        leave: () => {
          cancelEcho();
          el.animate(
            [
              { transform: `translate(${s.l}px, ${s.t}px)`, opacity: 1, filter: 'blur(0px) brightness(1)' },
              { transform: `translate(${s.l}px, ${s.t + 6}px)`, opacity: 0, filter: 'blur(3px) brightness(0.2)' },
            ],
            { duration: 1600, easing: 'ease-in', fill: 'forwards' },
          ).finished.then(
            () => {
              float.cancel();
              finish(a);
            },
            () => finish(a),
          );
        },
      };
      active.push(a);
      stay(a, 1400 + rand(C.duration) * 1000);
      return true;
    };

    const SPAWN: Record<Kind, (img: HTMLImageElement) => boolean> = { rocket, dadoAlien, manAlien, manThinking };

    /* ---------- schedule ---------- */
    const pick = (): Kind | null => {
      const now = performance.now();
      const choices = enabled.filter(
        (k) => images.has(k) && !active.some((a) => a.kind === k) && (k !== 'rocket' || now - lastRocket > C.rocketCooldown * 1000),
      );
      if (!choices.length) return null;
      const weight = (k: Kind) => C.weights[k] * (k === 'manAlien' && active.some((a) => a.kind === 'dadoAlien') ? 2.5 : 1);
      let r = Math.random() * choices.reduce((s, k) => s + weight(k), 0);
      for (const k of choices) if ((r -= weight(k)) <= 0) return k;
      return choices[choices.length - 1];
    };
    const tick = () => {
      if (!alive) return;
      let spawned = false;
      if (active.length < maxActive && root.current) {
        const kind = pick();
        if (kind) spawned = SPAWN[kind](images.get(kind)!);
        // Now and then the surprised one turns up next to Dado and his alien.
        if (spawned && kind === 'dadoAlien' && Math.random() < C.pairChance)
          timers.after(rand([1400, 2400]), () => {
            const img = images.get('manAlien');
            if (alive && img && effects.stickerManAlien && active.length < maxActive && !active.some((a) => a.kind === 'manAlien')) manAlien(img);
          });
      }
      // No room right now: try again soon; otherwise wait a proper interval.
      timers.after(spawned ? rand(C.interval) * 1000 : 2500, tick);
    };

    const onVisibility = () => {
      const anims = host.getAnimations({ subtree: true });
      if (document.hidden) {
        timers.pause();
        anims.forEach((a) => a.pause());
      } else {
        timers.resume();
        anims.forEach((a) => a.play());
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    timers.after(1500, () => enabled.forEach(load));
    timers.after(rand(C.firstDelay) * 1000, tick);

    // QA hook (dev builds only): force a sticker, e.g. __sticker('rocket').
    if (import.meta.env.DEV) (window as unknown as { __sticker?: (k: Kind) => boolean }).__sticker = (k) => !!images.get(k) && SPAWN[k](images.get(k)!);

    return () => {
      alive = false;
      timers.clear();
      cleanups.forEach((fn) => fn());
      document.removeEventListener('visibilitychange', onVisibility);
      host.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      host.replaceChildren();
      active.length = 0;
    };
  }, [root, compact, reduced]);

  if (reduced || !effects.stickers) return null;
  return <div ref={layer} className="pointer-events-none absolute inset-0 z-[15] overflow-hidden" />;
}
