import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import arches from '../../assets/renders/art_arches.webp'
import bloom from '../../assets/renders/art_bloom.webp'
import dunes from '../../assets/renders/art_dunes.webp'
import glass from '../../assets/renders/art_glass.webp'
import serum from '../../assets/renders/art_serum.webp'
import { BRAND, REASONS } from '../../data/content.js'
import { Reveal, RevealHeading } from '../ui/Reveal.jsx'

const ART = [bloom, arches, serum, dunes, glass]

export default function Why() {
  const [active, setActive] = useState(0)

  return (
    <section id="about" className="relative py-24 md:py-32" aria-labelledby="about-title">
      <div className="shell grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div id="about-title">
            <RevealHeading lines={['Why learn with', `${BRAND.name}?`]} className="text-5xl md:text-6xl xl:text-7xl" />
          </div>

          {/* artwork that follows the reason in focus */}
          <Reveal className="relative mt-10 hidden aspect-[4/4.2] max-w-md lg:block" aria-hidden="true">
            <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-3xl border border-white/12">
              <AnimatePresence initial={false}>
                <motion.img
                  key={active}
                  src={ART[active]}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                  initial={{ opacity: 0, scale: 1.18 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <ul className="border-t border-white/12">
          {REASONS.map((reason, i) => (
            <motion.li
              key={reason.title}
              onViewportEnter={() => setActive(i)}
              viewport={{ margin: '-48% 0px -48% 0px' }}
              onPointerEnter={() => setActive(i)}
              className="border-b border-white/12"
            >
              <Reveal className="py-10 md:py-14">
                <h3 className={`heading text-3xl transition-colors duration-500 md:text-[2.6rem] ${active === i ? 'lg:text-ivory' : 'lg:text-ivory/55'}`}>
                  {reason.title}
                </h3>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ivory/70">{reason.body}</p>
              </Reveal>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
