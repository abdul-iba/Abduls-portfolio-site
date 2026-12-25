import { PRESETS, pauseShared, resumeShared, setSharedPresetMode } from 'metal-fx'

/* The metal ring on Resume holds still by itself. When the About card tilts, the light on it moves
   the way it would on real metal: sideways tilt turns it, up and down slides it. */
const STILL = { ...PRESETS.chromatic.modes.dark, speed: 0 }
const TURN = 40, SLIDE = 0.12, EASE = 110
const now = { x: 0, y: 0 }, to = { x: 0, y: 0 }
let raf = 0, last = 0, rest = 0

const paint = () => setSharedPresetMode({ ...STILL, angle: STILL.angle + now.x * TURN, offsetX: STILL.offsetX + now.x * SLIDE, offsetY: STILL.offsetY + now.y * SLIDE })
const step = (t: number) => {
  const k = 1 - Math.exp(-Math.min(50, t - last) / EASE); last = t
  now.x += (to.x - now.x) * k; now.y += (to.y - now.y) * k
  const done = Math.abs(to.x - now.x) + Math.abs(to.y - now.y) < 0.002
  if (done) Object.assign(now, to)
  paint(); raf = done ? 0 : requestAnimationFrame(step)
  if (done) rest = window.setTimeout(pauseShared, 150) // nothing to draw until the next tilt
}
export const canTilt = () => matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches
export const stillMetal = () => setSharedPresetMode(STILL)
export function tiltMetal(x: number, y: number) {
  if (!canTilt()) return
  to.x = x; to.y = y
  if (!raf) { clearTimeout(rest); resumeShared(); last = performance.now(); raf = requestAnimationFrame(step) }
}
