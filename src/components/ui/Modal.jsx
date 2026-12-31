import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Accessible dialog: traps focus, closes on Escape or backdrop click, locks page
 * scroll, and returns focus to whatever opened it. Wrap in <AnimatePresence>.
 */
export default function Modal({ label, onClose, className = 'max-w-lg', style, children }) {
  const panel = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const opener = document.activeElement
    const root = document.getElementById('root')
    root.inert = true
    document.documentElement.style.overflow = 'hidden'
    panel.current.focus({ preventScroll: true })

    const onKey = (e) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const items = [...panel.current.querySelectorAll(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (e.shiftKey && (at === first || at === panel.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && at === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      root.inert = false
      document.documentElement.style.overflow = ''
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[70] flex overflow-y-auto overscroll-contain p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md" onClick={() => close.current()} aria-hidden="true" />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={style}
        className={`relative m-auto w-full overflow-hidden rounded-3xl border border-white/12 bg-[#0d0d18] shadow-2xl outline-none ${className}`}
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 24, scale: 0.97 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          onClick={() => close.current()}
          aria-label="Close"
          className="glass absolute top-4 right-4 z-20 grid size-10 place-items-center rounded-full"
        >
          <X className="size-4.5" />
        </button>
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
