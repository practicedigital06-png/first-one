import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { COURSES, SLIDES } from '../../data/content.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useShowcase } from '../../hooks/useShowcase.js'
import { scrollToSection } from '../../lib/scroll.js'
import Button from '../ui/Button.jsx'
import Backdrop from './Backdrop.jsx'
import FitHeadline from './FitHeadline.jsx'
import Floaters from './Floaters.jsx'
import Particles from './Particles.jsx'
import Selector from './Selector.jsx'
import Stage from './Stage.jsx'

const EASE = [0.22, 1, 0.36, 1]

/* Page entrance for the bar under the headline. */
const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
})

export default function Hero({ suspended, request, onPreview, onCourse }) {
  const ref = useRef(null)
  const swipe = useRef(null)
  const [inView, setInView] = useState(true)
  const show = useShowcase(SLIDES.length, { suspended: suspended || !inView })
  const { index, direction, origin, goTo, setInteracting } = show
  const slide = SLIDES[index]
  const desktop = useMediaQuery('(min-width: 1024px)')

  /* Autoplay rests once the hero has mostly scrolled away. */
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio > 0.35), {
      threshold: [0, 0.35, 0.6],
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  /* Pointer parallax, smoothed. -0.5 … 0.5 across the hero. */
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 })
  const my = useSpring(rawY, { stiffness: 60, damping: 18 })
  const stageX = useTransform(mx, (v) => v * 26)
  const stageY = useTransform(my, (v) => v * 16)
  const rotateY = useTransform(mx, (v) => v * 9)
  const rotateX = useTransform(my, (v) => v * -7)
  const titleX = useTransform(mx, (v) => v * -18)

  /* Scroll parallax as the hero leaves the screen. */
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const backY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const midY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  /* The page accent follows the hero while it is on screen. */
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', slide.theme.accent)
    root.style.setProperty('--glow', slide.theme.glow)
    root.style.setProperty('--on-accent', slide.theme.ink)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', slide.theme.bg)
  }, [slide])

  /* Other parts of the page can ask the hero to show a course. */
  useEffect(() => {
    if (!request) return
    const at = SLIDES.findIndex((s) => s.id === request.id)
    if (at >= 0) goTo(at)
  }, [request, goTo])

  const isCourse = index > 0

  return (
    <section
      id="home"
      ref={ref}
      data-hero
      aria-roledescription="carousel"
      aria-label="Course showcase"
      className="relative isolate flex min-h-[max(100svh,680px)] flex-col overflow-hidden lg:h-[max(100svh,660px)] lg:min-h-0"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        rawX.set((e.clientX - r.left) / r.width - 0.5)
        rawY.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerDown={(e) => {
        swipe.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null
      }}
      onPointerUp={(e) => {
        const start = swipe.current
        swipe.current = null
        if (!start || e.target.closest('button, a')) return
        const dx = e.clientX - start.x
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.4) goTo(index + (dx < 0 ? 1 : -1))
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <Backdrop slide={slide} origin={origin ?? '50% 58%'} />
      <Particles color={slide.theme.accent} />

      <h1 className="sr-only">
        {isCourse ? slide.headline : 'Master AI. Build Your Future.'}
      </h1>
      <p className="sr-only" aria-live={show.playing ? 'off' : 'polite'}>
        {isCourse ? `${slide.name}. ${slide.description}` : slide.description}
      </p>

      <div className="relative flex min-h-0 flex-1 flex-col items-center px-5 pt-20 md:px-10 md:pt-24 lg:pt-22">
        {/* label */}
        <div className="relative h-5 w-full text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={slide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="text-[10.5px] font-semibold tracking-[0.3em] text-ivory/75 uppercase sm:text-xs sm:tracking-[0.42em]"
            >
              {isCourse ? `Course ${slide.number} / ${slide.level}` : 'The future is artificial intelligence'}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* oversized back line */}
        <motion.div aria-hidden="true" data-fit-box style={{ y: backY, x: titleX }} className="relative z-0 w-full max-w-[96rem] lg:px-28">
          <div className="grid place-items-center">
            <AnimatePresence>
              <motion.div key={slide.id} className="col-start-1 row-start-1" initial="enter" animate="center" exit="exit">
                <FitHeadline
                  lines={[slide.back]}
                  fill={1}
                  maxVh={0.215}
                  wordClassName="bg-gradient-to-b from-ivory via-ivory to-ivory/45 bg-clip-text text-transparent"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* the object */}
        <motion.div
          style={{ y: midY }}
          className="pointer-events-none relative z-10 -mt-[2.5vh] flex w-full flex-1 items-center justify-center md:-mt-[4vh] lg:min-h-0"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.25, ease: EASE }}
            className="w-[min(93%,34rem)] md:w-[min(76vw,39rem)] lg:flex lg:h-full lg:w-full lg:items-center lg:justify-center"
          >
            <motion.div
              style={{ x: stageX, y: stageY, rotateX, rotateY, transformPerspective: 1100 }}
              className="w-full lg:aspect-[15/13] lg:h-[112%] lg:w-auto lg:max-w-[min(62vw,54rem)]"
            >
              <Stage slide={slide} direction={direction} />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* floating cards */}
        <motion.div style={{ opacity: fade }} className="absolute inset-0 z-20 overflow-hidden">
          <Floaters slide={slide} mx={mx} my={my} />
        </motion.div>

        {/* front line, over the object */}
        <motion.div aria-hidden="true" data-fit-box className="pointer-events-none relative z-30 -mt-[6vh] w-full max-w-[96rem] lg:-mt-[8vh] lg:px-24 xl:px-28">
          <div className="grid place-items-center [filter:drop-shadow(0_10px_30px_rgb(0_0_0/0.65))]">
            <AnimatePresence>
              <motion.div key={slide.id} className="col-start-1 row-start-1" initial="enter" animate="center" exit="exit">
                <FitHeadline
                  lines={desktop ? [slide.front] : slide.frontMobile}
                  fill={desktop ? 0.92 : 0.94}
                  maxVh={desktop ? 0.135 : 0.076}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* description, actions, selector */}
        <div className="relative z-40 mt-3 flex w-full max-w-[96rem] flex-col items-center gap-4 pb-4 sm:mt-4 sm:gap-5 sm:pb-6 lg:mt-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:pb-8 lg:pr-32">
          <motion.div {...rise(0.85)} className="relative grid max-w-md text-center lg:max-w-[21rem] lg:text-left xl:max-w-[25rem]">
            <AnimatePresence initial={false}>
              <motion.p
                key={slide.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.4, ease: EASE } }}
                exit={{ opacity: 0, y: -12, transition: { duration: 0.3 } }}
                className="col-start-1 row-start-1 self-end text-sm leading-relaxed text-ivory/80 md:text-[15px]"
              >
                {slide.description}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          <motion.div {...rise(1)} className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {isCourse ? (
              <Button onClick={() => onCourse(COURSES[index - 1].id)} className="max-sm:h-11 max-sm:gap-1.5 max-sm:px-4 max-sm:text-[13.5px] lg:max-xl:h-12 lg:max-xl:px-5 lg:max-xl:text-sm">
                Explore Course
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button onClick={() => scrollToSection('courses')} className="max-sm:h-11 max-sm:gap-1.5 max-sm:px-4 max-sm:text-[13.5px] lg:max-xl:h-12 lg:max-xl:px-5 lg:max-xl:text-sm">
                Explore All Courses
                <ArrowRight className="size-4" />
              </Button>
            )}
            <Button variant="glass" onClick={onPreview} className="max-sm:h-11 max-sm:gap-1.5 max-sm:px-4 max-sm:text-[13.5px] lg:max-xl:h-12 lg:max-xl:px-5 lg:max-xl:text-sm">
              <Play className="size-3.5 fill-current" />
              Watch Preview
            </Button>
          </motion.div>

          <div className="lg:absolute lg:top-auto lg:right-0 lg:bottom-8">
            <Selector {...show} setInteracting={setInteracting} />
          </div>
        </div>
      </div>
    </section>
  )
}
