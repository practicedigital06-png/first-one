import { useEffect, useRef } from 'react'

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Drifting motes and a few comet-like light trails, tinted by the course. */
export default function Particles({ color }) {
  const canvasRef = useRef(null)
  const target = useRef(rgb(color))

  useEffect(() => {
    target.current = rgb(color)
  }, [color])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let frame = 0
    let visible = true
    const tint = [...target.current]

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()

    const motes = Array.from({ length: window.innerWidth < 768 ? 34 : 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.5 + Math.random() ** 3 * 1.7,
      v: 0.008 + Math.random() * 0.022,
      phase: Math.random() * 6.28,
    }))
    const comets = [
      { rx: 0.34, ry: 0.19, tilt: -0.24, speed: 0.34, offset: 0 },
      { rx: 0.42, ry: 0.11, tilt: 0.19, speed: -0.23, offset: 2.4 },
      { rx: 0.26, ry: 0.27, tilt: 0.62, speed: 0.19, offset: 4.4 },
    ]

    let last = performance.now()
    let t = 0
    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      if (!visible) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      t += dt
      for (let i = 0; i < 3; i++) tint[i] += (target.current[i] - tint[i]) * Math.min(dt * 3, 1)
      const c = tint.map(Math.round).join(',')

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.y -= m.v * dt
        if (m.y < -0.02) m.y = 1.02
        const x = m.x * w + Math.sin(t * 0.6 + m.phase) * 9
        const a = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase))
        ctx.fillStyle = `rgba(${c},${a * 0.22})`
        ctx.beginPath()
        ctx.arc(x, m.y * h, m.r * 3.4, 0, 6.29)
        ctx.fill()
        ctx.fillStyle = `rgba(255,255,255,${a})`
        ctx.beginPath()
        ctx.arc(x, m.y * h, m.r * 0.7, 0, 6.29)
        ctx.fill()
      }

      const cx = w / 2
      const cy = h * 0.53
      const span = Math.min(w, h * 1.7)
      ctx.lineCap = 'round'
      for (const k of comets) {
        const head = t * k.speed + k.offset
        const dir = Math.sign(k.speed)
        let px
        let py
        for (let i = 0; i <= 26; i++) {
          const a = head - dir * i * 0.034
          const ex = Math.cos(a) * k.rx * span
          const ey = Math.sin(a) * k.ry * span
          const x = cx + ex * Math.cos(k.tilt) - ey * Math.sin(k.tilt)
          const y = cy + ex * Math.sin(k.tilt) + ey * Math.cos(k.tilt)
          if (i > 0) {
            const fade = (1 - i / 26) ** 1.7
            ctx.strokeStyle = `rgba(${c},${fade * 0.55})`
            ctx.lineWidth = fade * 2.4
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(x, y)
            ctx.stroke()
          }
          px = x
          py = y
        }
      }
    }
    frame = requestAnimationFrame(draw)

    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    seen.observe(canvas)
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      window.removeEventListener('resize', size)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
}
