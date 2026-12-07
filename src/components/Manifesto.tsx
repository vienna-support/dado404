import { motion } from 'framer-motion';
import { manifesto } from '../content/copy';
import { Eyebrow } from './Eyebrow';
import { PixelDivider } from './PixelDivider';
import { Reveal } from './Reveal';

export function Manifesto() {
  return (
    <section id="manifesto" aria-labelledby="manifesto-title" className="relative px-5 py-28 sm:px-8 lg:px-14 lg:py-44">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="self-start lg:sticky lg:top-32 lg:col-span-5">
            <Eyebrow index="01">{manifesto.eyebrow}</Eyebrow>
            <h2 id="manifesto-title" data-pixel-avoid className="display text-[clamp(2.75rem,4.8vw,4.75rem)] text-bone">
              {manifesto.title}
            </h2>
          </Reveal>

          <div className="lg:col-span-7 lg:col-start-6 lg:pt-16" data-pixel-avoid>
            <Reveal>
              <p className="font-body text-[clamp(1.4rem,2.6vw,2.15rem)] font-medium leading-[1.75] text-bone">
                {manifesto.lead}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-2xl font-body text-lg leading-[1.9] text-bone/65 lg:text-xl">{manifesto.body}</p>
            </Reveal>
          </div>
        </div>

        <Reveal className="relative my-28 lg:my-40">
          <PixelDivider seed={11} className="mb-10 h-3 w-full" />
          <blockquote data-pixel-avoid>
            <p className="display text-[clamp(2.3rem,6.2vw,6rem)] leading-[1.42] text-bone">
              <span className="text-ember">«</span>
              {manifesto.quote}
              <span className="text-ember">»</span>
            </p>
          </blockquote>
        </Reveal>

        <ol className="grid gap-x-10 gap-y-14 md:grid-cols-3" data-pixel-avoid>
          {manifesto.statements.map((s, i) => (
            <motion.li
              key={s.n}
              className="list-none border-t border-bone/15 pt-7"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 0.9, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="font-body text-sm tabular-nums text-ember" dir="ltr">
                {s.n}
              </span>
              <h3 className="display mt-4 text-3xl text-bone lg:text-[2.35rem]">{s.title}</h3>
              <p className="mt-4 font-body text-lg leading-[1.85] text-bone/60">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
