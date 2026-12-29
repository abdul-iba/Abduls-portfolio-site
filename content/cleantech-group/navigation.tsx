'use client'
import { useRef } from 'react'
import Image from 'next/image'
import { arrive, clamp, mix, part, place, pointIn, press, run, tint, travel, useLoop, walk, type Point } from '@/components/site/loop'
import { Cursor } from './cursor'
import logo from './logo.png'
import s from './navigation.module.css'

const ORGS = ['Corporate', 'Investors', 'Financial Services', 'Government', 'Foundations']
const LABEL = 'Two navigation ideas. With a toggle, innovators sit behind a switch. With one menu, every group is listed at once.'
// When each thing happens, in seconds
const T = { in: 0.5, flip: 1.5, back: 5.7, open: 1.5, cross: 2.2, down: 2.85, land: 4.8, off: 6.2, shut: 6.55, leave: 7.5 }
const INK = [0, 0, 0, 1], GRAY = [0, 0, 0, 0.6]
const Logo = () => <Image src={logo} alt="" sizes="134px" quality={85} />
const Rows = ({ part, names, className }: { part: string; names: string[]; className?: string }) => <div data-part={part} className={className}>{names.map(n => <div key={n} className={s.row}>{n}</div>)}</div>

/* A toggle and a single menu side by side. Each has its own cursor: one flips the toggle, the other opens the menu and reads down it */
export function Navigation() {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, 8.6, (root, get) => {
    const thumb = get('thumb'), org = get('org'), inn = get('inn'), who = get('who'), drop = get('drop'), chevron = get<SVGElement>('chevron'), one = get('cursor-one'), two = get('cursor-two')
    const [A, B, C] = ['first', 'second', 'menu'].map(n => [...get(n).children] as HTMLElement[])
    const at = (el: HTMLElement, x: number, y: number) => pointIn(root, el, x, y)
    let P: { org: Point; inn: Point; rest: Point; toInn: Point; toOrg: Point; who: Point; away: Point; rows: Point[] }
    return {
      measure: () => {
        const [x, y] = at(get('card'), 0, 0)
        P = { org: [org.offsetLeft, org.offsetWidth], inn: [inn.offsetLeft, inn.offsetWidth], rest: at(A[4], 0.72, 1.7), toInn: at(inn, 0.86, 0.76), toOrg: at(org, 0.9, 0.76), who: at(who, 0.8, 0.82), away: [x + 56, y + 216], rows: C.map(r => at(r, 0.74, 0.5)) }
      },
      draw: t => {
        const flip = part(t, T.flip, 0.32, travel) - part(t, T.back, 0.32, travel)
        thumb.style.left = mix(P.org[0], P.inn[0], flip) + 'px'; thumb.style.width = mix(P.org[1], P.inn[1], flip) + 'px'
        org.style.color = tint(INK, GRAY, flip); inn.style.color = tint(GRAY, INK, flip)
        const show = (rows: HTMLElement[], on: number, off: number, first: boolean) => rows.forEach((r, i) => {
          const fade = first ? 1 - part(t, off + i * 0.03, 0.16) + part(t, on + 0.05 + i * 0.04, 0.4) : part(t, on + 0.12 + i * 0.05, 0.4) - part(t, off + i * 0.03, 0.16)
          const rise = first ? (t < on ? 0 : 1 - part(t, on + 0.05 + i * 0.04, 0.4)) : 1 - part(t, on + 0.12 + i * 0.05, 0.4)
          r.style.opacity = String(clamp(fade)); r.style.transform = `translateY(${(rise * 8).toFixed(2)}px)`
        })
        show(A, T.back, T.flip, true); show(B, T.flip, T.back, false)
        // The menu is open in the still. Otherwise it opens while the cursor is over Who We Help
        const open = t < 0 ? 1 : part(t, T.open, 0.26) - part(t, T.shut, 0.18)
        drop.style.opacity = String(open); drop.style.transform = `translateY(${(-6 * (1 - open)).toFixed(2)}px) scale(${(0.96 + 0.04 * open).toFixed(4)})`
        who.style.background = `rgba(0,0,0,${(0.055 * (t < 0 ? 1 : part(t, T.open - 0.1, 0.15) - part(t, T.shut, 0.18))).toFixed(4)})`
        chevron.style.transform = `rotate(${(180 * open).toFixed(1)}deg)`
        const shown = part(t, T.in - 0.2, 0.3) - part(t, T.leave, 0.3), first = P.rows[0], last = P.rows[5]
        place(one, walk(t, P.rest, [[P.toInn, T.in + 0.1, 0.8], [P.toOrg, T.back - 0.65, 0.55]]), shown, Math.max(press(t, T.flip), press(t, T.back)))
        let [x, y] = walk(t, P.away, [[P.who, 0.7, 0.75], [first, T.cross, 0.6]])
        if (t > T.down) y = mix(first[1], last[1], run(clamp((t - T.down) / (T.land - T.down))))
        if (t > T.off) { const k = part(t, T.off, 0.7, travel); x = mix(x, P.away[0], k); y = mix(y, P.away[1], k) }
        place(two, [x, y], shown, press(t, T.land + 0.25))
        // Rows light up as the cursor passes over them
        const step = last[1] - P.rows[4][1], on = t > T.cross && t < T.leave + 0.3 ? part(t, T.down - 0.2, 0.15) * (1 - part(t, T.off + 0.1, 0.15)) : 0
        C.forEach((r, i) => {
          const lit = on * clamp(1.25 - (Math.abs(y - P.rows[i][1]) / step) * 1.5)
          r.style.opacity = String(t < 0 ? 1 : part(t, T.open + 0.04 + i * 0.035, 0.25, arrive))
          r.style.background = i < 5 ? `rgba(0,0,0,${(0.045 * lit).toFixed(4)})` : tint([232, 247, 236, 1], [205, 238, 214, 1], lit)
        })
      },
    }
  })
  return <figure className={'fig ' + s.frame}><div ref={ref} className={s.halves} role="img" aria-label={LABEL}>
    <div className={s.half}><h4>Considered, a toggle</h4>
      <div className={s.card}><div className={s.bar}><Logo /><div className={s.toggle}><div data-part="thumb" className={s.thumb} /><span data-part="org">Organizations</span><span data-part="inn">Innovators</span></div></div>
        <div className={s.lists}><small>Site content</small><Rows part="first" names={ORGS} /><Rows part="second" names={['Innovators', 'Challenge Hub']} className={s.second} /></div></div>
      <p><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#D70015" /><path d="M6.300 6.300l5.400 5.400M11.700 6.300l-5.400 5.400" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" /></svg>Innovators sit behind a switch</p>
    </div>
    <div className={s.half}><h4>Chosen, one menu</h4>
      <div data-part="card" className={s.card}><div className={s.bar}><Logo /><div className={s.items}><i /><b data-part="who">Who We Help<svg data-part="chevron" width="10" height="10" viewBox="0 0 10 10"><path d="M2 3.500L5 6.500L8 3.500" fill="none" stroke="#000" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" /></svg></b><i /></div></div>
        <div className={s.sketch}><i /><i /><i /><i /></div>
        <div data-part="drop" className={s.drop}><small>Navigation</small><Rows part="menu" names={[...ORGS, 'Innovators']} /></div></div>
      <p><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#1F7A34" /><path d="M5.500 9.300L8 11.700l4.500-5" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" /></svg>Every group is listed at once</p>
    </div>
    <Cursor part="cursor-one" className={s.cursor} /><Cursor part="cursor-two" className={s.cursor} />
  </div></figure>
}
