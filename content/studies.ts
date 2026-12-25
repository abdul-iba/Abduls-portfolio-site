import type { ComponentType } from 'react'
import type { StaticImageData } from 'next/image'
import Cleantech from './cleantech-group/study.mdx'
import cleantechHero from './cleantech-group/hero.jpg'

/* One entry for each case study. The key is its address, and the order here is the order on Home */
export type StudyInfo = { name: string; line: string; claim: string; hero: StaticImageData; heroAlt: string; facts: [string, string][]; Body: ComponentType }
export const studies: Record<string, StudyInfo> = {
  'cleantech-group': {
    name: 'Cleantech Group',
    line: 'Making a complex research business easy to read.',
    claim: "Redesigning a Research Firm's Site for Different Audiences",
    hero: cleantechHero,
    heroAlt: 'Cleantech Group home page',
    facts: [['Role', 'Product Designer'], ['Team', 'PM, Web Developer'], ['Timeline', '3 months, 2025'], ['Scope', 'Website redesign']],
    Body: Cleantech,
  },
}
