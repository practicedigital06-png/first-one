import { useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'

/**
 * One or more display lines, sized so the widest one spans `fill` of the
 * container (and never taller than `maxVh` of the screen). Words rise into
 * place when the slide changes.
 */
export default function FitHeadline({ lines, fill = 0.8, maxVh = 0.2, wordClassName = '' }) {
  const ref = useRef(null)
  const key = lines.join('|')

  useLayoutEffect(() => {
    const el = ref.current
    // AnimatePresence keeps an exiting copy mounted; measure the real container.
    const box = el.closest('[data-fit-box]')
    let alive = true
    const fit = () => {
      if (!alive) return
      el.style.fontSize = '100px'
      const natural = el.offsetWidth
      const css = getComputedStyle(box)
      const room = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
      const size = Math.min(((room * fill) / natural) * 100, window.innerHeight * maxVh)
      el.style.fontSize = `${size}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    window.addEventListener('resize', fit)
    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [key, fill, maxVh])

  let word = 0
  return (
    <span ref={ref} className="display inline-block text-center whitespace-nowrap">
      {lines.map((line) => (
        <span key={line} className="flex justify-center gap-[0.22em]">
          {line.split(' ').map((w, i) => {
            const order = word++
            return (
              <span key={`${w}-${i}`} className="-mx-[0.06em] -my-[0.14em] inline-block overflow-hidden px-[0.06em] py-[0.14em]">
                <motion.span
                  className={`inline-block ${wordClassName}`}
                  variants={{
                    enter: { y: '118%' },
                    center: { y: 0, transition: { duration: 0.95, delay: 0.4 + order * 0.07, ease: [0.22, 1, 0.36, 1] } },
                    exit: { y: '-118%', transition: { duration: 0.4, delay: order * 0.02, ease: [0.55, 0, 0.75, 0.2] } },
                  }}
                >
                  {w}
                </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
