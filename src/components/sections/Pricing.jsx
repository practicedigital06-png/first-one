import { Check } from 'lucide-react'
import { PLANS } from '../../data/content.js'
import Button from '../ui/Button.jsx'
import { Reveal, RevealHeading } from '../ui/Reveal.jsx'

export default function Pricing({ onChoose }) {
  return (
    <section id="pricing" className="relative py-24 md:py-32" aria-labelledby="pricing-title">
      <div className="shell">
        <div id="pricing-title" className="text-center">
          <RevealHeading lines={['Simple pricing']} className="text-5xl md:text-7xl" />
          <Reveal className="mt-4 text-sm text-ivory/60">Sample prices, shown for layout.</Reveal>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.12} className="h-full">
              <article
                className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] border p-8 md:p-10 ${
                  plan.featured ? 'border-[var(--accent)]/55' : 'border-white/12 bg-white/[0.02]'
                }`}
                style={
                  plan.featured
                    ? { background: 'radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--glow) 78%, transparent), #0b0b15 72%)' }
                    : undefined
                }
              >
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="heading mt-6 text-6xl tabular-nums md:text-7xl">{plan.price}</p>
                <p className="mt-2 text-sm text-ivory/60">{plan.note}</p>
                <ul className="mt-8 mb-10 space-y-3 border-t border-white/12 pt-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px] text-ivory/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.featured ? 'primary' : 'glass'}
                  className="mt-auto w-full"
                  onClick={() => onChoose(plan.id === 'all' ? 'all' : 'automation')}
                  aria-label={`Get Started with ${plan.name}`}
                >
                  Get Started
                </Button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
