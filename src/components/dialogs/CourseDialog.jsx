import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { COURSES } from '../../data/content.js'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'

export default function CourseDialog({ id, onClose, onEnrol, onShowInHero }) {
  const course = COURSES.find((c) => c.id === id)
  const { bg, glow, accent, ink } = course.theme

  return (
    <Modal
      label={course.headline}
      onClose={onClose}
      className="max-w-4xl"
      style={{ '--accent': accent, '--on-accent': ink, '--glow': glow }}
    >
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div
          className="relative flex min-h-64 items-center justify-center overflow-hidden p-6"
          style={{ background: `radial-gradient(80% 70% at 50% 50%, ${glow}, ${bg} 100%)` }}
        >
          <motion.img
            src={course.image}
            alt={course.alt}
            initial={{ scale: 0.8, opacity: 0, rotate: -4 }}
            animate={{ scale: 1.08, opacity: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md object-contain"
          />
        </div>
        <div className="p-7 sm:p-9">
          <p className="text-sm text-[var(--accent)]">{course.level}</p>
          <h2 className="heading mt-2 pr-8 text-3xl sm:text-4xl">{course.headline}</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ivory/75">{course.description}</p>

          <h3 className="mt-7 text-sm font-semibold">What you will learn</h3>
          <ul className="mt-3 space-y-2.5">
            {course.topics.map((topic) => (
              <li key={topic} className="flex gap-3 text-sm text-ivory/80">
                <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                {topic}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="accent" size="sm" className="h-11" onClick={() => onEnrol(course.id)}>
              Start this course
              <ArrowRight className="size-4" />
            </Button>
            <Button variant="glass" size="sm" className="h-11" onClick={() => onShowInHero(course.id)}>
              See it in the showcase
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
