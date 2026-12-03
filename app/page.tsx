'use client'

import { useEffect } from 'react'
import { initLenisSync, scheduleScrollTriggerRefresh } from '@/src/lib/motion'
import Preloader from '@/src/components/sections/Preloader'
import Header from '@/src/components/sections/Header'
import HeroSection from '@/src/components/sections/HeroSection'
import SuperPowersSection from '@/src/components/sections/SuperPowersSection'
import FlowTunnelSection from '@/src/components/sections/FlowTunnelSection'
import FaqSection from '@/src/components/sections/FaqSection'
import CtaSection from '@/src/components/sections/CtaSection'
import FooterSection from '@/src/components/sections/FooterSection'
import CallAuvaTour from '@/src/components/ui/CallAuvaTour'

export default function HomePage() {
  useEffect(() => {
    const destroyLenis = initLenisSync()
    const cancelRefresh = scheduleScrollTriggerRefresh()
    return () => {
      cancelRefresh()
      destroyLenis()
    }
  }, [])

  return (
    <>
      <Preloader />
      <Header />
      <main id="main">
        <HeroSection />
        <SuperPowersSection />
        <FlowTunnelSection />
        <FaqSection />
        <CtaSection />
      </main>
      <FooterSection />
      <CallAuvaTour />
    </>
  )
}
