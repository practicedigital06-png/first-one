import { motion } from 'framer-motion'
import { LayoutGrid, Pause, Play } from 'lucide-react'
import { COURSES } from '../../data/content.js'

const centre = (el) => {
  const host = el.closest('[data-hero]').getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return `${r.left - host.left + r.width / 2}px ${r.top - host.top + r.height / 2}px`
}

/** The four small course cards, plus overview and pause controls. */
export default function Selector({ index, goTo, progress, playing, togglePlaying, setInteracting }) {
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (index + step + COURSES.length + 1) % (COURSES.length + 1)
    const el = e.currentTarget.querySelector(`[data-slide="${next}"]`)
    el?.focus()
    goTo(next, { origin: el ? centre(el) : null })
  }

  return (
    <div
      role="group"
      aria-label="Choose a course"
      className="flex w-full flex-col items-center gap-2 sm:gap-3 md:max-lg:flex-row md:max-lg:justify-center lg:w-auto"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setInteracting(true)}
      onPointerLeave={() => setInteracting(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setInteracting(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setInteracting(false)}
      onKeyDown={onKeyDown}
    >
      <ul className="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3 lg:flex lg:w-[4.75rem] lg:flex-col xl:w-24">
        {COURSES.map((course, i) => {
          const active = index === i + 1
          return (
            <motion.li
              key={course.id}
              initial={{ opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.7 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.button
                type="button"
                data-slide={i + 1}
                data-course-card={course.id}
                aria-pressed={active}
                aria-label={`Show ${course.name}`}
                onClick={(e) => goTo(i + 1, { origin: centre(e.currentTarget) })}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
                className={`group relative block w-full overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,opacity] duration-500 ${
                  active
                    ? 'border-[var(--accent)] shadow-[0_0_0_1px_var(--accent),0_12px_36px_-10px_var(--accent)]'
                    : 'border-white/14 opacity-80 hover:border-white/40 hover:opacity-100'
                }`}
              >
                <span
                  className="block aspect-[5/4] w-full sm:aspect-square"
                  style={{ background: `radial-gradient(90% 80% at 50% 35%, ${course.theme.glow}, ${course.theme.bg} 90%)` }}
                >
                  <img src={course.image} alt="" className="size-full scale-[1.12] object-contain transition-transform duration-500 group-hover:scale-[1.26]" />
                </span>
                <span className="block bg-black/45 px-1 py-1.5 text-center text-[11px] leading-tight font-medium backdrop-blur">
                  {course.short}
                </span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/15">
                    <motion.span className="block h-full origin-left bg-[var(--accent)]" style={{ scaleX: progress }} />
                  </span>
                )}
              </motion.button>
            </motion.li>
          )
        })}
      </ul>

      <div className="flex gap-2 md:max-lg:flex-col lg:flex-col xl:flex-row">
        <button
          type="button"
          data-slide="0"
          data-course-card="intro"
          aria-pressed={index === 0}
          aria-label="Show overview"
          title="Overview"
          onClick={(e) => goTo(0, { origin: centre(e.currentTarget) })}
          className={`glass grid size-10 place-items-center rounded-full transition-colors ${
            index === 0 ? 'border-[var(--accent)] text-[var(--accent)]' : 'text-ivory/75 hover:text-ivory'
          }`}
        >
          <LayoutGrid className="size-4" />
        </button>
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={playing ? 'Pause course rotation' : 'Play course rotation'}
          title={playing ? 'Pause' : 'Play'}
          className="glass grid size-10 place-items-center rounded-full text-ivory/75 transition-colors hover:text-ivory"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
    </div>
  )
}
