'use client'
import { useEffect, useRef, type PointerEvent as P, type RefObject } from 'react'
import { tiltMetal } from './metal'
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

/* Words in the intro: each one swaps the cursor for its icon, which leans the way the mouse is moving */
const LEAN = 8, MAX = 18
export function useWordHover(cursor: RefObject<HTMLElement | null>, show: (word: string) => void) {
  const s = useRef({ x: 0, y: 0, last: 0, side: 0, tilt: 0, raf: 0, on: false }).current
  const place = () => { if (cursor.current) cursor.current.style.translate = `${s.x}px ${s.y}px` }
  const follow = () => {
    const dx = s.x - s.last; s.last = s.x
    const to = Math.max(-MAX, Math.min(MAX, s.side * LEAN + dx * 0.8)); s.tilt += (to - s.tilt) * 0.2
    if (cursor.current) cursor.current.style.rotate = `${calm() ? 0 : s.tilt.toFixed(2)}deg`
    s.raf = s.on ? requestAnimationFrame(follow) : 0
  }
  // Always listening, so the icon already knows which way the mouse came in.
  // It stands in for the cursor, so it sits exactly on the pointer. `translate`, not `transform`: the pop-in `scale` would shrink a transform's distance and slide it in from the corner
  useEffect(() => {
    const move = (e: PointerEvent) => { if (Math.abs(e.clientX - s.x) > 0.5) s.side = Math.sign(e.clientX - s.x); s.x = e.clientX; s.y = e.clientY; if (s.on) place() }
    addEventListener('pointermove', move, { passive: true }); return () => removeEventListener('pointermove', move)
  }, [])
  return (e: P, on: boolean) => {
    const word = (e.target as HTMLElement).closest<HTMLElement>('.lk')?.dataset.icon; if (!word || e.pointerType != 'mouse') return
    show(on ? word : ''); s.on = on; document.body.classList.toggle('icon', on)
    if (!on) return
    if (Math.abs(e.clientX - s.x) > 0.5) s.side = Math.sign(e.clientX - s.x)
    s.x = s.last = e.clientX; s.y = e.clientY; s.tilt = s.side * LEAN; place()
    if (cursor.current) cursor.current.style.rotate = `${calm() ? 0 : s.tilt}deg`
    if (!s.raf) s.raf = requestAnimationFrame(follow)
  }
}

// How much of the full lean the mouse can reach
const REACH = 0.5
/* About card leans a little toward the cursor, and lies flat while the wave runs */
export function useTilt() {
  const ref = useRef<HTMLDivElement>(null), until = useRef(0)
  const set = (x: number, y: number, o: number) => { tiltMetal(x, y); [ref.current, ref.current?.querySelector<HTMLElement>('.card')].forEach(e => { e?.style.setProperty('--x', x.toFixed(3)); e?.style.setProperty('--y', y.toFixed(3)); e?.style.setProperty('--o', String(o)) }) }
  return {
    ref,
    move: (e: P) => { if (e.pointerType != 'mouse' || performance.now() < until.current) return; const b = ref.current!.getBoundingClientRect(); set(REACH * Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1)), REACH * Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1)), 1) },
    rest: (ms: number) => { until.current = performance.now() + ms; set(0, 0, 0) },
  }
}
