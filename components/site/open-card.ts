/* The work card itself travels to the top of the case study. It is already the size of the hero, so it only moves.
   Once it has landed there is a short pause, then the content clears from a blur in order. */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * 0.65, z = 0.86, w = 13, d = w * Math.sqrt(1 - z * z); return i == 40 ? 1 : +(1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t))).toFixed(4) }).join()})`
const FLY = { duration: 650, easing: SPRING, fill: 'both' } as const
const OUT = 'cubic-bezier(.2,.8,.2,1)'
// When the content starts to clear: the card has settled by about 450ms, and the rest is the pause
const PAUSE = 620
let live: Animation[] = [], run = 0
const add = (e: Element, k: Keyframe[], o: KeyframeAnimationOptions) => { const a = e.animate(k, o); live.push(a); return a }
const clear = () => { live.forEach(a => a.cancel()); live = [] }
const parts = (study: HTMLElement) => ({ slot: study.querySelector<HTMLElement>('.hero')!, lift: study.querySelector<HTMLElement>('.lift')!, win: study.querySelector<HTMLElement>('.lift .window')!, rest: [...study.querySelectorAll<HTMLElement>('main > :not(.hero)')] })

function arrive(rest: HTMLElement[], delay: number, done?: () => void) {
  const runs = rest.filter(e => e.getBoundingClientRect().top < innerHeight).map((e, n) => add(e, [{ opacity: 0, filter: 'blur(20px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 560, delay: delay + Math.min(n, 5) * 80, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' }).finished)
  if (done) Promise.all(runs).then(done, () => {})
}
export function openCard(home: HTMLElement, study: HTMLElement, tile: HTMLElement) {
  const id = ++run, { slot, lift, win, rest } = parts(study), c = tile.getBoundingClientRect(), grown = getComputedStyle(tile.querySelector('.window')!).scale
  clear(); study.querySelector('.scroller')!.scrollTop = 0; home.querySelectorAll<HTMLElement>('.tile').forEach(t => (t.style.visibility = t == tile ? 'hidden' : '')); home.style.opacity = '0'
  if (calm()) { add(study, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 }); return }
  const s = slot.getBoundingClientRect()
  add(home, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' })
  add(lift, [{ transform: `translate(${c.x - s.x}px,${c.y - s.y}px)` }, { transform: 'none' }], FLY)
  add(win, [{ scale: grown }, { scale: 'none' }], FLY)
  arrive(rest, PAUSE, () => id == run && clear())
}
/* Closing is its own, quieter move: the study fades out and home clears from a blur right where it was left */
export function closeCard(home: HTMLElement, study: HTMLElement, done: () => void) {
  const id = ++run, dim = getComputedStyle(home).opacity
  // Closed while still opening: hold everything where it is and fade from there
  live.forEach(a => a.pause())
  home.style.opacity = ''; home.querySelectorAll<HTMLElement>('.tile').forEach(t => (t.style.visibility = ''))
  // The study is hidden before its fade is let go, or it would show again for a frame
  const end = () => { if (id != run) return; done(); clear() }
  if (calm()) return end()
  // One after the other: the card sits in a different place on each page, so together they show as two
  add(study, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' })
  add(home, [{ opacity: dim, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 380, delay: 150, easing: OUT, fill: 'backwards' }).finished.then(end, () => {})
}
export function nextPage(study: HTMLElement) { ++run; clear(); study.querySelector('.scroller')!.scrollTop = 0; if (calm()) return; const { slot, rest } = parts(study); arrive([slot, ...rest], 0) }
