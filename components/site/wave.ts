import type { WaveStyle } from 'distortion-waves'

/* The Copy email wave. No bend or blur, only a soft color that rises from the button and is gone a third of the way up.
   `reach` and `fadeLength` are ours, added to the library in scripts/patch-libraries.mjs */
type Numbers = Partial<Omit<WaveStyle, 'type' | 'palette'> & { reach: number; fadeLength: number }>
export const WAVE: Numbers = {
  anticipation: 0.02, travel: 2.5, linger: -0.1, rimFade: 2.7, hairlineLinger: 0.05, hairlineFade: 2.7,
  reach: 0.35, fadeLength: 0.59,
  amplitude: 0, lensWidth: 20, swell: 3, blur: 0, aberration: 0.08, pull: 0, inhale: 2,
  strength: 0.4, rimStrength: 0.4, rimWidth: 6, hairlineOpacity: 0.6, gatherGlow: 0.12, gatherDots: 0.3, particleCount: 0, particleLife: 0.8,
}
// The card lies flat until the last of the color has faded. The run itself goes on for 2.7s, unseen
export const WAVE_SECONDS = 1.5
