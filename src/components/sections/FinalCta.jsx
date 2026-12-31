import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import brain from '../../assets/renders/brain.webp'
import { COURSES } from '../../data/content.js'
import Button from '../ui/Button.jsx'
import { Reveal, RevealHeading } from '../ui/Reveal.jsx'

export default function FinalCta({ onStart }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [90, -90])
  const scale = useTransform(scrollYProgress, [0, 0.6], [0.82, 1.04])
  const [a, b, c, d] = COURSES.map((course) => course.theme.glow)

  return (
    <section id="start" ref={ref} className="relative isolate overflow-hidden py-32 md:py-48" aria-labelledby="start-title">
      <div
        aria-hidden="true"
        className="drift absolute inset-[-10%] -z-20 opacity-60"
        style={{
          background: `radial-gradient(30% 36% at 22% 34%, ${a}, transparent 75%), radial-gradient(30% 36% at 78% 30%, ${b}, transparent 75%), radial-gradient(34% 40% at 36% 76%, ${c}, transparent 75%), radial-gradient(30% 36% at 72% 74%, ${d}, transparent 75%)`,
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,#07070f,transparent_28%,transparent_72%,#07070f)]" />
      <motion.img
        src={brain}
        alt=""
        aria-hidden="true"
        loading="lazy"
        style={{ y, scale }}
        className="absolute top-1/2 left-1/2 -z-10 w-[min(120vw,62rem)] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-35"
      />
      {/* keeps the copy readable over the brightest part of the render */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(34%_26%_at_50%_66%,rgb(7_7_15/0.82),transparent)] max-md:bg-[radial-gradient(70%_24%_at_50%_64%,rgb(7_7_15/0.82),transparent)]" />

      <div className="shell text-center">
        <div id="start-title">
          <RevealHeading lines={['Your AI journey', 'starts here.']} className="text-[clamp(3rem,9vw,8.5rem)]" />
        </div>
        <Reveal className="mx-auto mt-8 max-w-md text-balance text-base leading-relaxed text-ivory/80 md:text-lg">
          Don’t just watch the future happen. Learn the skills to create it.
        </Reveal>
        <Reveal delay={0.12} className="mt-10">
          <Button onClick={onStart}>
            Start Learning Today
            <ArrowRight className="size-4" />
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
