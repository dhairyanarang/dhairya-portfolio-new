import type { ComponentType } from 'react'
import { DmatHero, DmatBody } from './Dmat'
import { EraHero, EraBody } from './Era'
import { NotchHero, NotchBody } from './Notch'
import { StudioHero, StudioBody } from './Studio'
import { SakhaHero, SakhaBody } from './Sakha'

export const SHOWCASE: Record<string, { Hero: ComponentType<{ text?: string }>; Body: ComponentType }> = {
  dmat: { Hero: DmatHero, Body: DmatBody },
  era: { Hero: EraHero, Body: EraBody },
  notch: { Hero: NotchHero, Body: NotchBody },
  studio: { Hero: StudioHero, Body: StudioBody },
  sakha: { Hero: SakhaHero, Body: SakhaBody },
}
