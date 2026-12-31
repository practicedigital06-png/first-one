import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { COURSES } from '../../data/content.js'
import Modal from '../ui/Modal.jsx'

const SCENE_MS = 5000

function Segment({ state, progress }) {
  const width = useTransform(progress, (v) => `${v * 100}%`)
  return (
    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
      <motion.span className="block h-full bg-ivory" style={{ width: state === 'now' ? width : state === 'past' ? '100%' : '0%' }} />
    </span>
  )
}

/** A 20 second animated reel that walks through the four courses. */
export default function PreviewDialog({ onClose }) {
  const reduced = useReducedMotion()
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(!reduced)
  const [ended, setEnded] = useState(false)
  const progress = useMotionValue(0)
  const elapsed = useRef(0)
  const course = COURSES[scene]

  const show = (n) => {
    elapsed.current = 0
    progress.set(0)
    setEnded(false)
    setScene(Math.max(0, Math.min(COURSES.length - 1, n)))
  }

  useEffect(() => {
    if (!playing || ended) return undefined
    let frame
    let last = performance.now()
    const tick = (now) => {
      elapsed.current += Math.min(now - last, 100)
      last = now
      progress.set(Math.min(elapsed.current / SCENE_MS, 1))
      if (elapsed.current >= SCENE_MS) {
        if (scene === COURSES.length - 1) {
          setEnded(true)
          return
        }
        elapsed.current = 0
        progress.set(0)
        setScene(scene + 1)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, ended, scene, progress])

  const control = 'glass grid size-10 place-items-center rounded-full'

  return (
    <Modal label="Course preview" onClose={onClose} className="max-w-5xl">
      <div
        className="relative flex aspect-[9/14] flex-col overflow-hidden sm:aspect-video"
        style={{ '--accent': course.theme.accent }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={course.id}
            className="absolute inset-0"
            style={{ background: `radial-gradient(70% 80% at 68% 50%, ${course.theme.glow}, ${course.theme.bg} 80%)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.img
              src={course.image}
              alt={course.alt}
              className="absolute top-[10%] right-0 h-[47%] w-full object-contain sm:top-1/2 sm:h-[86%] sm:w-[60%] sm:-translate-y-1/2"
              initial={{ opacity: 0, scale: 0.7, rotate: -6 }}
              animate={{ opacity: 1, scale: reduced ? 1 : 1.1, rotate: 0 }}
              transition={{ opacity: { duration: 0.6 }, scale: { duration: 5.5, ease: 'easeOut' }, rotate: { duration: 2 } }}
            />
            <div className="absolute inset-x-0 bottom-20 px-6 sm:inset-y-0 sm:right-auto sm:bottom-0 sm:flex sm:w-[48%] sm:flex-col sm:justify-center sm:px-10">
              <h2 className="heading text-4xl sm:text-5xl">{course.name}</h2>
              <ul className="mt-5 space-y-2">
                {course.topics.slice(0, 3).map((topic, i) => (
                  <motion.li
                    key={topic}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.9, duration: 0.6 }}
                    className="flex items-baseline gap-3 text-sm text-ivory/85 sm:text-base"
                  >
                    <span className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-[var(--accent)]" />
                    {topic}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 flex gap-1.5 px-6 pt-7 pr-18">
          {COURSES.map((c, i) => (
            <Segment key={c.id} progress={progress} state={i < scene || ended ? 'past' : i === scene ? 'now' : 'next'} />
          ))}
        </div>

        <div className="relative z-10 mt-auto flex items-center justify-center gap-3 p-5 sm:justify-end">
          <button type="button" className={control} onClick={() => show(scene - 1)} aria-label="Previous course">
            <SkipBack className="size-4" />
          </button>
          <button
            type="button"
            className={control}
            aria-label={ended ? 'Replay preview' : playing ? 'Pause preview' : 'Play preview'}
            onClick={() => {
              if (ended) {
                show(0)
                setPlaying(true)
              } else setPlaying((p) => !p)
            }}
          >
            {ended ? <RotateCcw className="size-4" /> : playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <button type="button" className={control} onClick={() => show(scene + 1)} aria-label="Next course">
            <SkipForward className="size-4" />
          </button>
        </div>
      </div>
    </Modal>
  )
}
