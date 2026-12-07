import { Fragment } from 'react';
import { expressions, voices } from '../content/copy';
import { Eyebrow } from './Eyebrow';
import { Reveal } from './Reveal';

type RowStyle = 'solid' | 'muted' | 'ember';

function MarqueeRow({ items, style, duration, reverse }: { items: readonly string[]; style: RowStyle; duration: number; reverse?: boolean }) {
  const tone = style === 'solid' ? 'text-bone' : style === 'ember' ? 'text-ember' : 'text-[#4a4944]';
  const sequence = (copy: number) => (
    <div className="flex shrink-0 items-center" aria-hidden={copy > 0 || undefined}>
      {items.map((item) => (
        <Fragment key={`${copy}-${item}`}>
          <span className={`display whitespace-nowrap px-[0.35em] ${tone}`}>{item}</span>
          <span className={`inline-block size-[0.16em] shrink-0 ${style === 'ember' ? 'bg-bone' : 'bg-ember'}`} />
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className="marquee overflow-hidden text-[clamp(2.6rem,8vw,7.5rem)] leading-[1.5]" aria-hidden="true">
      <div
        className="marquee-track flex w-max"
        data-reverse={reverse ? 'true' : 'false'}
        style={{ ['--duration' as string]: `${duration}s` }}
      >
        {sequence(0)}
        {sequence(1)}
      </div>
    </div>
  );
}

export function Voices() {
  const third = Math.ceil(expressions.length / 3);
  const rows = [
    expressions.slice(0, third),
    expressions.slice(third, third * 2),
    expressions.slice(third * 2),
  ];
  return (
    <section id="voices" aria-labelledby="voices-title" className="relative overflow-hidden py-28 lg:py-40">
      <div className="mx-auto mb-16 grid max-w-[1400px] gap-8 px-5 sm:px-8 lg:mb-24 lg:grid-cols-12 lg:px-14">
        <Reveal className="lg:col-span-6" data-pixel-avoid>
          <Eyebrow index="02">{voices.eyebrow}</Eyebrow>
          <h2 id="voices-title" className="display text-[clamp(2.75rem,6vw,5.25rem)] text-bone">
            {voices.title}
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9" data-pixel-avoid>
          <p className="font-body text-lg leading-[1.85] text-bone/65 lg:text-xl">{voices.text}</p>
        </Reveal>
      </div>

      {/* Real text for assistive tech; the marquee below is decorative. */}
      <ul className="sr-only">
        {expressions.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>

      <div className="relative">
        <MarqueeRow items={rows[0]} style="solid" duration={110} />
        <MarqueeRow items={rows[1]} style="muted" duration={130} reverse />
        <MarqueeRow items={rows[2]} style="ember" duration={120} />
      </div>
    </section>
  );
}
