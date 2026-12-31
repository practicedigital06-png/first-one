import { motion, useMotionValue, useSpring } from 'framer-motion'

const STYLES = {
  primary:
    'sheen bg-ivory text-ink shadow-[0_10px_40px_-12px_var(--accent)] hover:shadow-[0_14px_50px_-8px_var(--accent)]',
  accent: 'sheen bg-[var(--accent)] text-[var(--on-accent)] hover:shadow-[0_14px_44px_-10px_var(--accent)]',
  glass: 'glass text-ivory hover:border-white/35 hover:bg-white/10',
}

const SIZES = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-13 px-7 text-[15px]',
}

/** A pill button that leans very slightly towards the pointer. */
export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 250, damping: 18 })
  const sy = useSpring(y, { stiffness: 250, damping: 18 })

  return (
    <motion.button
      type="button"
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.12)
        y.set((e.clientY - r.top - r.height / 2) * 0.22)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      className={`inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap transition-[box-shadow,border-color,background-color] duration-300 ${STYLES[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
