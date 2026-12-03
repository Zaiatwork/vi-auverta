'use client'

import { useEffect, useRef, useState } from 'react'
import { ensureGsap, Flip, gsap, prefersReducedMotion } from '@/src/lib/motion'
import { LogoMark } from '@/src/components/ui/Logo'

const SESSION_KEY = 'auverta-preloader-seen-v2'
const LETTERS = ['A', 'U', 'V', 'E', 'R', 'T', 'A']
const FAILSAFE_TIMEOUT_MS = 3800

type AuvertaWindow = Window & {
  __auvertaPreloaderLifted?: boolean
  __auvertaHeroRevealed?: boolean
}

export default function Preloader() {
  const [done, setDone] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const logoWrapRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const wordmarkRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ensureGsap()

    const win = window as AuvertaWindow
    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem(SESSION_KEY) === '1'
      } catch {
        return false
      }
    })()

    const emitLift = () => {
      if (win.__auvertaPreloaderLifted) return
      win.__auvertaPreloaderLifted = true
      window.dispatchEvent(new CustomEvent('auverta:preloader-lift'))
      window.dispatchEvent(new CustomEvent('auverta:nav-reveal'))
    }

    const emitHeroReveal = () => {
      if (win.__auvertaHeroRevealed) return
      win.__auvertaHeroRevealed = true
      window.dispatchEvent(new CustomEvent('auverta:hero-reveal'))
    }

    if (prefersReducedMotion() || alreadySeen) {
      emitLift()
      emitHeroReveal()
      if (rootRef.current) {
        rootRef.current.style.display = 'none'
      }
      queueMicrotask(() => setDone(true))
      return
    }

    // Lock scroll via wheel & touch listeners (never overflow: hidden, so scrollbar does not shift)
    const blockEvent = (e: Event) => {
      e.preventDefault()
    }
    const blockKeys = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'Space', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
        e.preventDefault()
      }
    }
    window.addEventListener('wheel', blockEvent, { passive: false })
    window.addEventListener('touchmove', blockEvent, { passive: false })
    window.addEventListener('keydown', blockKeys)

    let released = false
    const releaseScroll = () => {
      if (released) return
      released = true
      window.removeEventListener('wheel', blockEvent)
      window.removeEventListener('touchmove', blockEvent)
      window.removeEventListener('keydown', blockKeys)
    }

    const root = rootRef.current
    const overlay = overlayRef.current
    const logoWrap = logoWrapRef.current
    const mark = markRef.current
    const wordmark = wordmarkRef.current

    if (!root || !overlay || !logoWrap || !mark || !wordmark) {
      releaseScroll()
      emitLift()
      emitHeroReveal()
      queueMicrotask(() => setDone(true))
      return
    }

    let completed = false
    let failsafeTimer: number | null = null

    const finishPreloader = () => {
      if (completed) return
      completed = true
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer)
        failsafeTimer = null
      }
      emitLift()
      emitHeroReveal()
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // ignore storage errors
      }
      releaseScroll()
      setDone(true)
    }

    // Hard fail-safe: guarantee the curtain lifts and hero reveals even if GSAP/Flip stalls
    failsafeTimer = window.setTimeout(() => {
      if (completed) return
      emitLift()
      emitHeroReveal()
      gsap.killTweensOf([overlay, logoWrap, mark])
      gsap.to(logoWrap, { opacity: 0, duration: 0.25, ease: 'power2.out' })
      gsap.to(overlay, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power3.inOut',
        onComplete: finishPreloader,
      })
    }, FAILSAFE_TIMEOUT_MS)

    const ctx = gsap.context(() => {
      const letters = wordmark.querySelectorAll<HTMLElement>('[data-letter]')

      gsap.set(mark, { scale: 0.6, opacity: 0 })
      gsap.set(letters, { yPercent: 115 })

      const tl = gsap.timeline({
        onComplete: finishPreloader,
      })

      // 1) Auverta N icon scales in from 0.6 with soft lime glow (0.9s)
      tl.to(mark, {
        scale: 1,
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
      })

      // 2) Wordmark AUVERTA reveals to its right, letters rising through a mask (0.8s, 0.05s stagger)
      tl.to(
        letters,
        {
          yPercent: 0,
          duration: 0.8,
          stagger: 0.05,
          ease: 'power3.out',
        },
        '-=0.35',
      )

      // 3) Hold 0.6s
      tl.to({}, { duration: 0.6 })

      // 4) Flip whole logo to header logo spot (1s power3.inOut)
      tl.addLabel('flipStart')
      tl.add(() => {
        try {
          const target = document.querySelector<HTMLElement>('[data-header-logo-target]')
          const targetRect = target?.getBoundingClientRect()
          if (target && targetRect && targetRect.width > 0 && targetRect.height > 0) {
            const state = Flip.getState(logoWrap)
            gsap.set(logoWrap, {
              position: 'fixed',
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
              justifyContent: 'flex-start',
              margin: 0,
              zIndex: 110,
            })
            const labelEls = logoWrap.querySelectorAll<HTMLElement>('[data-letter]')
            gsap.to(labelEls, {
              fontSize: '17px',
              duration: 1.0,
              ease: 'power3.inOut',
            })
            gsap.to(mark, {
              scale: 0.52,
              duration: 1.0,
              ease: 'power3.inOut',
            })
            Flip.from(state, {
              duration: 1.0,
              ease: 'power3.inOut',
              simple: true,
            })
          }
        } catch {
          // If Flip fails on any viewport/edge case, gracefully fade logo while curtain lifts
        }
      }, 'flipStart')

      // Fade flying logo out right as header logo takes over
      tl.to(
        logoWrap,
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        },
        'flipStart+=0.9',
      )

      // Lift Night layer 0.35s before the 1.0s logo flight finishes
      tl.call(emitLift, undefined, 'flipStart+=0.65')
      tl.to(
        overlay,
        {
          yPercent: -100,
          duration: 0.9,
          ease: 'power3.inOut',
        },
        'flipStart+=0.65',
      )

      // Start hero word reveal 250ms after lift begins
      tl.call(emitHeroReveal, undefined, 'flipStart+=0.9')
    }, root)

    // Allow visitor to skip preloader immediately on click or Escape
    const skipNow = () => {
      if (completed) return
      ctx.revert()
      emitLift()
      emitHeroReveal()
      gsap.to(logoWrap, { opacity: 0, duration: 0.2, ease: 'power2.out' })
      gsap.to(overlay, {
        yPercent: -100,
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: finishPreloader,
      })
    }

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipNow()
    }
    overlay.addEventListener('click', skipNow)
    window.addEventListener('keydown', onEsc)

    return () => {
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer)
      }
      overlay.removeEventListener('click', skipNow)
      window.removeEventListener('keydown', onEsc)
      releaseScroll()
      ctx.revert()
    }
  }, [])

  if (done) return null

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
    >
      {/* Night wipe layer (separate from logoWrap so yPercent wipe does not trap fixed logoWrap) */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-night pointer-events-auto"
      />

      {/* Flying logo element */}
      <div
        ref={logoWrapRef}
        className="relative z-[110] flex items-center gap-3.5"
      >
        <div
          ref={markRef}
          className="flex items-center justify-center"
          style={{
            filter: 'drop-shadow(0 0 24px rgba(186, 255, 0, 0.42))',
          }}
        >
          <LogoMark className="h-10 w-12 sm:h-12 sm:w-14" color="#baff00" />
        </div>
        <div
          ref={wordmarkRef}
          className="flex items-center overflow-hidden font-display text-[32px] font-extrabold leading-none tracking-[-0.04em] text-white sm:text-[42px]"
        >
          {LETTERS.map((ch, idx) => (
            <span key={idx} className="inline-block overflow-hidden">
              <span data-letter className="inline-block will-change-transform">
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
