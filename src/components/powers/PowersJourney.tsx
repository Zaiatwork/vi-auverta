'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ContactSheet, {
  type ContactSheetHandle,
  type ContactSheetItem,
} from '@/src/components/ContactSheet/ContactSheet'
import ScrollPortal from '@/src/components/ScrollPortal/ScrollPortal'
import type {
  ScrollPortalHandle,
  ScrollPortalScene,
} from '@/src/components/ScrollPortal/types'
import { ensureGsap, getLenis, gsap, prefersReducedMotion, ScrollTrigger } from '@/src/lib/motion'
import DebugOverlay, {
  type DebugOverlayHandle,
  type JourneyPhase,
  type TimelinePhaseKey,
  type TimelinePhaseMarker,
} from './DebugOverlay'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const JOURNEY = {
  intro: 0.25,
  stream: 0.75,
  crossover: 0.6,
  crossoverMobile: 0.5,
  portalScrollLength: 0.9,
  sheetBoostScale: 0.6,
  sheetBoostCrossover: 2.4,
  sheetEndScale: 1.5,
  scrub: 0.5,
} as const

interface SuperPowerSpec {
  id: string
  indexLabel: string
  title: string
  subtitle: string
  image: string
  accent: string
  href: string
  cta: string
}

const SUPER_POWERS: SuperPowerSpec[] = [
  {
    id: 'creative-design',
    indexLabel: '01 / 05',
    title: 'Creative Design',
    subtitle: 'Identity, systems, and visual direction built to stand apart.',
    image: `${BASE}/images/super-power/creative.webp`,
    accent: '#5a1cff',
    href: '/services/creative-design',
    cta: 'Explore',
  },
  {
    id: 'web-design-development',
    indexLabel: '02 / 05',
    title: 'Web Design & Development',
    subtitle: 'Flagship websites engineered for craft, clarity, and speed.',
    image: `${BASE}/images/super-power/web.webp`,
    accent: '#ff3fa4',
    href: '/services/web-design-development',
    cta: 'Explore',
  },
  {
    id: 'ai-content',
    indexLabel: '03 / 05',
    title: 'AI Content Creation',
    subtitle: 'Editorial campaign imagery and motion produced at studio taste.',
    image: `${BASE}/images/super-power/ai-content.webp`,
    accent: '#baff00',
    href: '/services/ai-content',
    cta: 'Explore',
  },
  {
    id: 'digital-marketing',
    indexLabel: '04 / 05',
    title: 'Digital Marketing',
    subtitle: 'Paid, social, and launch systems focused on measurable momentum.',
    image: `${BASE}/images/super-power/digital-marketing.webp`,
    accent: '#facce5',
    href: '/services/digital-marketing',
    cta: 'Explore',
  },
  {
    id: 'seo',
    indexLabel: '05 / 05',
    title: 'SEO',
    subtitle: 'Technical structure and organic authority that compound steadily.',
    image: `${BASE}/images/super-power/seo.webp`,
    accent: '#eeebf6',
    href: '/services/seo',
    cta: 'Explore',
  },
]

const CONTACT_ITEMS: ContactSheetItem[] = [
  {
    src: `${BASE}/images/branding.webp`,
    alt: 'Auverta Brand identity and direction print',
    title: 'Brand',
    subtitle: 'Strategy. Identity. Direction.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/super-power/web.webp`,
    alt: 'Auverta flagship web design and engineering print',
    title: 'Web',
    subtitle: 'UI-UX. Development. Motion.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/super-power/digital-marketing.webp`,
    alt: 'Auverta growth campaign performance print',
    title: 'Growth',
    subtitle: 'Content. Campaigns. Social.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/super-power/ai-content.webp`,
    alt: 'Auverta creative content production print',
    title: 'AI Studio',
    subtitle: 'Visual Systems. Speed. Taste.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/super-power/creative.webp`,
    alt: 'Auverta art direction print',
    title: 'Creative',
    subtitle: 'Identity. Typography. Craft.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/super-power/seo.webp`,
    alt: 'Auverta search and organic momentum print',
    title: 'Search',
    subtitle: 'Authority. Structure. Reach.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/flow/discovery.webp`,
    alt: 'Discovery research and positioning workshop print',
    title: 'Discovery',
    subtitle: 'Research. Clarity. Positioning.',
    href: '#flow',
  },
  {
    src: `${BASE}/images/flow/strategy.webp`,
    alt: 'Brand strategy architecture print',
    title: 'Strategy',
    subtitle: 'Direction. Systems. Voice.',
    href: '#flow',
  },
  {
    src: `${BASE}/images/flow/build.webp`,
    alt: 'Interactive web build and systems print',
    title: 'Build',
    subtitle: 'Code. Performance. Motion.',
    href: '#flow',
  },
  {
    src: `${BASE}/images/flow/launch.webp`,
    alt: 'Digital launch choreography print',
    title: 'Launch',
    subtitle: 'Campaign. Rollout. Impact.',
    href: '#flow',
  },
  {
    src: `${BASE}/images/flow/grow.webp`,
    alt: 'Post-launch content and audience scaling print',
    title: 'Grow',
    subtitle: 'Retention. SEO. Momentum.',
    href: '#flow',
  },
  {
    src: `${BASE}/images/web-development.webp`,
    alt: 'Frontend craft and motion engineering print',
    title: 'Frontend',
    subtitle: 'Craft. Animation. Speed.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/digital-marketing.webp`,
    alt: 'Social storytelling and launch campaign print',
    title: 'Campaigns',
    subtitle: 'Paid. Social. Growth.',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/ai-content.webp`,
    alt: 'Synthesized brand photography pipeline print',
    title: 'Content Lab',
    subtitle: 'Art Direction. AI. Film.',
    href: '#super-powers',
  },
]

function easePower2InOut(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export default function PowersJourney() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sheetWrapRef = useRef<HTMLDivElement>(null)
  const centerTextRef = useRef<HTMLDivElement>(null)
  const dotsRef = useRef<HTMLElement>(null)

  const portalRef = useRef<ScrollPortalHandle>(null)
  const sheetRef = useRef<ContactSheetHandle>(null)
  const debugRef = useRef<DebugOverlayHandle>(null)
  const markerRailRef = useRef<HTMLDivElement>(null)
  const playheadRef = useRef<HTMLSpanElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const stRef = useRef<ScrollTrigger | null>(null)

  const [isCompact, setIsCompact] = useState(false)
  const [isCoarse, setIsCoarse] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [viewportHeight, setViewportHeight] = useState(900)

  const [onScreen, setOnScreen] = useState(false)
  const [pastPortalCutoff, setPastPortalCutoff] = useState(false)
  const [inCrossover, setInCrossover] = useState(false)
  const [dotsInteractive, setDotsInteractive] = useState(false)
  const [activeSceneIdx, setActiveSceneIdx] = useState(0)

  const pastCutoffRef = useRef(false)
  const inCrossoverRef = useRef(false)
  const dotsIntRef = useRef(false)
  const activeSceneIdxRef = useRef(0)
  const loggingEnabledRef = useRef(process.env.NODE_ENV !== 'production')
  const lastLoggedPhaseRef = useRef<JourneyPhase | null>(null)

  const reducedCardsRef = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const mqCompact = window.matchMedia('(max-width: 767px)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    const sync = () => {
      setIsCompact(mqCompact.matches)
      setIsCoarse(mqCoarse.matches)
      setReduceMotion(mqReduced.matches || prefersReducedMotion())
      setViewportHeight(window.innerHeight)
    }
    queueMicrotask(sync)

    mqCompact.addEventListener('change', sync)
    mqCoarse.addEventListener('change', sync)
    mqReduced.addEventListener('change', sync)
    window.addEventListener('resize', sync)
    return () => {
      mqCompact.removeEventListener('change', sync)
      mqCoarse.removeEventListener('change', sync)
      mqReduced.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  // Pause Contact Sheet when section is offscreen
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const io = new IntersectionObserver(
      (entries) => {
        setOnScreen(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.01 },
    )
    io.observe(section)
    return () => io.disconnect()
  }, [])

  const scenes: ScrollPortalScene[] = useMemo(
    () =>
      SUPER_POWERS.map((sp) => {
        const darkTextOnAccent = sp.accent !== '#5a1cff'
        return {
          id: sp.id,
          label: sp.title,
          accent: sp.accent,
          radius: 8,
          background: `url("${sp.image}") center / cover no-repeat, #130d2a`,
          content: (
            <div className="relative flex h-full w-full flex-col justify-between p-6 md:p-10">
              {/* Bottom Night gradient for strong legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(19, 13, 42, 0.94) 6%, rgba(19, 13, 42, 0.56) 48%, rgba(19, 13, 42, 0.14) 88%)',
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/85 tabular-nums">
                  {sp.indexLabel}
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
                <div className="max-w-[560px]">
                  <h3 className="font-display text-[clamp(28px,4.2vw,60px)] font-extrabold leading-[0.94] tracking-[-0.04em] text-white">
                    {sp.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/80 md:text-base">
                    {sp.subtitle}
                  </p>
                </div>

                <Link
                  href={sp.href}
                  style={{
                    backgroundColor: sp.accent,
                    outlineColor: sp.accent,
                  }}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    darkTextOnAccent ? 'text-night' : 'text-white'
                  }`}
                >
                  <span>{sp.cta}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          ),
        }
      }),
    [],
  )

  // Jump master timeline cleanly via Lenis to bring portal scene i directly to front
  const jumpToPortalScene = useCallback(
    (index: number) => {
      const n = scenes.length
      if (n === 0) return
      const clamped = Math.max(0, Math.min(n - 1, index))
      const st = stRef.current
      if (!st) return

      const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
      const portalStart = JOURNEY.intro + JOURNEY.stream + crossover
      const totalScreens = portalStart + (n - 1) * JOURNEY.portalScrollLength
      const targetScreen = portalStart + clamped * JOURNEY.portalScrollLength
      const targetY = st.start + (st.end - st.start) * (targetScreen / totalScreens)

      const lenis = getLenis()
      if (lenis) {
        lenis.scrollTo(targetY, {
          duration: 1.1,
          easing: easePower2InOut,
        })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
    },
    [isCompact, scenes.length],
  )

  const phaseMarkers: TimelinePhaseMarker[] = useMemo(() => {
    const crossStart = JOURNEY.intro + JOURNEY.stream
    const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
    const portalStart = crossStart + crossover
    const portalDur = Math.max(1, scenes.length - 1) * JOURNEY.portalScrollLength
    const total = portalStart + portalDur
    return [
      { id: 'intro', label: 'Intro', startScreen: 0, ratio: 0 },
      { id: 'stream', label: 'Stream', startScreen: JOURNEY.intro, ratio: JOURNEY.intro / total },
      { id: 'crossover', label: 'Crossover', startScreen: crossStart, ratio: crossStart / total },
      { id: 'portal', label: 'Portal', startScreen: portalStart, ratio: portalStart / total },
    ]
  }, [isCompact, scenes.length])

  const jumpToPhase = useCallback((phaseKey: TimelinePhaseKey) => {
    const st = stRef.current
    const tl = tlRef.current
    if (!st || !tl) return
    const labelTime = tl.labels[phaseKey]
    if (typeof labelTime !== 'number') return
    const dur = tl.duration() || 1
    const rawY = st.start + (st.end - st.start) * (labelTime / dur)
    const targetY = labelTime > 0 ? Math.min(st.end, Math.ceil(rawY) + 1) : st.start
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(targetY, {
        duration: 1.0,
        easing: easePower2InOut,
      })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  // Single master ScrollTrigger + Timeline orchestrating intro -> stream -> crossover -> portal
  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const sheetWrap = sheetWrapRef.current
    const centerText = centerTextRef.current
    const dotsEl = dotsRef.current
    if (!section || !stage || !sheetWrap || !centerText || !dotsEl || reduceMotion) {
      return
    }

    ensureGsap()

    const n = scenes.length
    const crossStart = JOURNEY.intro + JOURNEY.stream
    const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
    const portalStart = crossStart + crossover
    const portalCutoff = portalStart - 0.05
    const portalDur = Math.max(1, n - 1) * JOURNEY.portalScrollLength
    const totalScreens = portalStart + portalDur

    const enterState = { e: 0 }
    const portalState = { p: 0 }
    let prevTime = 0
    let prevPerfMs = performance.now()
    let stageMarkers: TimelinePhaseMarker[] = []

    const syncThresholdState = (t: number) => {
      const nextCross = t >= crossStart
      if (nextCross !== inCrossoverRef.current) {
        inCrossoverRef.current = nextCross
        setInCrossover(nextCross)
        sheetWrap.style.pointerEvents = nextCross ? 'none' : 'auto'
      }

      const nextPastCutoff = t >= portalCutoff
      if (nextPastCutoff !== pastCutoffRef.current) {
        pastCutoffRef.current = nextPastCutoff
        setPastPortalCutoff(nextPastCutoff)
        sheetWrap.style.visibility = nextPastCutoff ? 'hidden' : 'visible'
      }

      const nextDots = t >= portalStart - 0.15
      if (nextDots !== dotsIntRef.current) {
        dotsIntRef.current = nextDots
        setDotsInteractive(nextDots)
      }
    }

    const resolvePhase = (t: number): JourneyPhase =>
      t < JOURNEY.intro
        ? 'Intro'
        : t < crossStart
          ? 'Stream'
          : t < portalStart
            ? 'Crossover'
            : 'Portal'

    const syncDebug = (
      t: number,
      progress: number,
      enterVal: number,
      portalVal: number,
      frameDeltaMs: number,
      forceLog = false,
    ) => {
      const phase = resolvePhase(t)
      const phaseKey = phase.toLowerCase()
      const idx = activeSceneIdxRef.current
      const scene = SUPER_POWERS[idx] ?? SUPER_POWERS[0]

      if (playheadRef.current) {
        playheadRef.current.style.left = `${(Math.max(0, Math.min(1, progress)) * 100).toFixed(2)}%`
      }
      if (markerRailRef.current) {
        const ticks = markerRailRef.current.querySelectorAll<HTMLElement>('[data-timeline-marker]')
        ticks.forEach((tick) => {
          const isCurrent = tick.dataset.timelineMarker === phaseKey
          tick.dataset.active = isCurrent ? 'true' : 'false'
        })
      }

      if (
        loggingEnabledRef.current &&
        (forceLog || phase !== lastLoggedPhaseRef.current)
      ) {
        lastLoggedPhaseRef.current = phase
        console.debug(
          `[PowersJourney] phase="${phaseKey}" t=${t.toFixed(2)}/${totalScreens.toFixed(2)}vh progress=${progress.toFixed(3)} dt=${frameDeltaMs.toFixed(1)}ms enter=${enterVal.toFixed(2)} portal=${portalVal.toFixed(2)} scene=${idx + 1}/${n}`,
        )
      }

      debugRef.current?.update({
        scrollProgress: progress,
        timelineScreens: t,
        totalScreens,
        viewportHeight: window.innerHeight,
        activeSceneIndex: idx,
        sceneCount: n,
        activeSceneTitle: scene.title,
        enterProgress: enterVal,
        portalProgress: portalVal,
        frameDeltaMs,
        phase,
        markers: stageMarkers,
      })
    }

    const ctx = gsap.context(() => {
      gsap.set(sheetWrap, { opacity: 0, scale: 0.96 })
      gsap.set(centerText, { opacity: 0 })
      gsap.set(dotsEl, { opacity: 0 })

      const tl = gsap.timeline({
        onUpdate: () => {
          const nowMs = performance.now()
          const rawDt = nowMs - prevPerfMs
          prevPerfMs = nowMs
          const frameDeltaMs = rawDt > 0 && rawDt < 250 ? rawDt : 16.7

          const t = tl.time()
          const dtScreens = t - prevTime
          prevTime = t

          // Boost Contact Sheet photos by scroll delta through stream & crossover
          if (dtScreens !== 0 && t < portalStart + 0.02) {
            let mult = JOURNEY.sheetBoostScale
            if (t > crossStart) {
              const crossP = easePower2InOut((t - crossStart) / crossover)
              mult =
                JOURNEY.sheetBoostScale +
                (JOURNEY.sheetBoostCrossover - JOURNEY.sheetBoostScale) * crossP
            }
            sheetRef.current?.boost(dtScreens * mult)
          }

          syncThresholdState(t)

          const enterVal = t >= portalStart ? 1 : enterState.e
          const portalVal = t <= portalStart ? 0 : portalState.p
          // Update Portal enter & progress cleanly without ordering dependency
          portalRef.current?.setEnter(enterVal)
          portalRef.current?.setProgress(portalVal)

          const normProgress = stRef.current
            ? stRef.current.progress
            : totalScreens > 0
              ? t / totalScreens
              : 0
          syncDebug(t, normProgress, enterVal, portalVal, frameDeltaMs)
        },
      })

      // Discrete GSAP labels + phase boundary markers along the master timeline
      tl.addLabel('intro', 0)
      tl.addLabel('stream', JOURNEY.intro)
      tl.addLabel('crossover', crossStart)
      tl.addLabel('portal', portalStart)

      stageMarkers = (
        [
          { id: 'intro', label: 'Intro', startScreen: tl.labels.intro ?? 0 },
          { id: 'stream', label: 'Stream', startScreen: tl.labels.stream ?? JOURNEY.intro },
          { id: 'crossover', label: 'Crossover', startScreen: tl.labels.crossover ?? crossStart },
          { id: 'portal', label: 'Portal', startScreen: tl.labels.portal ?? portalStart },
        ] as const
      ).map((m) => ({
        id: m.id,
        label: m.label,
        startScreen: m.startScreen,
        ratio: totalScreens > 0 ? m.startScreen / totalScreens : 0,
      }))

      // Position stage discrete marker elements from GSAP timeline labels
      if (markerRailRef.current) {
        stageMarkers.forEach((m) => {
          const tickEl = markerRailRef.current?.querySelector<HTMLElement>(
            `[data-timeline-marker="${m.id}"]`,
          )
          if (tickEl) {
            gsap.set(tickEl, { left: `${(m.ratio * 100).toFixed(2)}%` })
          }
        })
      }

      // Discrete phase-entry call markers so ScrollTrigger scrubbing hits explicit phase checkpoints
      stageMarkers.forEach((m) => {
        tl.call(
          () => {
            if (!loggingEnabledRef.current) return
            const tNow = tl.time()
            const prog = stRef.current ? stRef.current.progress : tNow / (totalScreens || 1)
            syncDebug(
              tNow,
              prog,
              tNow >= portalStart ? 1 : enterState.e,
              tNow <= portalStart ? 0 : portalState.p,
              16.7,
              true,
            )
          },
          [],
          m.startScreen,
        )
      })

      // 1. Intro [0 .. 0.25]: Contact Sheet fades in + center text arrives
      tl.to(
        sheetWrap,
        {
          opacity: 1,
          scale: 1,
          duration: JOURNEY.intro,
          ease: 'power2.out',
        },
        0,
      )
      tl.to(
        centerText,
        {
          opacity: 1,
          duration: JOURNEY.intro * 0.85,
          ease: 'power2.out',
        },
        0.03,
      )

      // 2. Crossover [1.0 .. 1.6 desktop / 1.5 mobile]
      const fadeOutDur = crossover * 0.333
      const sheetExitStart = crossStart + fadeOutDur
      const sheetExitDur = crossover - fadeOutDur

      // (a) Center text fades out over first third
      tl.to(
        centerText,
        {
          opacity: 0,
          duration: fadeOutDur,
          ease: 'power2.inOut',
        },
        crossStart,
      )

      // (b) Sheet wrapper expands past screen edges & dissolves over remaining two thirds
      tl.to(
        sheetWrap,
        {
          scale: JOURNEY.sheetEndScale,
          opacity: 0,
          duration: sheetExitDur,
          ease: 'power2.in',
          immediateRender: false,
        },
        sheetExitStart,
      )

      // (c) Portal enters across crossover (z = -7*perspective -> 0)
      tl.to(
        enterState,
        {
          e: 1,
          duration: crossover,
          ease: 'power2.inOut',
        },
        crossStart,
      )

      // (d) Pager dots fade in over final third of crossover
      tl.to(
        dotsEl,
        {
          opacity: 1,
          duration: crossover * 0.333,
          ease: 'power2.inOut',
        },
        crossStart + crossover * 0.667,
      )

      // 3. Portal [1.6 .. T]: linear progress through 5 nested frames
      tl.to(
        portalState,
        {
          p: 1,
          duration: portalDur,
          ease: 'none',
        },
        portalStart,
      )

      const st = ScrollTrigger.create({
        trigger: section,
        pin: stage,
        start: 'top top',
        end: () => `+=${totalScreens * window.innerHeight}`,
        scrub: JOURNEY.scrub,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
      })

      tlRef.current = tl
      stRef.current = st
      portalRef.current?.setEnter(0)
      portalRef.current?.setProgress(0)
      syncDebug(0, st.progress, 0, 0, 16.7)
    }, section)

    const onResize = () => {
      ScrollTrigger.refresh()
      const currentSt = stRef.current
      const p = currentSt ? currentSt.progress : 0
      const t = p * totalScreens
      syncDebug(
        t,
        p,
        t >= portalStart ? 1 : enterState.e,
        t <= portalStart ? 0 : portalState.p,
        16.7,
      )
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      tlRef.current = null
      stRef.current = null
      ctx.revert()
    }
  }, [isCompact, reduceMotion, scenes.length])

  // Reduced motion: simple opacity fade on vertical stack
  useEffect(() => {
    if (!reduceMotion) return
    const cards = reducedCardsRef.current.filter((el): el is HTMLElement => Boolean(el))
    if (!cards.length) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            ;(entry.target as HTMLElement).style.opacity = '1'
          }
        })
      },
      { threshold: 0.15 },
    )
    cards.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [reduceMotion])

  const sheetPaused = !onScreen || pastPortalCutoff || reduceMotion

  if (reduceMotion) {
    return (
      <section
        id="super-powers"
        ref={sectionRef}
        data-surface="dark"
        className="relative bg-night text-white"
        style={{ overflowX: 'clip' }}
      >
        <div className="mx-auto flex max-w-[680px] flex-col items-center px-6 pt-20 pb-10 text-center">
          <p className="auverta-eyebrow text-lime">02 / OUR SUPER POWERS</p>
          <h2 className="auverta-headline mt-4 text-[clamp(36px,5vw,72px)] text-white">
            <span>Different skills.</span>{' '}
            <span className="text-lime">One big picture.</span>
          </h2>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-white/70">
            Everything your next chapter needs. Nothing it doesn&apos;t.
          </p>
        </div>

        <div className="h-screen min-h-[520px] w-full border-y border-white/10">
          <ContactSheet
            items={CONTACT_ITEMS}
            count={isCompact ? 10 : 40}
            speed={0.22}
            rush={0.85}
            spiral={0}
            blankArea={0.1}
            size={0.17}
            sizeVariance={0.35}
            aspect={0.8}
            radius={6}
            border={0}
            borderColor="#FFFFFF"
            rim={0.37}
            roll={0}
            develop={0.5}
            edgeFade={0.53}
            shadow={0.5}
            hoverSlow={0.6}
            catchOnHover={false}
            captions={true}
            dpr={isCompact ? 1.5 : 2}
            wheel={false}
            draggable={false}
            backgroundColor="#130d2a"
            paused={true}
            ariaLabel="Auverta work and ideas on a static contact sheet."
          />
        </div>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-16 md:px-12">
          {scenes.map((scene, i) => (
            <article
              key={scene.id ?? i}
              ref={(el) => {
                reducedCardsRef.current[i] = el
              }}
              aria-label={scene.label}
              style={{
                background: scene.background,
                borderRadius: '8px',
                opacity: i === 0 ? 1 : 0.35,
              }}
              className="relative min-h-[68vh] w-full overflow-hidden transition-opacity duration-500"
            >
              {scene.content}
            </article>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      id="super-powers"
      ref={sectionRef}
      data-surface="dark"
      className="relative bg-night text-white"
      style={{ overflowX: 'clip' }}
    >
      <div
        ref={stageRef}
        data-tour-target="powers-portal"
        className="relative h-screen min-h-[560px] w-full overflow-hidden"
      >
        {/* Layer 1 (bottom): Controlled 3D Scroll Portal */}
        <ScrollPortal
          ref={portalRef}
          controlled
          scenes={scenes}
          frameDepth={1.4}
          perspective={1050}
          frameRadius={8}
          frameBorder={0}
          hold={0.1}
          dim={0.5}
          dimColor="#130d2a"
          accent="rgba(255,255,255,0.18)"
          onSceneChange={(idx) => {
            activeSceneIdxRef.current = idx
            setActiveSceneIdx(idx)
          }}
          onRequestSceneScroll={jumpToPortalScene}
        />

        {/* Layer 2: Expanding & dissolving Contact Sheet wrapper */}
        <div
          ref={sheetWrapRef}
          data-tour-target="powers-intro-stream"
          style={{
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-0 z-10 h-full w-full"
        >
          <ContactSheet
            ref={sheetRef}
            items={CONTACT_ITEMS}
            count={isCompact ? 10 : 40}
            speed={0.22}
            rush={0.85}
            spiral={0}
            blankArea={0.1}
            size={0.17}
            sizeVariance={0.35}
            aspect={0.8}
            radius={6}
            border={0}
            borderColor="#FFFFFF"
            rim={0.37}
            roll={0}
            develop={0.5}
            shadow={0.5}
            edgeFade={0.53}
            hoverSlow={0.6}
            catchOnHover={false}
            captions={true}
            dpr={isCompact ? 1.5 : 2}
            wheel={false}
            draggable={!isCoarse && !inCrossover}
            backgroundColor="transparent"
            paused={sheetPaused}
            ariaLabel="Auverta work and ideas streaming out of the centre. Click a photo to open it."
          />
        </div>

        {/* Layer 3: Center title visible during intro & stream, fades out before portal takes focus */}
        <div
          ref={centerTextRef}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6"
        >
          <div
            data-tour-target="powers-intro-title"
            className="flex max-w-[660px] flex-col items-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(19,13,42,0.4)_0%,rgba(19,13,42,0.18)_60%,transparent_80%)] px-6 py-8 text-center"
          >
            <p className="auverta-eyebrow text-lime">02 / OUR SUPER POWERS</p>
            <h2 className="auverta-headline mt-4 text-center text-[clamp(36px,5vw,72px)] text-white">
              <span className="block">Different skills.</span>
              <span className="block">One big picture.</span>
            </h2>
            <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-white/70">
              Everything your next chapter needs. Nothing it doesn&apos;t.
            </p>
          </div>
        </div>

        {/* Layer 4 (top): Portal pager dots synchronized with crossover completion */}
        <nav
          ref={dotsRef}
          aria-label="Super Powers portal frames"
          style={{
            opacity: 0,
            pointerEvents: dotsInteractive ? 'auto' : 'none',
          }}
          className={`absolute z-30 flex items-center gap-1.5 ${
            isCompact
              ? 'bottom-5 left-1/2 -translate-x-1/2 flex-row'
              : 'right-5 top-1/2 -translate-y-1/2 flex-col'
          }`}
        >
          {SUPER_POWERS.map((sp, i) => {
            const active = i === activeSceneIdx
            return (
              <button
                key={sp.id}
                type="button"
                tabIndex={dotsInteractive ? 0 : -1}
                onClick={() => jumpToPortalScene(i)}
                aria-label={`Go to ${sp.title}`}
                aria-current={active ? 'true' : undefined}
                style={{ outlineColor: sp.accent }}
                className="group flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  style={{
                    backgroundColor: active ? sp.accent : 'rgba(255, 255, 255, 0.3)',
                    transform: active ? 'scale(1.35)' : 'scale(1)',
                  }}
                  className="block h-2.5 w-2.5 rounded-full transition-transform duration-200 md:group-hover:scale-125"
                />
              </button>
            )
          })}
        </nav>

        {/* Layer 5: Discrete GSAP timeline phase markers rail & live Debug Overlay */}
        <div
          ref={markerRailRef}
          aria-hidden="true"
          data-testid="powers-timeline-markers"
          className="pointer-events-none absolute inset-x-4 bottom-0 z-30 h-5 select-none md:inset-x-6"
        >
          <div className="absolute inset-x-0 bottom-1.5 h-px bg-white/15" />
          <span
            ref={playheadRef}
            style={{ left: '0%' }}
            className="absolute bottom-0.5 h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_8px_rgba(186,255,0,0.8)]"
          />
          {phaseMarkers.map((marker) => {
            const barColor =
              marker.id === 'intro'
                ? 'bg-white/70'
                : marker.id === 'stream'
                  ? 'bg-violet'
                  : marker.id === 'crossover'
                    ? 'bg-pink'
                    : 'bg-lime'
            const shortTag = marker.id[0].toUpperCase()
            return (
              <div
                key={marker.id}
                data-timeline-marker={marker.id}
                data-active={marker.id === 'intro' ? 'true' : 'false'}
                style={{ left: `${(marker.ratio * 100).toFixed(2)}%` }}
                className={`group absolute bottom-0 flex flex-col data-[active=true]:opacity-100 data-[active=false]:opacity-65 ${
                  marker.ratio === 0 ? 'items-start translate-x-0' : 'items-center -translate-x-1/2'
                }`}
              >
                <span className="mb-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white/75 group-data-[active=true]:text-lime">
                  <span className="sm:hidden">{shortTag}</span>
                  <span className="hidden sm:inline">{marker.id}</span>
                </span>
                <span className={`block h-2.5 w-0.5 rounded-full ${barColor}`} />
              </div>
            )
          })}
        </div>

        <DebugOverlay
          ref={debugRef}
          initialViewportHeight={viewportHeight}
          initialTotalScreens={
            JOURNEY.intro +
            JOURNEY.stream +
            (isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover) +
            Math.max(1, scenes.length - 1) * JOURNEY.portalScrollLength
          }
          initialSceneTitle={SUPER_POWERS[activeSceneIdx]?.title ?? SUPER_POWERS[0].title}
          initialMarkers={phaseMarkers}
          sceneCount={scenes.length}
          activeSceneIndex={activeSceneIdx}
          onJumpToPhase={jumpToPhase}
          onToggleLogging={(enabled) => {
            loggingEnabledRef.current = enabled
          }}
        />
      </div>
    </section>
  )
}
