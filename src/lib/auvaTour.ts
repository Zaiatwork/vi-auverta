export type AuvaMood = 'happy' | 'excited' | 'surprised' | 'thinking' | 'sleepy'

export type TourSectionId = 'hero' | 'powers' | 'flow' | 'faq' | 'cta'

export interface AuvaTourStep {
  section: TourSectionId
  step: number
  target: string
  selector: string
  line: string
  mood: AuvaMood
  focusEvent?: string
}

export const AUVA_TOUR_SCRIPT: AuvaTourStep[] = [
  {
    section: 'hero',
    step: 1,
    target: 'headline',
    selector: '[data-tour-target="hero-headline"]',
    line: "Hi, I'm Auva. This is Auverta — brand, web and growth under one roof.",
    mood: 'happy',
  },
  {
    section: 'hero',
    step: 2,
    target: 'showcase',
    selector: '[data-tour-target="hero-showcase"]',
    line: 'Press Call Auva anywhere and I will walk you through that section.',
    mood: 'excited',
  },
  {
    section: 'powers',
    step: 1,
    target: 'title',
    selector: '[data-tour-target="powers-title"]',
    line: 'Six connected disciplines, one cohesive picture.',
    mood: 'excited',
  },
  {
    section: 'powers',
    step: 2,
    target: 'card Brand',
    selector: '[data-tour-target="powers-brand"]',
    line: 'Brand makes you unmistakable.',
    mood: 'excited',
    focusEvent: 'sp-brand',
  },
  {
    section: 'powers',
    step: 3,
    target: 'card Web',
    selector: '[data-tour-target="powers-web"]',
    line: 'Web turns curiosity into connection.',
    mood: 'happy',
    focusEvent: 'sp-web',
  },
  {
    section: 'powers',
    step: 4,
    target: 'card Growth',
    selector: '[data-tour-target="powers-growth"]',
    line: 'Growth brings the right attention.',
    mood: 'excited',
    focusEvent: 'sp-growth',
  },
  {
    section: 'flow',
    step: 1,
    target: 'title',
    selector: '[data-tour-target="flow-stage"]',
    line: 'Our Flow spins from Discovery and Strategy into Build, Launch and Grow.',
    mood: 'excited',
  },
  {
    section: 'flow',
    step: 2,
    target: 'progress',
    selector: '[data-tour-target="flow-rail"]',
    line: 'Scroll through the 3D cylinder to inspect each stage up close.',
    mood: 'happy',
  },
  {
    section: 'faq',
    step: 1,
    target: 'title',
    selector: '[data-tour-target="faq-title"]',
    line: 'Good questions live here.',
    mood: 'thinking',
  },
  {
    section: 'faq',
    step: 2,
    target: 'first row',
    selector: '[data-tour-target="faq-first-row"]',
    line: 'Open any row. Still unsure? Say hello right below.',
    mood: 'happy',
  },
  {
    section: 'cta',
    step: 1,
    target: 'chips',
    selector: '[data-tour-target="cta-chips"]',
    line: "Pick what you're dreaming about.",
    mood: 'excited',
  },
  {
    section: 'cta',
    step: 2,
    target: 'button',
    selector: '[data-tour-target="cta-button"]',
    line: "Then press Let's Connect. Your email app takes it from there.",
    mood: 'happy',
  },
]

export const TOUR_SECTION_SELECTORS: Record<TourSectionId, string> = {
  hero: '#hero',
  powers: '#super-powers',
  flow: '#flow',
  faq: '#faq',
  cta: '#cta',
}

export function getStepsForSection(section: TourSectionId): AuvaTourStep[] {
  return AUVA_TOUR_SCRIPT.filter((s) => s.section === section)
}
