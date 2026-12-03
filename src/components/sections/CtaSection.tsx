'use client'

import { useMemo, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'

const CHIPS = ['Brand', 'Web', 'Growth', 'A bit of everything']

export default function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState<string[]>([])

  useWordReveal(sectionRef)

  const toggleChip = (chip: string) => {
    setSelected((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip],
    )
  }

  const mailtoHref = useMemo(() => {
    const subject =
      selected.length > 0
        ? `Let's talk about: ${selected.join(', ')}`
        : "Hello Auverta — Let's Connect"
    return `mailto:hello@auverta.studio?subject=${encodeURIComponent(subject)}`
  }, [selected])

  return (
    <section
      id="cta"
      ref={sectionRef}
      data-surface="dark"
      className="bg-violet px-[clamp(20px,5vw,72px)] py-[clamp(80px,11vw,150px)] text-white"
    >
      <div className="mx-auto max-w-[1280px]">
        <div data-auva-keepout className="max-w-[780px]">
          <p data-body-reveal className="auverta-eyebrow text-lime">
            04. Contact &middot; Your next chapter starts here
          </p>

          <WordReveal
            as="h2"
            ariaLabel="Got a good feeling? Let's follow it."
            className="mt-5 text-[clamp(44px,6vw,88px)] text-white"
            lines={[
              { segments: [{ text: 'Got a good' }] },
              {
                segments: [
                  { text: 'feeling? ' },
                  { text: "Let's (follow) it.", className: 'text-lime' },
                ],
              },
            ]}
          />

          <p data-body-reveal className="mt-6 max-w-[44ch] text-lg leading-[1.6] text-white/90">
            A big idea. A little question. A &lsquo;what if&rsquo;. We&apos;d love to hear it.
          </p>

          {/* Toggle chips */}
          <div
            data-body-reveal
            data-tour-target="cta-chips"
            className="mt-8 flex flex-wrap gap-3"
            role="group"
            aria-label="Select topics for your message"
          >
            {CHIPS.map((chip) => {
              const active = selected.includes(chip)
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => toggleChip(chip)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? 'border-lime bg-lime text-night font-semibold'
                      : 'border-white/50 bg-transparent text-white hover:border-white'
                  }`}
                >
                  {chip}
                </button>
              )
            })}
          </div>

          <div data-body-reveal className="mt-9 flex flex-col items-start gap-3">
            <a
              href={mailtoHref}
              data-tour-target="cta-button"
              className="group inline-flex min-h-[52px] items-center gap-3 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-night shadow-[0_18px_44px_rgba(19,13,42,0.22)] transition-transform duration-300 hover:scale-[1.03]"
            >
              <span>Let&apos;s Connect</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </a>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/75">
              Opens your email app. No forms, just a conversation.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
