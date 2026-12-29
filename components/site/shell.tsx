'use client'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { usePathname } from 'next/navigation'
import { DistortionWave, type DistortionWaveHandle } from 'distortion-waves'
import { MetalFx } from 'metal-fx'
import { StretchyFooter } from '@/components/stretchy-footer'
import { Calligraph } from '@/components/calligraph'
import { HeaderScene } from '@/components/header-scene'
import { hyperspace } from '@/components/hyperspace'
import { site } from '@/content/site'
import { studies } from '@/content/studies'
import { openCard, closeCard, nextPage } from './open-card'
import { Rail, Study, useSections } from './study'
import { canTilt, stillMetal } from './metal'
import { useWordHover, useTilt } from './hover'
import { WordIcons } from './words'
import { WAVE, WAVE_SECONDS } from './wave'
import { Home, Photo } from './home'
import { out } from './footer'

const ease = (x: number) => x * x * (3 - 2 * x)
const fade = (d: string, a: number, b: number, c: string, m = 1) => `linear-gradient(${d},${Array.from({ length: 13 }, (_, n) => `rgb(${c} / ${(ease(n / 12) * m).toFixed(3)}) ${((a + ((b - a) * n) / 12) * 100).toFixed(1)}%`).join()})`
const Edge = ({ side, on }: { side: 'top' | 'bottom'; on: number }) => {
  const d = side == 'top' ? 'to top' : 'to bottom'
  return <div className={'edge ' + side} style={{ '--on': on } as CSSProperties}>
    {[[0.75, 0, 0.5], [2, 0.1, 0.7], [5, 0.22, 0.88], [12, 0.36, 1]].map(([px, a, b], n) => <i key={n} style={{ maskImage: fade(d, a, b, '0 0 0'), WebkitBackdropFilter: `blur(${px}px)${n == 3 ? ' saturate(1.9) brightness(1.08)' : ''}`, backdropFilter: `blur(${px}px)${n == 3 ? ' saturate(1.9) brightness(1.08)' : ''}` }} />)}
    <i style={{ background: fade(d, 0.05, 1, '255 255 255', 0.72) }} /></div>
}
const DOC = <svg className="i" viewBox="0 0 20 20" aria-hidden><path d="M11.5 3.5H6A1.5 1.5 0 0 0 4.500 5v10A1.500 1.500 0 0 0 6 16.500h8a1.500 1.500 0 0 0 1.500-1.500v-4.500M11.500 3.500l4 4h-4zM7.500 12.500h5" /></svg>
// The colors of the About card's wave
const COLUMNS = ['#FFC915', '#FFB07A', '#EB64A0', '#B428E6', '#9AA0FF', '#7EC4FF', '#7FD9EE']

// Which case study an address shows, or '' for Home and About
const studyAt = (path: string) => { const slug = path.replace(/^\/|\/$/g, ''); return slug in studies ? slug : '' }
const push = (slug: string) => { history.pushState(null, '', '/' + slug); titleFor(slug) }
const titleFor = (slug: string) => { document.title = slug ? `${studies[slug].name}, ${site.name}` : site.title }

/* The whole site: Home, with a case study that opens over it and the About card on top.
   Every address renders this, already showing the right part */
export function Shell() {
  const [first] = useState(usePathname())
  const [copied, setCopied] = useState(0)
  const [open, setOpen] = useState(!!studyAt(first)), [closing, setClosing] = useState(false), [page, setPage] = useState(studyAt(first) || Object.keys(studies)[0])
  const [s, setS] = useState({ top: 0, bottom: 1, y: 0 })
  const homeView = useRef<HTMLDivElement>(null), studyView = useRef<HTMLDivElement>(null), home = useRef<HTMLDivElement>(null), study = useRef<HTMLDivElement>(null)
  const dlg = useRef<HTMLDialogElement>(null), aboutWave = useRef<DistortionWaveHandle>(null)
  const cursor = useRef<HTMLDivElement>(null), tilt = useTilt(), [word, setWord] = useState(''), overWord = useWordHover(cursor, setWord)

  const read = useCallback(() => {
    const el = open ? study.current : home.current; if (!el) return
    setS({ y: el.scrollTop, top: Math.min(1, el.scrollTop / 60), bottom: Math.max(0, Math.min(1, (el.scrollHeight - el.clientHeight - el.scrollTop) / 60)) })
  }, [open])
  useEffect(read, [read, page])

  // Focus goes to the card itself. Left alone, Safari puts a blue ring on the close button
  // The wave is made ready while the card opens, so the first click on Copy email doesn't wait for it
  const about = () => { dlg.current?.showModal(); tilt.ref.current?.focus({ preventScroll: true }); setTimeout(() => dlg.current?.open && aboutWave.current?.prepare(), 400) }
  const go = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('[data-about]')) return about()
    const a = t.closest<HTMLAnchorElement>('a.case'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const id = studyAt(a.pathname)
    push(id); show(id, a.querySelector<HTMLElement>('.tile'))
  }
  const show = (id: string, tile: HTMLElement | null) => {
    flushSync(() => { setPage(id); setOpen(true) })
    if (tile) openCard(homeView.current!, studyView.current!, tile); else nextPage(studyView.current!)
    document.body.classList.remove('peek', 'icon'); setWord(''); document.querySelectorAll('.has').forEach(c => c.classList.remove('has'))
  }
  const back = () => {
    flushSync(() => { setOpen(false); setClosing(true) })
    closeCard(homeView.current!, studyView.current!, () => setClosing(false))
  }
  // Opened straight from a link: home waits underneath
  const [waiting] = useState<CSSProperties | undefined>(studyAt(first) ? { opacity: 0 } : undefined)
  // Browser Back and Forward follow the same motion
  const pop = useRef(() => {})
  pop.current = () => { const id = studyAt(location.pathname); titleFor(id); if (!id) { if (open) back() } else if (!open) show(id, home.current!.querySelector(`.case[href="/${id}"] .tile`)); else if (id != page) show(id, null) }
  useEffect(() => { const f = () => pop.current(); addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const hover = (e: React.PointerEvent, on: boolean) => {
    overWord(e, on)
    const c = (e.target as HTMLElement).closest('.case'); if (e.pointerType != 'mouse') return; if (!c || c.contains(e.relatedTarget as Node)) return
    document.body.classList.toggle('peek', on); c.classList.toggle('has', on)
  }
  const wave = (source: HTMLElement) => { tilt.rest(WAVE_SECONDS * 1000); aboutWave.current?.play({ source }) }
  const copy = (e: React.MouseEvent<HTMLButtonElement>) => {
    const fallback = () => { const a = document.createElement('textarea'); a.value = site.email; dlg.current!.append(a); a.select(); document.execCommand('copy'); a.remove() }
    navigator.clipboard?.writeText(site.email).catch(fallback) ?? fallback()
    wave(e.currentTarget)
    setCopied(n => n + 1)
  }
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(0), 2200); return () => clearTimeout(t) }, [copied])
  // Color columns: dissolve into the page, and lose their color as they settle
  useEffect(() => {
    const watch = [homeView, studyView].map(({ current: view }) => {
      const page = view!.querySelector<HTMLElement>('[data-stretchy-page]')!, el = view!.querySelector<HTMLElement>('.bleed')!
      const mo = new MutationObserver(() => { const h = +(/, -([\d.]+)px/.exec(page.style.transform)?.[1] ?? 0); el.style.setProperty('--h', h + 'px'); el.style.opacity = String(ease(Math.max(0, Math.min(1, (h - 24) / 120)))) })
      mo.observe(page, { attributes: true, attributeFilter: ['style'] }); return mo
    })
    return () => watch.forEach(mo => mo.disconnect())
  }, [])
  const sections = useSections(study, page, open)
  // /about is Home with the card already open
  useEffect(() => { if (location.pathname == '/about' && !dlg.current!.open) about() }, [])
  const closed = () => { if (location.pathname == '/about') { history.replaceState(null, '', '/'); titleFor('') } }
  // The metal follows the mouse, so it only moves where there is one
  const [tilts, setTilts] = useState<boolean>()
  useEffect(() => { stillMetal(); setTilts(canTilt()) }, [])
  // The metal is drawn in the browser, so the page arrives with the plain button
  const resume = <a className="cv pill" href={site.resume} {...out}>{DOC}Resume</a>
  const homeBar = !open && s.y > 230

  return <>
    <div className="stage">
      <div className="view" ref={homeView} style={waiting} inert={open}>
        <div className="scroller" ref={home} onScroll={read} onClick={go} onPointerOver={e => hover(e, true)} onPointerOut={e => hover(e, false)}>
          <div className="page" data-stretchy-page>
            <div className="sky fade"><HeaderScene make={hyperspace} scroller={home} /></div>
            <Home />
          </div>
        </div>
        <StretchyFooter className="bleed" maxStretch={220} blur={24} colors={COLUMNS} scrollRef={home} />
      </div>
      <div className={'view over' + (open || closing ? '' : ' gone')} ref={studyView} inert={!open}><div className="scroller" ref={study} onScroll={read} onClick={go}><div data-stretchy-page>{(open || closing) && <Study key={page} study={studies[page]} names={sections.names} active={sections.active} />}</div></div>
        <StretchyFooter className="bleed" maxStretch={220} blur={24} colors={COLUMNS} scrollRef={study} />
      </div>
      <div className="chrome">
        <Edge side="top" on={s.top} /><Edge side="bottom" on={s.bottom} />
        <Rail {...sections} />
        <div className="navbar">
          <div className={'bar col' + (homeBar ? '' : ' off')}><span className="chip"><button className="me" onClick={() => home.current?.scrollTo({ top: 0, behavior: 'smooth' })}><Photo />Abdul Ibrahim</button></span><span className="chip"><button onClick={() => about()}>About</button></span></div>
          <div className={'bar col' + (open ? '' : ' off')}><span className="chip"><button className="back" aria-label="Back to home" onClick={() => { push(''); back() }}><svg className="i" viewBox="0 0 20 20"><path d="M9 5l-5 5 5 5" /><path className="shaft" d="M16 10H9.5" /></svg></button></span><span className="chip"><button onClick={() => about()}>About</button></span></div>
        </div>
      </div>
    </div>

    <dialog ref={dlg} aria-label="About" onClose={closed} onClick={e => (e.target == dlg.current || e.target == tilt.ref.current) && dlg.current?.close()} onPointerMove={tilt.move} onPointerLeave={() => tilt.rest(0)}>
      <div className="tilt" ref={tilt.ref} tabIndex={-1}>
      {/* `live` off: one picture of the card for each wave. It took a new one every few frames, which made the button stutter */}
      <DistortionWave ref={aboutWave} className="shell" type="vertical" waveStyle={WAVE} live={false}>
        <div className="about"><div className="card">
          <button className="x" aria-label="Close" onClick={() => dlg.current?.close()}><svg className="i" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5l-3.5 3.5M8.500 11.500L5 15" /></svg></button>
          <div>
            <div className="who"><Photo /><div><b>Abdul Ibrahim</b>Product Designer</div></div>
            <h3>About</h3>
            <p>I'm a product designer in Toronto working with startups and early-stage teams. I lead design end to end, from product strategy and early flows to high-fidelity UI and design systems, with a focus on the interaction details that make a product feel intentional.</p>
            <p>A foundation in business shapes how I weigh decisions and tie design back to product outcomes. Outside of work, I love following Formula 1 and playing sports.</p>
          </div>
          <div className="exp"><h3>Experience</h3>
            {tilts === undefined ? resume : <MetalFx preset="chromatic" strength={1} theme="dark" paused={!tilts} disableGlow>{resume}</MetalFx>}
          </div>
          <div>
            <div className="job"><div><b>Goji Labs</b>2025 - Present</div>Product Designer</div>
            <div className="job"><div><b>MyStory</b>2024</div>Product Designer</div>
            <div className="job"><div><b>Freelance</b>2023 - 2024</div>Product Designer</div>
            <h3>You can find me</h3>
            <div className="find">
              <a href={site.linkedin} {...out}><svg className="i" viewBox="0 0 20 20" aria-hidden><path d="M12.5 3.5H5A1.5 1.5 0 0 0 3.5 5v10A1.5 1.5 0 0 0 5 16.5h10a1.5 1.5 0 0 0 1.5-1.5V7.5M7 9.5v4M7 6.7v.01M10 13.5v-4M10 11.5c0-1.2.8-2 1.8-2s1.7.7 1.7 1.9v2.1"/></svg>LinkedIn</a>
              <a href={site.github} {...out}><svg className="i" viewBox="0 0 20 20" aria-hidden><path transform="translate(0 .8)" d="M7.5 17v-1.8c-2.4.5-3-1.3-3.5-1.700M12.500 17v-2.600c0-.8-.1-1.200-.5-1.600 2-.2 4-1 4-4.300 0-1-.3-1.700-.9-2.400.1-.3.4-1.200-.1-2.400 0 0-.8-.2-2.500.9a8.600 8.600 0 0 0-5 0C5.800 2.500 5 2.700 5 2.700c-.5 1.200-.2 2.100-.1 2.400C4.300 5.800 4 6.500 4 7.500c0 3.300 2 4.100 4 4.300"/></svg>GitHub</a>
              <a href={site.x} {...out}><svg className="i" viewBox="0 0 20 20" aria-hidden><path d="M4 4h3.2L16 16h-3.2zM15.5 4l-4 4.5M8.5 11.5l-4 4.5"/></svg>X</a>
            </div>
          </div>
          <div className="acts">
            <button className="act" aria-label={copied ? 'Copied' : 'Copy email'} onClick={copy}>{copied > 0 && <i className="hue" key={copied} />}<Calligraph>{copied ? 'Copied' : 'Copy email'}</Calligraph></button>
          </div>
        </div></div>
      </DistortionWave>
      </div>
    </dialog>

    <WordIcons word={word} cursor={cursor} home={home} />
  </>
}
