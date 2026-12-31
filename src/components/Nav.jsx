import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { NAV } from '../data/content.js'
import { scrollToSection } from '../lib/scroll.js'
import Button from './ui/Button.jsx'
import Logo from './ui/Logo.jsx'

export default function Nav({ onStart }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 24)
      let current = 'home'
      for (const { target } of NAV) {
        const el = document.getElementById(target)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) current = target
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    document.body.style.overflow = ''
    scrollToSection(id)
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.15 }}
      className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)]"
    >
      <div
        className={`absolute inset-0 border-b transition-all duration-500 ${
          solid && !open ? 'border-white/10 bg-ink/65 backdrop-blur-xl' : 'border-transparent'
        }`}
      />
      <nav aria-label="Main" className="relative flex h-18 items-center justify-between px-5 md:h-22 md:px-10">
        <a href="#home" onClick={go('home')} aria-label="AIVORA home" className="relative z-10">
          <Logo />
        </a>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
          {NAV.map((item) => (
            <li key={item.target}>
              <a
                href={`#${item.target}`}
                onClick={go(item.target)}
                aria-current={active === item.target ? 'true' : undefined}
                className={`relative py-2 text-sm transition-colors hover:text-ivory ${
                  active === item.target ? 'text-ivory' : 'text-ivory/65'
                }`}
              >
                {item.label}
                {active === item.target && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--accent)]"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="relative z-10 flex items-center gap-2">
          <Button size="sm" onClick={onStart} className="max-[359px]:hidden">
            Get Started
          </Button>
          <button
            type="button"
            className="glass grid size-10 place-items-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.65, ease: [0.7, 0, 0.2, 1] }}
            className="fixed inset-0 -z-10 flex h-dvh flex-col justify-center bg-ink px-8 lg:hidden"
          >
            <ul className="space-y-3">
              {NAV.map((item, i) => (
                <motion.li
                  key={item.target}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                >
                  <a href={`#${item.target}`} onClick={go(item.target)} className="heading text-5xl">
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
