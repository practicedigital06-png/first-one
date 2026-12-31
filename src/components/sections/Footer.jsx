import { useLayoutEffect, useRef } from 'react'
import { BRAND, CONTACT_EMAIL, COURSES, NAV, SOCIALS } from '../../data/content.js'
import { scrollToSection } from '../../lib/scroll.js'
import Logo from '../ui/Logo.jsx'

/** The brand name set exactly as wide as the page. */
function Wordmark() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const fit = () => {
      el.style.fontSize = '100px'
      el.style.fontSize = `${(el.parentElement.clientWidth / el.offsetWidth) * 100}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(el.parentElement)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="mt-16 overflow-hidden text-center" aria-hidden="true">
      <span ref={ref} className="display inline-block bg-gradient-to-b from-ivory/25 to-ivory/0 bg-clip-text leading-[0.82] whitespace-nowrap text-transparent">
        {BRAND.name}
      </span>
    </div>
  )
}

export default function Footer({ onExplore }) {
  const jump = (id) => (e) => {
    e.preventDefault()
    scrollToSection(id)
  }
  const link = 'inline-block py-1 text-left text-[15px] text-ivory/70 transition-colors hover:text-ivory'

  return (
    <footer id="contact" className="relative border-t border-white/10 pt-20">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-12 lg:grid-cols-[1.5fr_1fr_1.4fr_1fr_1.3fr]">
        <div className="col-span-2 lg:col-span-1">
          <a href="#home" onClick={jump('home')} aria-label="AIVORA home">
            <Logo />
          </a>
          <p className="mt-4 max-w-56 text-sm leading-relaxed text-ivory/60">{BRAND.tagline}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold">Navigate</h2>
          <ul className="mt-4 space-y-1">
            {NAV.map((item) => (
              <li key={item.target}>
                <a href={`#${item.target}`} onClick={jump(item.target)} className={link}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">Courses</h2>
          <ul className="mt-4 space-y-1">
            {COURSES.map((course) => (
              <li key={course.id}>
                <button type="button" onClick={() => onExplore(course.id)} className={link}>
                  {course.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Follow</h2>
          <ul className="mt-4 space-y-1">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                    {s.label}
                  </a>
                ) : (
                  <span className="inline-block py-1 text-[15px] text-ivory/45">{s.label} (coming soon)</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h2 className="text-sm font-semibold">Contact</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ivory/70">Questions about a course?</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${link} mt-1 break-all underline decoration-white/25 underline-offset-4`}>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div className="shell">
        <Wordmark />
        <p className="border-t border-white/10 py-6 text-sm text-ivory/50">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
