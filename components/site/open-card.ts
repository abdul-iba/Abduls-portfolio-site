/* The work card itself travels to the top of the case study, and the page arrives underneath it.
   A half second spring for the card, content clears from a blur in order. */
type Box = { x: number; y: number; w: number; h: number }
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * 0.65, z = 0.86, w = 13, d = w * Math.sqrt(1 - z * z); return i == 40 ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t))).toFixed(4) }).join()})`
const FLY = { duration: 650, easing: SPRING, fill: 'both' } as const
const OUT = 'cubic-bezier(.2,.8,.2,1)'
const box = (e: Element): Box => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }
let live: Animation[] = [], run = 0
const add = (e: Element, k: Keyframe[], o: KeyframeAnimationOptions) => { const a = e.animate(k, o); live.push(a); return a }
const clear = () => { live.forEach(a => a.cancel()); live = [] }
const parts = (study: HTMLElement) => ({ slot: study.querySelector<HTMLElement>('.hero')!, lift: study.querySelector<HTMLElement>('.lift')!, img: study.querySelector<HTMLElement>('.lift img')!, rest: [...study.querySelectorAll<HTMLElement>('main > :not(.hero)')] })

const card = (slot: Box, c: Box, i: Box, framed: boolean): [Keyframe, Keyframe] => [
  { transform: `translate(${c.x - slot.x}px,${c.y - slot.y}px)`, width: c.w + 'px', height: c.h + 'px', outlineColor: framed ? '#00000017' : '#00000000', borderRadius: framed ? '12px' : '14px' },
  { left: i.x - c.x + 'px', top: i.y - c.y + 'px', width: i.w + 'px', height: i.h + 'px', borderRadius: framed ? '8px' : '0px', boxShadow: framed ? '0 12px 32px -8px #0000001f,0 2px 6px #0000000f' : '0 12px 32px -8px #00000000,0 2px 6px #00000000' }]
function arrive(rest: HTMLElement[], delay: number) {
  rest.filter(e => e.getBoundingClientRect().top < innerHeight).forEach((e, n) => add(e, [{ opacity: 0, filter: 'blur(20px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 560, delay: delay + Math.min(n, 5) * 80, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' }))
}
export function openCard(home: HTMLElement, study: HTMLElement, tile: HTMLElement) {
  const id = ++run, { slot, lift, img, rest } = parts(study), c = box(tile), i = box(tile.querySelector('img')!)
  clear(); study.querySelector('.scroller')!.scrollTop = 0; home.querySelectorAll<HTMLElement>('.tile').forEach(t => (t.style.visibility = t == tile ? 'hidden' : '')); home.style.opacity = '0'
  if (calm()) { add(study, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 }); return }
  const s = box(slot), a = card(s, c, i, true), b = card(s, s, s, false)
  add(home, [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: 260, easing: 'ease-out' })
  add(lift, [a[0], b[0]], FLY).finished.then(() => id == run && clear(), () => {}); add(img, [a[1], b[1]], FLY)
  arrive(rest, 220)
}
/* Closing is its own, quieter move: the study fades out and home clears from a blur right where it was left */
export function closeCard(home: HTMLElement, study: HTMLElement, done: () => void) {
  const id = ++run, dim = getComputedStyle(home).opacity
  // Closed while still opening: hold everything where it is and fade from there
  live.forEach(a => a.pause())
  home.style.opacity = ''; home.querySelectorAll<HTMLElement>('.tile').forEach(t => (t.style.visibility = ''))
  const end = () => { if (id != run) return; clear(); done() }
  if (calm()) return end()
  add(study, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
  add(home, [{ opacity: dim, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 380, delay: 100, easing: OUT, fill: 'backwards' }).finished.then(end, () => {})
}
export function nextPage(study: HTMLElement) { ++run; clear(); study.querySelector('.scroller')!.scrollTop = 0; if (calm()) return; const { slot, rest } = parts(study); arrive([slot, ...rest], 0) }
