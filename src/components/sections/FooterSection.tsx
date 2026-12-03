'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { SITE } from '@/content/site'
import { prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const REEL_CARDS = [
  {
    id: '01',
    title: 'Brand Identity',
    tag: 'Super Powers',
    href: '#super-powers',
    image: '/images/branding.webp',
  },
  {
    id: '02',
    title: 'Flagship Web',
    tag: 'Engineering',
    href: '#super-powers',
    image: '/images/super-power/web.webp',
  },
  {
    id: '03',
    title: 'Discovery & Flow',
    tag: 'Our Flow',
    href: '#flow',
    image: '/images/flow/strategy.webp',
  },
  {
    id: '04',
    title: 'AI Visual Systems',
    tag: 'Content Lab',
    href: '#super-powers',
    image: '/images/super-power/ai-content.webp',
  },
  {
    id: '05',
    title: 'Motion Craft',
    tag: 'Super Powers',
    href: '#super-powers',
    image: '/images/workflow/framer-card.jpg',
  },
  {
    id: '06',
    title: 'Growth Campaigns',
    tag: 'Contact',
    href: '#cta',
    image: '/images/super-power/digital-marketing.webp',
  },
]

const NAV_ITEMS = [
  { label: 'Home', href: '#hero' },
  { label: 'Super Powers', href: '#super-powers' },
  { label: 'Our Flow', href: '#flow' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#cta' },
]

export default function FooterSection() {
  const wordmarkBandRef = useRef<HTMLDivElement>(null)
  const wordmarkWrapRef = useRef<HTMLDivElement>(null)
  const wordmarkTextRef = useRef<HTMLSpanElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [studioClock, setStudioClock] = useState('')

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches || prefersReducedMotion())
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setStudioClock(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      )
    }
    queueMicrotask(tick)
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Fit the edge-to-edge "AUVERTA" display wordmark precisely across full viewport width
  useLayoutEffect(() => {
    const wrap = wordmarkWrapRef.current
    const text = wordmarkTextRef.current
    if (!wrap || !text) return

    let rafId = 0
    let lastWidth = 0
    let disposed = false

    const fit = (force = false) => {
      if (disposed) return
      const targetWidth = wrap.clientWidth
      if (!targetWidth) return
      if (!force && Math.abs(targetWidth - lastWidth) < 0.5) return
      lastWidth = targetWidth

      const prevSize = text.style.fontSize
      text.style.fontSize = '100px'

      const range = document.createRange()
      range.selectNodeContents(text)
      const measuredWidth = range.getBoundingClientRect().width
      range.detach()

      if (measuredWidth > 0) {
        const nextSize = (targetWidth / measuredWidth) * 100
        text.style.fontSize = `${nextSize}px`
      } else {
        text.style.fontSize = prevSize
      }
    }

    const scheduleFit = (force = false) => {
      if (rafId) window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        fit(force)
      })
    }

    fit(true)
    const observer = new ResizeObserver(() => scheduleFit(false))
    observer.observe(wrap)
    document.fonts?.ready.then(() => scheduleFit(true)).catch(() => {})

    return () => {
      disposed = true
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: wordmarkBandRef,
    offset: ['start end', 'end end'],
  })

  // Blocky horizontal stance at rest (0.54) stretching smoothly up to crisp condensed monument (0.88) at scroll bottom
  const scaleY = useTransform(scrollYProgress, [0, 0.35, 1], [0.54, 0.72, 0.88])

  const handleSmoothAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollToTarget(href, 1.25, -24)
  }

  return (
    <footer
      data-surface="dark"
      className="relative border-t border-white/10 bg-night text-paper"
      style={{ overflowX: 'clip' }}
    >
      {/* 1. Clean Horizontal Scrolling Showcase Reel */}
      <div
        className="auverta-marquee-wrap overflow-hidden pt-[clamp(44px,5.5vw,72px)] pb-6"
        aria-label="Recent studio showcase strip"
      >
        <div className="auverta-marquee-track items-stretch gap-5 pl-5">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-stretch gap-5" aria-hidden={dup === 1}>
              {REEL_CARDS.map((card) => (
                <a
                  key={`${dup}-${card.id}`}
                  href={card.href}
                  tabIndex={dup === 1 ? -1 : undefined}
                  onClick={(e) => handleSmoothAnchor(e, card.href)}
                  title={`${card.title} — ${card.tag}`}
                  className="group relative block w-[210px] shrink-0 overflow-hidden rounded-[6px] border border-white/10 bg-night transition-all duration-300 hover:-translate-y-1 hover:border-white/30 sm:w-[240px] md:w-[260px]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${BASE}${card.image}`}
                      alt={dup === 0 ? card.title : ''}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Crisp Monospace Directory Grid (Left stacked links / Right studio bio & mail) */}
      <div className="mx-auto max-w-[1440px] px-[clamp(20px,4vw,56px)] pt-10 pb-4">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr] lg:grid-cols-[1.25fr_0.75fr]">
          {/* Left: Stacked navigation + socials/legal in clean uppercase mono */}
          <div className="flex flex-col gap-6 font-mono text-[11px] uppercase leading-[1.65] tracking-[0.14em]">
            <nav aria-label="Footer navigation">
              <ul className="flex flex-col items-start">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleSmoothAnchor(e, item.href)}
                      className="inline-block text-paper/80 transition-colors hover:text-lime"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <ul className="flex flex-col items-start">
              {SITE.social.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-paper/80 transition-colors hover:text-lime"
                  >
                    <span>{social.label}</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                </li>
              ))}
              <li>
                <Link href="/privacy" className="text-paper/65 transition-colors hover:text-lime">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-paper/65 transition-colors hover:text-lime">
                  Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Right: Editorial mono copy, email & copyright */}
          <div className="flex flex-col gap-5 font-mono text-[11px] uppercase leading-[1.65] tracking-[0.14em] text-paper/80">
            <p className="max-w-[44ch]">
              We are a creative studio built for brand, web, AI content &amp; growth under one
              roof.
            </p>
            <p className="max-w-[44ch] text-paper/65">
              Big project? Crazy thought? Or just feel like chatting?
            </p>

            <div>
              <p className="text-paper/65">Let&apos;s talk!</p>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-1 inline-block text-paper underline decoration-white/25 underline-offset-4 transition-colors hover:text-lime hover:decoration-lime"
              >
                {SITE.email}
              </a>
            </div>

            <div className="text-paper/55">
              <p>Copyright {new Date().getFullYear()}</p>
              <p>{SITE.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Scroll-Stretching Full-Width Edge-to-Edge Condensed Wordmark */}
      <div
        ref={wordmarkBandRef}
        aria-hidden="true"
        className="relative px-[clamp(8px,1.2vw,20px)] pt-[clamp(16px,2.5vw,32px)] pb-3"
      >
        <div ref={wordmarkWrapRef} className="w-full overflow-visible select-none">
          <motion.span
            ref={wordmarkTextRef}
            style={{
              scaleY: reduceMotion ? 0.8 : scaleY,
              transformOrigin: '50% 100%',
            }}
            className="block w-full whitespace-nowrap text-center font-condensed font-normal uppercase leading-[0.82] tracking-[-0.015em] text-paper will-change-transform"
          >
            Auverta
          </motion.span>
        </div>
      </div>

      {/* 5. Bottom Signature Strip */}
      <div>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[clamp(20px,4vw,56px)] py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65">
          <p>We craft bold design &amp; clean code.</p>
          <div className="flex items-center gap-6">
            <span className="tabular-nums">{studioClock || '--:--:--'}</span>
            <button
              type="button"
              onClick={() => scrollToTarget(0, 1.5, 0)}
              className="inline-flex min-h-[28px] items-center gap-1.5 text-lime transition-opacity hover:opacity-80"
            >
              <span>Back to top</span>
              <span aria-hidden="true">&uarr;</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
