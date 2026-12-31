import { AnimatePresence, motion } from 'framer-motion'

/**
 * The "room". Each new course floods in as a circle of light that grows from
 * the card that was chosen.
 */
export default function Backdrop({ slide, origin }) {
  const { bg, glow, glow2 } = slide.theme
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.id}
          className="absolute inset-0"
          style={{ backgroundColor: bg }}
          initial={{ clipPath: `circle(0% at ${origin})` }}
          animate={{ clipPath: `circle(160% at ${origin})` }}
          exit={{ opacity: 0.999, transition: { duration: 1.25 } }}
          transition={{ duration: 1.25, ease: [0.76, 0, 0.24, 1] }}
        >
          <div
            className="drift absolute inset-[-8%]"
            style={{ background: `radial-gradient(42% 46% at 50% 54%, ${glow}d9, ${glow}55 45%, transparent 74%)` }}
          />
          <div
            className="drift absolute inset-[-8%]"
            style={{
              animationDelay: '-9s',
              background: `radial-gradient(34% 40% at 86% 10%, ${glow2}cc, transparent 72%), radial-gradient(40% 44% at 8% 94%, ${glow2}b3, transparent 72%)`,
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* a faint studio floor under the object */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_45%,transparent)]">
        <div className="absolute inset-x-[-40%] bottom-0 h-[180%] origin-bottom [transform:perspective(520px)_rotateX(68deg)] [background-image:linear-gradient(to_right,rgb(255_255_255/0.11)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.11)_1px,transparent_1px)] [background-size:84px_84px]" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(120%_95%_at_50%_42%,transparent_52%,rgb(0_0_0/0.62))]" />
      <div className="grain absolute inset-0 opacity-[0.075]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
    </div>
  )
}
