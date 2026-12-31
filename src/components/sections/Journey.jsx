import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { COURSES, STEPS } from '../../data/content.js'
import { RevealHeading } from '../ui/Reveal.jsx'

/** Four steps on a line that fills as you scroll; each step lights when reached. */
export default function Journey() {
  const ref = useRef(null)
  const [reached, setReached] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.82', 'end 0.55'] })
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  useMotionValueEvent(line, 'change', (v) => setReached(v <= 0.02 ? 0 : Math.min(STEPS.length, Math.floor(v * 3.35) + 1)))

  return (
    <section id="journey" className="relative py-24 md:py-36" aria-labelledby="journey-title">
      <div className="shell">
        <div id="journey-title">
          <RevealHeading lines={['Your AI learning', 'journey']} className="text-5xl md:text-7xl" />
        </div>

        <div ref={ref} className="relative mt-16 md:mt-24">
          {/* track: vertical on small screens, horizontal from lg */}
          <div className="absolute top-0 bottom-0 left-7 w-px bg-white/12 lg:top-7 lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" aria-hidden="true">
            <motion.div className="absolute inset-0 origin-top bg-gradient-to-b from-[#6fb0ff] via-[#c29bff] to-[#3be3a3] shadow-[0_0_18px_#c29bff] lg:hidden" style={{ scaleY: line }} />
            <motion.div className="absolute inset-0 hidden origin-left bg-gradient-to-r from-[#6fb0ff] via-[#ffab3d] to-[#3be3a3] shadow-[0_0_18px_#c29bff] lg:block" style={{ scaleX: line }} />
          </div>

          <ol className="grid gap-14 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((step, i) => {
              const on = i < reached
              const colour = COURSES[i].theme.accent
              return (
                <li key={step.title} className="relative flex gap-7 lg:block">
                  <span
                    className="heading relative z-10 grid size-14 shrink-0 place-items-center rounded-full border text-2xl transition-all duration-700"
                    style={{
                      borderColor: on ? colour : 'rgb(255 255 255 / 0.16)',
                      background: on ? colour : '#07070f',
                      color: on ? '#07070f' : 'rgb(244 240 232 / 0.6)',
                      boxShadow: on ? `0 0 34px -4px ${colour}` : 'none',
                    }}
                  >
                    {i + 1}
                  </span>
                  <div className={`transition-all duration-700 lg:mt-8 ${on ? 'opacity-100' : 'opacity-75'}`}>
                    <h3 className="heading text-3xl lg:text-[2rem]">{step.title}</h3>
                    <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ivory/70">{step.body}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
