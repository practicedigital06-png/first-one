import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, LoaderCircle } from 'lucide-react'
import { COURSES, SIGNUP_ENDPOINT } from '../../data/content.js'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'

const FIELD =
  'mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-[15px] text-ivory placeholder:text-ivory/35 focus:border-[var(--accent)] focus:outline-none focus-visible:outline-2'

export default function SignupDialog({ interest = 'all', onClose }) {
  const [status, setStatus] = useState('idle') // idle | sending | sent | preview | error
  const [name, setName] = useState('')

  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (!SIGNUP_ENDPOINT) {
      setStatus('preview')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(SIGNUP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const done = status === 'sent' || status === 'preview'

  return (
    <Modal label="Get started with AIVORA" onClose={onClose} className="max-w-md">
      <div className="relative p-7 sm:p-9">
        <div className="pointer-events-none absolute -top-32 left-1/2 size-72 -translate-x-1/2 rounded-full bg-[var(--glow)] opacity-60 blur-3xl" />
        {done ? (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative py-6 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
              <Check className="size-6" strokeWidth={2.5} />
            </span>
            <h2 className="heading mt-6 text-3xl" role="status">
              {status === 'sent' ? `Thanks, ${name.split(' ')[0]}.` : 'This is a preview.'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">
              {status === 'sent'
                ? 'We have received your details.'
                : 'Sign-ups are not connected yet, so your details were not sent or saved.'}
            </p>
            <Button className="mt-7" onClick={onClose}>
              Back to the site
            </Button>
          </motion.div>
        ) : (
          <form onSubmit={submit} className="relative">
            <h2 className="heading pr-10 text-4xl">Start learning</h2>
            <p className="mt-2 text-sm text-ivory/70">Tell us where to begin.</p>

            <label className="mt-6 block text-sm text-ivory/80">
              Name
              <input name="name" required autoComplete="name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="mt-4 block text-sm text-ivory/80">
              Email
              <input name="email" type="email" required autoComplete="email" className={FIELD} />
            </label>
            <label className="mt-4 block text-sm text-ivory/80">
              I want to learn
              <select name="course" defaultValue={interest} className={`${FIELD} [&>option]:bg-[#0d0d18]`}>
                <option value="all">All four courses</option>
                {COURSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            {status === 'error' && (
              <p role="alert" className="mt-4 text-sm text-[#ff9c8a]">
                That did not send. Check your connection and try again.
              </p>
            )}

            <Button type="submit" className="mt-6 w-full" disabled={status === 'sending'}>
              {status === 'sending' ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="order-last size-4" />}
              {status === 'sending' ? 'Sending' : 'Get Started'}
            </Button>
          </form>
        )}
      </div>
    </Modal>
  )
}
