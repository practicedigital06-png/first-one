import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValue, useReducedMotion } from 'framer-motion'
import { AUTOPLAY_MS, HOLD_AFTER_CLICK_MS } from '../data/content.js'

/**
 * Drives the hero: which slide is showing, and the autoplay clock.
 * Autoplay stops while the person is interacting, while the hero is off screen,
 * while the tab is hidden or a dialog is open, and for reduced-motion users.
 */
export function useShowcase(count, { suspended = false } = {}) {
  const reduced = useReducedMotion()
  const [state, setState] = useState({ index: 0, direction: 1, origin: null })
  const [playing, setPlaying] = useState(true)
  const [interacting, setInteracting] = useState(false)
  const progress = useMotionValue(0)
  const elapsed = useRef(0)
  const holdUntil = useRef(0)

  const goTo = useCallback(
    (next, { origin = null, byUser = true } = {}) => {
      elapsed.current = 0
      progress.set(0)
      if (byUser) holdUntil.current = performance.now() + HOLD_AFTER_CLICK_MS
      setState((s) => {
        const index = ((next % count) + count) % count
        if (index === s.index) return s
        const forward = byUser ? next > s.index : true
        return { index, direction: forward ? 1 : -1, origin }
      })
    },
    [count, progress],
  )

  const running = playing && !interacting && !suspended && !reduced

  useEffect(() => {
    if (!running) return undefined
    let frame
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(now - last, 100)
      last = now
      if (!document.hidden && now >= holdUntil.current) {
        elapsed.current += dt
        progress.set(Math.min(elapsed.current / AUTOPLAY_MS, 1))
        if (elapsed.current >= AUTOPLAY_MS) {
          elapsed.current = 0
          progress.set(0)
          setState((s) => ({ index: (s.index + 1) % count, direction: 1, origin: null }))
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, count, progress])

  const togglePlaying = useCallback(() => {
    holdUntil.current = 0
    setPlaying((p) => !p)
  }, [])

  return { ...state, goTo, playing, togglePlaying, setInteracting, progress }
}
