'use client'
import { createContext, memo, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import Image from 'next/image'
import { useMotionValue, type MotionValue } from 'motion/react'
import { Blur } from '@animate-ui/react/primitives/effects/blur'
import { Calligraph } from '@/components/calligraph'
import type { StudyInfo } from '@/content/studies'
import { Footer } from './footer'
import { SIZES } from './sizes'

/* One line, a little below the middle of the screen. When a section reaches it,
   its text comes into focus, a color passes once through its heading and the tracker's title changes. */
const LINE = 0.55, HEIGHT = 260

type Sections = { active: number; tops: number[]; names: string[]; y: MotionValue<number>; jump: (i: number) => void }
export function useSections(scroller: RefObject<HTMLElement | null>, page: string, open: boolean): Sections {
  const [active, setActive] = useState(-1), [tops, setTops] = useState<number[]>([]), [names, setNames] = useState<string[]>([]), y = useMotionValue(0)
  useEffect(() => {
    const el = scroller.current!, secs = [...el.querySelectorAll<HTMLElement>('section[data-t]')]
    if (!open || secs.length < 2) { setActive(-1); setNames([]); return }
    let at: number[] = [], end = 1
    const notch = (i: number) => (i < at.length ? ((at[i] - at[0]) / (end - at[0])) * HEIGHT : HEIGHT)
    const move = () => {
      const line = el.scrollTop + el.clientHeight * LINE; let a = -1; at.forEach((t, i) => { if (line >= t) a = i })
      setActive(a); if (a < 0) return y.set(0)
      const next = at[a + 1] ?? end, part = Math.min(1, (line - at[a]) / (next - at[a]))
      y.set(notch(a) + (notch(a + 1) - notch(a)) * part)
    }
    const measure = () => { at = secs.map(s => s.offsetTop); const l = secs[secs.length - 1]; end = Math.min(l.offsetTop + l.offsetHeight, el.scrollHeight - el.clientHeight * (1 - LINE)); setTops(at.map((_, i) => notch(i))); move() }
    setNames(secs.map(s => s.dataset.t!)); measure()
    el.addEventListener('scroll', move, { passive: true }); const ro = new ResizeObserver(measure); ro.observe(el.firstElementChild!); ro.observe(el)
    return () => { el.removeEventListener('scroll', move); ro.disconnect() }
  }, [page, open])
  const jump = (i: number) => { const el = scroller.current!; el.scrollTo({ top: el.querySelectorAll<HTMLElement>('section[data-t]')[i].offsetTop - 20, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
  return { active, tops, names, y, jump }
}

// Calligraph re-measures its letters on every render. Rendering it on each scroll made them chase the moving marker,
// so it only renders when the title changes
const Title = memo(({ text }: { text: string }) => <Calligraph>{text}</Calligraph>)

/* The tracker: notches spaced like the sections, a marker that follows the scroll, and a title Calligraph rewrites */
export function Rail({ active, tops, names, y, jump }: Sections) {
  // Moved right away, not on Motion's next frame, so the marker is never between two places while Calligraph measures
  const here = useRef<HTMLDivElement>(null), shown = names.length > 1
  useLayoutEffect(() => { const put = (v: number) => { if (here.current) here.current.style.transform = `translateY(${v}px)` }; put(y.get()); return y.on('change', put) }, [shown])
  if (!shown) return null
  return <nav className="rail" aria-label="Sections">
    {names.map((n, i) => <button key={n} style={{ top: tops[i] }} aria-current={i == active || undefined} onClick={() => jump(i)}>{n}</button>)}
    <i className="end" />
    <div className="here" ref={here} aria-hidden style={{ opacity: active < 0 ? 0 : 1 }}><i /><span><Title text={names[Math.max(0, active)]} /></span></div>
  </nav>
}

const Now = createContext<{ names: string[]; active: number }>({ names: [], active: -1 })

/* A case study section. Its text comes into focus when it reaches the line, and stays sharp once read.
   `first` is for the opening section, which arrives with the page */
export function Section({ name, first, children }: { name: string; first?: boolean; children: ReactNode }) {
  const { names, active } = useContext(Now), i = names.indexOf(name), on = i >= 0 && i == active
  const [reached, setReached] = useState(false); if (i >= 0 && active >= i && !reached) setReached(true)
  return <section data-t={name}>
    {/* Black, with one slow blue and violet gradient passing through as the section is reached. The text itself never moves */}
    <h2><span className={on ? 'sheen' : undefined}>{name}</span></h2>
    {first ? <div>{children}</div> : <Blur initialBlur={6} initial="hidden" animate={reached ? 'visible' : 'hidden'}>{children}</Blur>}
  </section>
}

/* The site in a browser window, over a blurred photo. The work card and the case study's hero are both this,
   at the same size, so opening a card only has to move it */
export const Shot = ({ study, alt }: { study: StudyInfo; alt: string }) => <>
  <Image className="backdrop" src={study.backdrop} alt="" sizes={SIZES} quality={85} loading="eager" />
  <div className="window"><div className="browser" aria-hidden><span /><i>{study.address}</i></div><study.Screen alt={alt} /></div>
</>

export const Study = memo(function Study({ study, names, active }: { study: StudyInfo; names: string[]; active: number }) {
  return <main className="col study">
    <div className="hero"><div className="lift"><Shot study={study} alt={study.heroAlt} /></div></div>
    <header><p>{study.name}</p><h1>{study.claim}</h1></header>
    <div className="facts">{study.facts.map(([k, v]) => <div key={k}><b>{k}</b>{v}</div>)}</div>
    <Now value={{ names, active }}><study.Body /></Now>
    <Footer />
  </main>
})
