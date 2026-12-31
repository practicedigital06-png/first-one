import { AnimatePresence, motion, useTransform } from 'framer-motion'
import { ArrowUp, Bot, CalendarCheck, Check, Mail, Play, Sparkles, Table2, Zap } from 'lucide-react'
import dunes from '../../assets/renders/art_dunes.webp'
import bloom from '../../assets/renders/art_bloom.webp'
import arches from '../../assets/renders/art_arches.webp'
import serum from '../../assets/renders/art_serum.webp'

/* Small 3D objects rendered per theme (bit_<course>_<name>.webp). */
const BITS = import.meta.glob('../../assets/renders/bit_*.webp', { eager: true, import: 'default' })
const bit = (name) => BITS[`../../assets/renders/bit_${name}.webp`]

/* ------------------------------------------------------------ card kinds */
function ImageCard({ src, caption }) {
  return (
    <figure className="glass w-40 rounded-2xl p-2">
      <img src={src} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />
      <figcaption className="flex items-start gap-2 px-1.5 pt-2.5 pb-1 text-xs leading-snug text-ivory/80">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-[var(--accent)]" />
        {caption}
      </figcaption>
    </figure>
  )
}

function FlowCard({ title, icons, status }) {
  return (
    <div className="glass w-60 rounded-2xl p-4">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-3.5 flex items-center">
        {icons.map((Icon, i) => (
          <div key={i} className="contents">
            {i > 0 && (
              <svg className="h-2 flex-1" preserveAspectRatio="none" viewBox="0 0 40 8">
                <path d="M0 4H40" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 4" className="dash-flow" />
              </svg>
            )}
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10">
              <Icon className="size-4.5" />
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-ivory/70">
        <span className="size-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
        {status}
      </p>
    </div>
  )
}

function VideoCard({ src, title, length, tall }) {
  return (
    <div className={`glass rounded-2xl p-2 ${tall ? 'w-36' : 'w-44'}`}>
      <div className="relative overflow-hidden rounded-xl">
        <img src={src} alt="" className={`w-full object-cover ${tall ? 'aspect-[9/14]' : 'aspect-video'}`} />
        <span className="absolute inset-0 grid place-items-center bg-black/10">
          <span className="grid size-10 place-items-center rounded-full bg-ivory/90 text-ink">
            <Play className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
        <span className="absolute inset-x-2 bottom-2 h-1 overflow-hidden rounded-full bg-white/30">
          <span className="typing block h-full bg-[var(--accent)]" />
        </span>
      </div>
      <p className="flex justify-between gap-2 px-1.5 pt-2.5 pb-1 text-xs text-ivory/80">
        <span>{title}</span>
        <span className="text-ivory/55 tabular-nums">{length}</span>
      </p>
    </div>
  )
}

function Chip({ icon: Icon, children }) {
  return (
    <p className="glass flex items-center gap-2.5 rounded-full py-2 pr-4 pl-2 text-xs whitespace-nowrap">
      <span className="grid size-7 place-items-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
        <Icon className="size-3.5" />
      </span>
      {children}
    </p>
  )
}

function TaskCard({ title, items }) {
  return (
    <div className="glass w-52 rounded-2xl p-4">
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-3 space-y-2.5">
        {items.map(([text, done]) => (
          <li key={text} className="flex items-center gap-2.5 text-xs text-ivory/80">
            <span
              className={`grid size-4.5 place-items-center rounded-full border ${
                done ? 'border-transparent bg-[var(--accent)] text-[var(--on-accent)]' : 'border-white/30'
              }`}
            >
              {done && <Check className="size-3" strokeWidth={3} />}
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}

function WritingCard({ title }) {
  return (
    <div className="glass w-52 rounded-2xl p-4">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-3 space-y-2">
        {[100, 86, 94, 58].map((w, i) => (
          <span key={i} className="block h-1.5 rounded-full bg-white/12" style={{ width: `${w}%` }}>
            <span className="typing block h-full rounded-full bg-ivory/60" style={{ animationDelay: `${i * 0.35}s` }} />
          </span>
        ))}
      </div>
    </div>
  )
}

function Swatches({ images }) {
  return (
    <div className="glass flex gap-1.5 rounded-2xl p-2">
      {images.map((src) => (
        <img key={src} src={src} alt="" className="h-20 w-15 rounded-lg object-cover" />
      ))}
    </div>
  )
}

function ReplyCard({ ask, reply }) {
  return (
    <div className="glass w-60 rounded-2xl p-3.5 text-xs leading-relaxed">
      <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-[var(--accent)] px-3 py-1.5 text-[var(--on-accent)]">
        {ask}
      </p>
      <p className="mt-2.5 flex gap-2 text-ivory/85">
        <Bot className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
        {reply}
      </p>
    </div>
  )
}

function TrendCard({ title }) {
  return (
    <div className="glass w-52 rounded-2xl p-4">
      <p className="flex items-center justify-between text-sm font-semibold">
        {title}
        <ArrowUp className="size-4 rotate-45 text-[var(--accent)]" />
      </p>
      <svg viewBox="0 0 180 56" className="mt-3 w-full">
        <path d="M2 48C22 46 28 34 48 36S78 50 98 34s30-6 46-16 22-12 34-14" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M2 48C22 46 28 34 48 36S78 50 98 34s30-6 46-16 22-12 34-14V56H2Z" fill="var(--accent)" opacity="0.14" />
      </svg>
    </div>
  )
}

/* ------------------------------------------- what floats around each slide */
const L1 = { left: '11%', top: '38%' }
const L2 = { left: '20%', top: '65.5%' }
/* Right-hand cards stop short of the selector (narrower gap on tablets). */
const R1 = { left: 'min(73%, calc(100% - var(--rc)))', top: '35%' }
const R2 = { left: 'min(72%, calc(100% - var(--rc)))', top: '54.5%' }

/* The overview has room for four cards. Course scenes are busier, so they get two. */
const SETS = {
  intro: [
    { at: L1, depth: 1.2, el: <ImageCard src={dunes} caption="Dunes under a pale moon" /> },
    { at: R1, depth: 0.8, el: <FlowCard title="Lead follow-up" icons={[Mail, Bot, Table2]} status="Running now" /> },
    { at: R2, depth: 1.5, el: <VideoCard src={serum} title="Ad draft 2" length="0:15" /> },
    { at: L2, depth: 0.6, el: <Chip icon={Sparkles}>Writing your caption</Chip> },
  ],
  automation: [
    { at: L1, depth: 1.1, el: <FlowCard title="New enquiry" icons={[Mail, Zap, CalendarCheck]} status="Workflow live" /> },
    { at: R1, depth: 0.8, el: <TaskCard title="Handled for you" items={[['Sort the inbox', true], ['Draft the reply', true], ['Update the sheet', false]]} /> },
  ],
  ugc: [
    { at: L1, depth: 1.2, el: <VideoCard src={serum} title="Take 3" length="0:12" tall /> },
    { at: R1, depth: 0.8, el: <ReplyCard ask="Give me a hook" reply="“Still skipping this step every morning?”" /> },
  ],
  content: [
    { at: L1, depth: 1.1, el: <Swatches images={[bloom, arches, dunes]} /> },
    { at: R1, depth: 0.8, el: <WritingCard title="Blog draft" /> },
  ],
  business: [
    { at: L1, depth: 1.1, el: <ReplyCard ask="Test this idea" reply="Start with ten customer interviews. Here is your script." /> },
    { at: R1, depth: 0.8, el: <TrendCard title="Site visits" /> },
  ],
}

/* Depth-of-field 3D bits: [name, position, width, depth] */
const SCATTER = [
  ['star', { left: '23%', top: '32%' }, 'clamp(34px,4.2vw,62px)', 1.6],
  ['cube', { left: '80%', top: '9%' }, 'clamp(30px,3.4vw,50px)', 0.7],
  ['orb', { left: '66%', top: '71%' }, 'clamp(26px,3vw,46px)', 1.1],
  ['far', { left: '3%', top: '16%' }, 'clamp(56px,7.5vw,112px)', 0.4],
  ['near', { left: '-2%', top: '66%' }, 'clamp(90px,11vw,170px)', 2.4],
]

function Parallax({ mx, my, depth, className, style, children }) {
  const x = useTransform(mx, (v) => v * depth * -34)
  const y = useTransform(my, (v) => v * depth * -26)
  return (
    <motion.div className={className} style={{ ...style, x, y }}>
      {children}
    </motion.div>
  )
}

export default function Floaters({ slide, mx, my }) {
  return (
    <div className="pointer-events-none absolute inset-0 [--rc:25rem] max-xl:[--rc:21.5rem] max-lg:[--rc:16rem]" aria-hidden="true">
      <AnimatePresence>
        <motion.div key={slide.id} className="absolute inset-0" initial="enter" animate="center" exit="exit" variants={{ enter: {}, center: {}, exit: {} }}>
          {SCATTER.map(([name, pos, width, depth], i) => {
            const src = bit(`${slide.id}_${name}`)
            if (!src) return null
            return (
              <Parallax key={name} mx={mx} my={my} depth={depth} className="absolute" style={{ ...pos, width }}>
                <motion.div
                  variants={{
                    enter: { opacity: 0, scale: 0.3, rotate: -40 },
                    center: { opacity: 1, scale: 1, rotate: 0, transition: { duration: 1.2, delay: 0.2 + i * 0.07, ease: [0.22, 1, 0.36, 1] } },
                    exit: { opacity: 0, scale: 0.6, rotate: 30, transition: { duration: 0.45 } },
                  }}
                >
                  <img src={src} alt="" className="floaty w-full" style={{ '--dur': `${5 + i}s`, '--delay': `${-i * 1.7}s`, '--r0': '-9deg', '--r1': '9deg' }} />
                </motion.div>
              </Parallax>
            )
          })}
          <div className="relative mx-auto h-full max-w-[96rem]">
            {SETS[slide.id].map(({ at, depth, el }, i) => (
              <Parallax
                key={i}
                mx={mx}
                my={my}
                depth={depth}
                /* Below desktop only the overview keeps cards: course renders carry their own. */
                className={`absolute max-xl:scale-[0.84] max-lg:scale-[0.74] ${
                  i > 1 ? 'hidden xl:block' : slide.id === 'intro' ? 'hidden md:block' : 'hidden lg:block'
                }`}
                style={at}
              >
                <motion.div
                  variants={{
                    enter: { opacity: 0, y: 46, scale: 0.86, filter: 'blur(10px)' },
                    center: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.9, delay: 0.45 + i * 0.12, ease: [0.22, 1, 0.36, 1] } },
                    exit: { opacity: 0, y: -30, scale: 0.92, filter: 'blur(8px)', transition: { duration: 0.4, delay: i * 0.04 } },
                  }}
                >
                  <div className="floaty" style={{ '--dur': `${6.5 + i * 0.8}s`, '--delay': `${-i * 2.1}s` }}>
                    {el}
                  </div>
                </motion.div>
              </Parallax>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
