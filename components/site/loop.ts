/* A looping figure. Everything it shows is a function of the time, so any moment can be drawn on its own.
   Time -1 is the still, and that is all people who ask for less motion see */
import { useLayoutEffect, useRef, type RefObject } from 'react'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
function bezier(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let a = 0, b = 1, m = 0
    for (let i = 0; i < 22; i++) { m = (a + b) / 2; if (3 * (1 - m) ** 2 * m * x1 + 3 * (1 - m) * m * m * x2 + m ** 3 < x) a = m; else b = m }
    return 3 * (1 - m) ** 2 * m * y1 + 3 * (1 - m) * m * m * y2 + m ** 3
  }
}
export const travel = bezier(0.45, 0, 0.1, 1), arrive = bezier(0.25, 0.8, 0.25, 1), glide = bezier(0.45, 0, 0.35, 1), run = bezier(0.35, 0, 0.4, 1)
/* How far along a move is: it starts at `start` and takes `length` seconds */
export const part = (t: number, start: number, length: number, ease = arrive) => ease(clamp((t - start) / length))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const tint = (a: number[], b: number[], k: number) => `rgba(${a.map((v, i) => mix(v, b[i], k).toFixed(3)).join()})`
export { clamp }

export type Point = [number, number]
/* Where a cursor is after a list of moves, each one to a place, from a time, over some seconds */
export const walk = (t: number, from: Point, moves: [Point, number, number][]) => moves.reduce<Point>(([x, y], [to, s, d]) => { const k = part(t, s, d, travel); return [mix(x, to[0], k), mix(y, to[1], k)] }, from)
export const press = (t: number, at: number) => Math.sin(Math.PI * clamp((t - at + 0.12) / 0.24))
export const place = (el: Element, [x, y]: Point, opacity: number, down = 0) => { const s = (el as SVGElement).style; s.opacity = String(opacity); s.transform = `translate(${(x - 2).toFixed(2)}px,${(y - 2).toFixed(2)}px) scale(${1 - 0.12 * down})` }
/* A point inside an element, measured from the figure it sits in */
export const pointIn = (root: HTMLElement, el: HTMLElement, fx: number, fy: number): Point => {
  let x = el.offsetWidth * fx, y = el.offsetHeight * fy
  for (let n: HTMLElement | null = el; n && n != root; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop }
  return [x, y]
}

export type Clock = { t: number; at: number }
type Setup = (root: HTMLElement, get: <T extends Element = HTMLElement>(name: string) => T) => { draw: (t: number) => void; measure?: () => void; ready?: () => boolean }
/* `shared` lets two copies of a figure show the same moment, so one can take over from the other */
export function useLoop(ref: RefObject<HTMLElement | null>, seconds: number, setup: Setup, key: unknown = 0, shared?: Clock) {
  const own = useRef<Clock>({ t: 0, at: 0 }), clock = shared ?? own.current
  useLayoutEffect(() => {
    const root = ref.current!, less = matchMedia('(prefers-reduced-motion:reduce)')
    const { draw, measure, ready } = setup(root, name => root.querySelector(`[data-part="${name}"]`)!)
    let frame = 0, seen = false
    const now = () => draw(less.matches || (ready && !ready()) ? -1 : clock.t)
    const fit = () => { measure?.(); now() }
    const tick = (at: number) => {
      frame = requestAnimationFrame(tick)
      if (root.closest('[inert]') || (ready && !ready())) return
      if (at > clock.at) { clock.t = (clock.t + Math.min(0.05, (at - clock.at) / 1000)) % seconds; clock.at = at }
      draw(clock.t)
    }
    const go = () => { cancelAnimationFrame(frame); frame = 0; if (seen && !less.matches) frame = requestAnimationFrame(tick); else now() }
    const view = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; go() }, { threshold: 0.4 }), size = new ResizeObserver(fit)
    fit(); view.observe(root); size.observe(root); less.addEventListener('change', go); let on = true; document.fonts.ready.then(() => on && fit())
    return () => { on = false; cancelAnimationFrame(frame); view.disconnect(); size.disconnect(); less.removeEventListener('change', go) }
  }, [key])
}
