import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { COURSES } from '../../data/content.js'
import { Reveal, RevealHeading } from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'

/** A course card that tilts towards the pointer and carries a spotlight. */
function CourseCard({ course, onExplore }) {
  const { bg, glow, accent, ink } = course.theme
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 140, damping: 20 })
  const sy = useSpring(py, { stiffness: 140, damping: 20 })
  const rotateY = useTransform(sx, [0, 1], [-5, 5])
  const rotateX = useTransform(sy, [0, 1], [4, -4])
  const imgX = useTransform(sx, [0, 1], [-14, 14])
  const imgY = useTransform(sy, [0, 1], [-10, 10])
  const spotX = useTransform(px, (v) => `${v * 100}%`)
  const spotY = useTransform(py, (v) => `${v * 100}%`)
  const spot = useMotionTemplate`radial-gradient(420px circle at ${spotX} ${spotY}, ${accent}26, transparent 70%)`

  return (
    <motion.article
      id={`course-${course.id}`}
      style={{ rotateX, rotateY, transformPerspective: 1200, '--accent': accent, '--on-accent': ink }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width)
        py.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => {
        px.set(0.5)
        py.set(0.5)
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.025] transition-colors duration-500 hover:border-[var(--accent)]/50"
    >
      <div
        className="relative aspect-[15/11] overflow-hidden"
        style={{ background: `radial-gradient(75% 75% at 50% 55%, ${glow}, ${bg} 100%)` }}
      >
        <motion.div style={{ x: imgX, y: imgY }} className="absolute inset-0">
          <img
            src={course.image}
            alt={course.alt}
            loading="lazy"
            className="size-full scale-[1.06] object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-[1.16]"
          />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />
      </div>

      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: spot }} />

      <div className="relative flex flex-1 flex-col p-6 sm:p-8">
        <h3 className="heading text-3xl sm:text-4xl">{course.name}</h3>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ivory/70">{course.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-7">
          <p className="text-sm text-ivory/60">
            Skill level: <span className="text-[var(--accent)]">{course.level}</span>
          </p>
          <Button variant="glass" size="sm" onClick={() => onExplore(course.id)} aria-label={`Explore Course: ${course.name}`}>
            Explore Course
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Button>
        </div>
      </div>
    </motion.article>
  )
}

export default function Courses({ onExplore }) {
  return (
    <section id="courses" className="relative py-24 md:py-36" aria-labelledby="courses-title">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div id="courses-title">
            <RevealHeading lines={['Explore our', 'courses']} className="text-5xl md:text-7xl" />
          </div>
          <Reveal className="max-w-xs text-[15px] leading-relaxed text-ivory/70">
            Four paths. Start with the one your work needs first, then add the others.
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-2 md:gap-8 md:pb-16">
          {COURSES.map((course, i) => (
            <Reveal key={course.id} delay={(i % 2) * 0.12} y={48} className={i % 2 ? 'md:translate-y-16' : ''}>
              <CourseCard course={course} onExplore={onExplore} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
