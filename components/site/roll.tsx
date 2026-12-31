'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'

/* On phones the About card keeps its name and buttons in place, and only the middle scrolls. The same size is in styles/site.css.
   Anywhere else this is an ordinary block */
const PHONE = '(max-width:600px) and (min-height:440px)'
// How a line leaves at the top and bottom: shrink in percent, blur and the distance it takes in px
const SHRINK = 4, BLUR = 2, EDGE = 48

const clamp = (x: number) => Math.max(0, Math.min(1, x)), smooth = (x: number) => x * x * (3 - 2 * x)
const useLayout = typeof window == 'undefined' ? useEffect : useLayoutEffect
function usePhone() {
  const [phone, setPhone] = useState(false)
  useLayout(() => { const m = matchMedia(PHONE), f = () => setPhone(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return phone
}

/* A paragraph split where it wraps, so each line can move by itself */
function Lines({ text, phone, onSplit }: { text: string; phone: boolean; onSplit: () => void }) {
  const ref = useRef<HTMLParagraphElement>(null), [lines, setLines] = useState<string[]>()
  useLayout(() => {
    if (!phone) return setLines(undefined)
    // A line can also break after a hyphen, so those end a piece too
    const p = ref.current!, words = text.match(/[^ -]*[ -]|[^ -]+/g)!
    const split = () => {
      if (!p.clientWidth) return
      const probe = p.cloneNode() as HTMLElement; probe.className = 'probe'; probe.style.width = p.clientWidth + 'px'
      const spans = words.map((w, n) => { const s = document.createElement('span'); s.textContent = w; probe.append(s); return s })
      p.parentElement!.append(probe); const found: string[] = []; let y = -1
      spans.forEach((s, n) => { if (s.offsetTop != y) { y = s.offsetTop; found.push(words[n]) } else found[found.length - 1] += words[n] })
      probe.remove(); setLines(found)
    }
    split(); const ro = new ResizeObserver(split); ro.observe(p); return () => ro.disconnect()
  }, [text, phone])
  useLayout(onSplit, [lines])
  return <p ref={ref}>{lines ? lines.map((l, n) => <span className="row line" key={n}>{l}</span>) : text}</p>
}

/* The scroller only measures the scroll. What you see is a still window whose content is moved by a transform,
   because the wave takes a picture of the card and a picture forgets how far something was scrolled */
export function Roll({ text, children }: { text: string[]; children: ReactNode }) {
  const phone = usePhone(), roll = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), port = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), thumb = useRef<HTMLElement>(null)
  const draw = useCallback(() => {
    const el = roll.current, box = inner.current; if (!el || !box || !el.clientHeight || !matchMedia(PHONE).matches) return
    const css = getComputedStyle(el), up = -parseFloat(css.marginTop), down = -parseFloat(css.marginBottom), h = el.clientHeight - up - down, full = box.offsetHeight
    track.current!.style.height = Math.max(full, h) + up + down + 'px'; port.current!.style.height = el.clientHeight + 'px'
    const max = Math.max(0, full - h), y = Math.max(0, Math.min(max, el.scrollTop)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    box.style.transform = `translateY(${up - y}px)`; box.style.setProperty('--roll', up - y + 'px')
    // The bar on the right shows there is more, and how far along you are. It's gone if everything fits
    const share = Math.min(1, h / full), bar = thumb.current!; bar.parentElement!.hidden = !max
    bar.style.height = share * 100 + '%'; bar.style.top = (max ? y / max : 0) * (1 - share) * 100 + '%'
    // At either end that edge switches off, so the first and last lines rest sharp
    const top = clamp(y / EDGE), bottom = clamp((max - y) / EDGE)
    box.querySelectorAll<HTMLElement>('.row').forEach(r => {
      const c = r.offsetTop + r.offsetHeight / 2 - y
      // A line that starts to cross an edge has dissolved before it gets to where the window ends, however little was scrolled
      const over = Math.max(smooth(clamp((12 - c) / (up - 2))), smooth(clamp((c - h + 21) / (down + 2))))
      const gone = Math.max((1 - smooth(clamp(c / EDGE))) * top, (1 - smooth(clamp((h - c) / EDGE))) * bottom, over)
      r.style.scale = calm || !gone ? '' : String(1 - (gone * SHRINK) / 100)
      // The letters are drawn soft instead of using a blur filter. iPhones draw stray lines at the edges of filtered rows
      const soft = !calm && gone * BLUR >= 0.05; r.classList.toggle('soft', soft); r.style.setProperty('--haze', soft ? (gone * BLUR * 2).toFixed(2) + 'px' : '')
      r.style.opacity = gone ? String(1 - gone) : ''
    })
  }, [])
  useEffect(() => {
    if (!phone) return
    const el = roll.current!, box = inner.current!, card = el.closest('.card')!
    const ro = new ResizeObserver(draw); ro.observe(el); ro.observe(box)
    // The wheel works over the pinned parts too
    const wheel = (e: Event) => { if (!el.contains(e.target as Node)) el.scrollTop += (e as WheelEvent).deltaY }
    card.addEventListener('wheel', wheel, { passive: true })
    return () => {
      ro.disconnect(); card.removeEventListener('wheel', wheel)
      for (const e of [track.current, port.current, box, ...box.querySelectorAll<HTMLElement>('.row')]) for (const p of ['height', 'transform', '--roll', 'scale', '--haze', 'opacity']) e?.style.removeProperty(p)
      box.querySelectorAll('.soft').forEach(r => r.classList.remove('soft'))
    }
  }, [phone])
  const focus = (e: FocusEvent) => { const r = (e.target as HTMLElement).closest<HTMLElement>('.row'); if (phone && r) roll.current!.scrollTo({ top: r.offsetTop + r.offsetHeight / 2 - roll.current!.clientHeight / 2 + 18 }) }
  return <div className="roll" ref={roll} onScroll={draw} {...(phone && { tabIndex: 0, role: 'region', 'aria-label': 'About and experience' })}>
    <div ref={track}><div className="port" ref={port}><div className="inner" ref={inner} onFocus={focus}>
      {text.map(t => <Lines key={t} text={t} phone={phone} onSplit={draw} />)}
      {children}
    </div><div className="scrollbar" aria-hidden><i ref={thumb} /></div></div></div>
  </div>
}
