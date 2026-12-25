/* Shared by the header scenes: sizing, pointer, scroll speed, and sleeping when unseen */
export type Frame = { g: CanvasRenderingContext2D; w: number; h: number; t: number; dt: number; calm: boolean; warp: number; dir: number; mx: number; my: number; vx: number; over: boolean }
export type Scene = { build(w: number, h: number): void; draw(f: Frame): void; click?(x: number, y: number): void }
export function mountScene(c: HTMLCanvasElement, scroller: HTMLElement | null, s: Scene) {
  const box = c.parentElement!, g = c.getContext('2d')!, mq = matchMedia('(prefers-reduced-motion:reduce)')
  const f: Frame = { g, w: 0, h: 0, t: 0, dt: 0, calm: mq.matches, warp: 0, dir: -1, mx: -999, my: -999, vx: 0, over: false }
  let raf = 0, last = 0, seen = true, target = 0, sy = scroller?.scrollTop ?? 0, st = 0, d = 1, px = 0
  const build = () => { f.w = box.clientWidth; f.h = box.clientHeight; d = Math.min(devicePixelRatio || 1, 2); c.width = f.w * d; c.height = f.h * d; if (f.w && f.h) s.build(f.w, f.h) }
  const tick = (now: number) => {
    raf = 0; f.dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; f.t += f.dt
    if (now - st > 60) target = 0
    f.warp += (target - f.warp) * (1 - Math.exp(-f.dt * (target > f.warp ? 9 : 2.4))); f.vx *= Math.exp(-f.dt * 3)
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, f.w, f.h)
    if (f.w && f.h) s.draw(f)
    if (seen && !document.hidden && !f.calm) raf = requestAnimationFrame(tick)
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  // Same speed law as Radiant Lines: boost = scroll px per second / 80, up to 8
  const scroll = () => { const now = performance.now(), y = scroller!.scrollTop, v = ((y - sy) / Math.max(8, now - st)) * 1000; sy = y; st = now; if (f.calm) return; if (Math.abs(v) > 2) f.dir = v > 0 ? -1 : 1; target = Math.min(8, Math.abs(v) / 80) }
  const move = (e: PointerEvent) => { clearTimeout(hold); const r = c.getBoundingClientRect(); f.mx = e.clientX - r.left; f.my = e.clientY - r.top; if (f.over) f.vx = Math.max(-1400, Math.min(1400, f.vx * 0.7 + (f.mx - px) * 12)); px = f.mx; f.over = true; wake() }
  let hold = 0
  const off = () => { f.over = false; f.mx = f.my = -999; wake() }
  // No hover on touch, so a tap counts as one for a moment
  const leave = (e: PointerEvent) => { clearTimeout(hold); e.pointerType == 'touch' ? (hold = window.setTimeout(off, 2200)) : off() }
  const click = () => { s.click?.(f.mx, f.my); wake() }
  const reduce = () => { f.calm = mq.matches; wake() }
  build(); wake(); document.fonts.ready.then(() => { build(); wake() })
  const ro = new ResizeObserver(() => { if (box.clientWidth != f.w || box.clientHeight != f.h) { build(); wake() } }); ro.observe(box)
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }); io.observe(c)
  const on: [EventTarget, string, any][] = [[box, 'pointermove', move], [box, 'pointerdown', move], [box, 'pointerleave', leave], [box, 'click', click], [document, 'visibilitychange', wake], [mq, 'change', reduce]]
  if (scroller) on.push([scroller, 'scroll', scroll])
  on.forEach(([t, n, h]) => t.addEventListener(n, h, { passive: true }))
  return () => { cancelAnimationFrame(raf); clearTimeout(hold); ro.disconnect(); io.disconnect(); on.forEach(([t, n, h]) => t.removeEventListener(n, h)) }
}
export const rnd = (a: number, b: number) => a + Math.random() * (b - a)
export const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
