import { ArrowUpRight, Clapperboard, Gauge, Images, PenLine, Repeat, Workflow } from 'lucide-react'
import { COURSES, OUTCOMES } from '../../data/content.js'
import { Reveal, RevealHeading } from '../ui/Reveal.jsx'

const ICONS = { Workflow, Clapperboard, Images, Repeat, PenLine, Gauge }

/** Six outcomes on a hairline grid; each cell lights up in its course colour. */
export default function Outcomes({ onExplore }) {
  return (
    <section id="learn" className="relative py-24 md:py-32" aria-labelledby="learn-title">
      <div className="shell">
        <div id="learn-title">
          <RevealHeading lines={['What you will learn']} className="text-center text-5xl md:text-7xl" />
        </div>

        <ul className="mt-14 grid border-t border-l border-white/12 sm:grid-cols-2 md:mt-20 lg:grid-cols-3">
          {OUTCOMES.map((item, i) => {
            const course = COURSES.find((c) => c.id === item.course)
            const Icon = ICONS[item.icon]
            return (
              <li key={item.title} className="border-r border-b border-white/12">
                <Reveal delay={(i % 3) * 0.08} className="h-full">
                  <button
                    type="button"
                    onClick={() => onExplore(course.id)}
                    style={{ '--accent': course.theme.accent }}
                    className="group relative flex h-full min-h-56 w-full flex-col justify-between overflow-hidden p-7 text-left md:min-h-72 md:p-9"
                  >
                    <span
                      className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{ background: `radial-gradient(120% 100% at 0% 100%, ${course.theme.glow}cc, transparent 70%)` }}
                      aria-hidden="true"
                    />
                    <img
                      src={course.image}
                      alt=""
                      loading="lazy"
                      className="pointer-events-none absolute -top-6 -right-10 w-52 translate-y-4 scale-90 opacity-0 transition-all duration-700 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                    <Icon className="relative size-8 text-[var(--accent)]" strokeWidth={1.4} />
                    <span className="relative mt-10">
                      <span className="heading block max-w-xs text-2xl md:text-[2rem]">{item.title}</span>
                      <span className="mt-4 flex items-center gap-1.5 text-sm text-ivory/60 transition-colors group-hover:text-ivory">
                        {course.name}
                        <ArrowUpRight className="size-3.5" />
                      </span>
                    </span>
                  </button>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
