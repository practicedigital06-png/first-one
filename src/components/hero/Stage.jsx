import { AnimatePresence, motion } from 'framer-motion'

/** Half of a tilted orbit: one half passes behind the object, one in front. */
function Orbit({ side }) {
  const back = side === 'back'
  const d = back ? 'M -30 455 A 530 128 0 0 1 1030 455' : 'M 1030 455 A 530 128 0 0 1 -30 455'
  return (
    <svg
      viewBox="0 0 1000 867"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      aria-hidden="true"
    >
      <g transform="rotate(-11 500 455)" fill="none" strokeLinecap="round">
        <path d={d} stroke="#fff" strokeOpacity={back ? 0.14 : 0.3} strokeWidth="1.2" />
        <path
          d={d}
          pathLength="1000"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeDasharray="120 1880"
          className="orbit-light"
          style={{ animationDelay: back ? '0s' : '-4.5s', filter: 'drop-shadow(0 0 6px var(--accent))' }}
        />
      </g>
    </svg>
  )
}

const swap = {
  enter: (d) => ({ opacity: 0, scale: 0.8, x: d * 120, rotate: d * 6, filter: 'blur(16px)' }),
  center: {
    opacity: 1,
    scale: 1,
    x: 0,
    rotate: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.15, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (d) => ({
    opacity: 0,
    scale: 1.12,
    x: d * -110,
    rotate: d * -4,
    filter: 'blur(14px)',
    transition: { duration: 0.6, ease: [0.55, 0, 0.8, 0.4] },
  }),
}

export default function Stage({ slide, direction }) {
  return (
    <div className="relative aspect-[15/13] w-full">
      <Orbit side="back" />
      <AnimatePresence custom={direction}>
        <motion.div
          key={slide.id}
          custom={direction}
          variants={swap}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
        >
          <img
            src={slide.image}
            alt={slide.alt}
            draggable="false"
            className="floaty size-full object-contain select-none"
            style={{ '--r0': '-0.8deg', '--r1': '0.8deg' }}
          />
        </motion.div>
      </AnimatePresence>
      <Orbit side="front" />
    </div>
  )
}
