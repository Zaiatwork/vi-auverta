'use client'

import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/src/components/ui/Logo'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

const NAV_LINKS = [
  { label: 'Super Powers', href: '#super-powers' },
  { label: 'Our Flow', href: '#flow' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#cta' },
]

export default function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    ensureGsap()

    const win = window as unknown as {
      __auvertaPreloaderLifted?: boolean
      __auvertaHeroRevealed?: boolean
    }
    const alreadyRevealed = Boolean(win.__auvertaPreloaderLifted || win.__auvertaHeroRevealed)

    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || alreadyRevealed) {
        gsap.set(header, { opacity: 1, y: 0 })
        return
      }

      gsap.set(header, { opacity: 0, y: -10 })
      const onReveal = () => {
        gsap.to(header, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power3.out',
        })
      }
      window.addEventListener('auverta:nav-reveal', onReveal, { once: true })
      const failsafe = window.setTimeout(onReveal, 4000)
      return () => {
        window.clearTimeout(failsafe)
        window.removeEventListener('auverta:nav-reveal', onReveal)
      }
    }, header)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    setMenuOpen(false)
    scrollToTarget(href, 1.25, -24)
  }

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 border-b border-night/10 bg-paper/80 px-[clamp(20px,5vw,72px)] backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <a
            href="#hero"
            onClick={(e) => handleAnchor(e, '#hero')}
            aria-label="Auverta Studio home"
            data-header-logo-target
            className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap transition-opacity duration-200 hover:opacity-80"
          >
            <Logo size="sm" markColor="var(--violet)" textColor="var(--night)" />
          </a>

          {/* Zone 2: Clean single-line typography nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchor(e, item.href)}
                className="relative inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap text-sm font-medium text-night/70 transition-colors duration-200 hover:text-night after:absolute after:bottom-1.5 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-violet after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + Mobile trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href="mailto:hello@auverta.studio?subject=Hello%20Auverta"
              className="group hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-pink px-5 py-2 text-sm font-semibold text-night shadow-[0_8px_22px_rgba(255,63,164,0.22)] transition-transform duration-200 hover:scale-[1.02] md:inline-flex"
            >
              <span>Let&apos;s Connect</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
              >
                &rarr;
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-sheet"
              aria-label="Open navigation menu"
              className="inline-flex min-h-[40px] min-w-[44px] items-center justify-center rounded-full border border-night/15 bg-white/80 px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-night md:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Night mobile menu sheet */}
      {menuOpen && (
        <div
          id="mobile-nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-surface="dark"
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-night px-6 py-7 text-white md:hidden"
        >
          <div className="flex items-center justify-between">
            <Logo size="sm" markColor="var(--lime)" textColor="#ffffff" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 px-4 font-mono text-xs uppercase tracking-[0.18em] text-white"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile sections" className="flex flex-col gap-4">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchor(e, item.href)}
                className="flex min-h-[56px] items-baseline gap-4 border-b border-white/10 pb-3 font-display text-4xl font-extrabold tracking-[-0.04em] text-white transition-colors hover:text-lime"
              >
                <span className="font-mono text-xs tracking-[0.18em] text-lime">
                  0{idx + 1}
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-4">
            <a
              href="mailto:hello@auverta.studio?subject=Hello%20Auverta"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-pink px-6 py-3 text-base font-semibold text-night"
            >
              <span>Let&apos;s Connect</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">
              hello@auverta.studio
            </p>
          </div>
        </div>
      )}
    </>
  )
}
