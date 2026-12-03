'use client'

import { useEffect, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const underlineRef = useRef<SVGPathElement>(null)
  const [heroVisible, setHeroVisible] = useState(false)

  useWordReveal(sectionRef, { isHero: true })

  useEffect(() => {
    ensureGsap()
    const path = underlineRef.current
    const reduced = prefersReducedMotion()

    if (path) {
      const length = path.getTotalLength()
      if (reduced) {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 })
      } else {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
      }
    }

    const win = window as unknown as {
      __auvertaPreloaderLifted?: boolean
      __auvertaHeroRevealed?: boolean
    }

    const revealAll = () => {
      setHeroVisible(true)
      if (!reduced && path) {
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.9,
          delay: 0.45,
          ease: 'power3.out',
        })
      }
    }

    if (reduced || win.__auvertaHeroRevealed) {
      queueMicrotask(revealAll)
      return
    }

    if (win.__auvertaPreloaderLifted) {
      queueMicrotask(() => setHeroVisible(true))
    }

    const onLift = () => {
      setHeroVisible(true)
    }
    const onHeroReveal = () => {
      revealAll()
    }

    window.addEventListener('auverta:preloader-lift', onLift, { once: true })
    window.addEventListener('auverta:hero-reveal', onHeroReveal, { once: true })
    const failsafe = window.setTimeout(revealAll, 4000)

    return () => {
      window.clearTimeout(failsafe)
      window.removeEventListener('auverta:preloader-lift', onLift)
      window.removeEventListener('auverta:hero-reveal', onHeroReveal)
    }
  }, [])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={`relative flex min-h-screen flex-col justify-between bg-paper bg-[radial-gradient(ellipse_at_78%_30%,rgba(238,235,246,0.95),transparent_58%)] px-[clamp(20px,5vw,72px)] pt-28 pb-10 text-night transition-opacity duration-300 md:pt-32 md:pb-12 ${
        heroVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="mx-auto grid w-full max-w-[1280px] flex-1 items-center gap-12 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12">
        {/* Left column */}
        <div data-auva-keepout className="max-w-[780px]">
          <p
            data-body-reveal
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60"
          >
            <span>Independent minds</span>
            <span aria-hidden="true">&middot;</span>
            <span>Small studio</span>
            <span aria-hidden="true">&middot;</span>
            <span>Big energy</span>
          </p>

          <div data-tour-target="hero-headline">
            <WordReveal
              as="h1"
              ariaLabel="A little bold. A lot of possibility."
              className="mt-5 text-[clamp(48px,12vw,72px)] text-night md:text-[clamp(56px,8.6vw,132px)]"
              lines={[
                { segments: [{ text: 'A little bold.' }] },
                { segments: [{ text: 'A lot of' }] },
                {
                  segments: [
                    {
                      text: '(possibility).',
                      className: 'text-violet',
                      underline: (
                        <svg
                          viewBox="0 0 420 26"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.18em] w-full overflow-visible"
                        >
                          <path
                            ref={underlineRef}
                            d="M4 17 C92 6, 224 4, 414 14"
                            stroke="#baff00"
                            strokeWidth="10"
                            strokeLinecap="round"
                          />
                        </svg>
                      ),
                    },
                  ],
                },
              ]}
            />
          </div>

          <p
            data-body-reveal
            className="mt-7 max-w-[46ch] text-base leading-[1.6] text-night/75 md:text-lg"
          >
            We turn ambitious businesses into brands people feel, remember, and choose — brand,
            web, and growth under one roof.
          </p>

          <div data-body-reveal className="mt-8 flex flex-wrap items-center gap-5 sm:gap-7">
            <a
              href="#cta"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#cta', 1.4, 0)
              }}
              className="group inline-flex min-h-[48px] items-center gap-3 whitespace-nowrap rounded-full bg-pink px-7 py-3.5 text-sm font-semibold text-night shadow-[0_12px_30px_rgba(255,63,164,0.24)] transition-transform duration-200 hover:scale-[1.02]"
            >
              <span>Let&apos;s make something</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </a>

            <a
              href="#super-powers"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#super-powers', 1.25, -24)
              }}
              className="group inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm font-semibold text-night/80 transition-colors hover:text-violet"
            >
              <span>Explore Super Powers</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-y-0.5"
              >
                &rarr;
              </span>
            </a>
          </div>
        </div>

        {/* Right column: Clean layered editorial showcase without static Auva clutter */}
        <div
          data-body-reveal
          data-auva-keepout
          data-tour-target="hero-showcase"
          className="relative hidden lg:flex flex-col items-end justify-center"
        >
          <div className="relative w-full max-w-[390px]">
            <a
              href="#super-powers"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#super-powers', 1.25, -24)
              }}
              className="group block overflow-hidden rounded-[22px] border border-night/10 bg-white p-2.5 auverta-card-shadow transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-night">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${BASE}/images/branding.webp`}
                  alt="Auverta Studio visual craft"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-3 px-4 py-3.5 text-white">
                  <span className="font-display text-lg font-extrabold tracking-[-0.03em]">
                    Craft meets velocity
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime tabular-nums">
                    2026 &rarr;
                  </span>
                </div>
              </div>
            </a>

            {/* Overlapping compact corner metric tile */}
            <div className="mt-3 flex items-center justify-between border-t border-night/10 pt-2.5 text-night">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-night/60">
                Brand &middot; Web &middot; Growth
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-violet">
                All under one roof
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hairline strip */}
      <div
        data-body-reveal
        className="mx-auto mt-10 flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-night/10 pt-5"
      >
        <p className="text-sm font-medium text-night/70">
          Brand thinking &middot; Digital making &middot; Human connection
        </p>
        <a
          href="#super-powers"
          onClick={(e) => {
            e.preventDefault()
            scrollToTarget('#super-powers', 1.2, -24)
          }}
          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/70 transition-colors hover:text-violet"
        >
          <span>Scroll to get to know us</span>
          <span aria-hidden="true">&darr;</span>
        </a>
      </div>
    </section>
  )
}
