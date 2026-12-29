'use client'
import { useRef } from 'react'
import { clamp, mix, part, place, travel, useLoop, walk, type Point } from '@/components/site/loop'
import { Cursor } from './cursor'
import { Node } from './node'
import s from './chart-kit.module.css'

type Box = [left: number, top: number, width: number, height: number]
type Layout = { parts: [Box, Box]; nodes: [Box, Box, Box]; select: Box }
const WIDE: Layout = { parts: [[20, 52, 160, 58], [20, 122, 160, 58]], nodes: [[224, 32, 204, 64], [320, 132, 188, 64], [416, 232, 188, 64]], select: [306, 116, 310, 192] }
/* On a phone the parts sit in a row above the chart */
const narrow = (width: number): Layout => {
  const half = (width - 44) / 2, w = Math.min(188, width - 145), x = (width - w - 121) / 2
  return { parts: [[16, 48, half, 58], [28 + half, 48, half, 58]], nodes: [[x, 146, w, 64], [x + 60, 236, w, 64], [x + 121, 326, w, 64]], select: [x + 48, 224, w + 85, 178] }
}
/* The dashed line from one card down to the side of the next, and its arrowhead */
const line = (a: Box, b: Box) => { const x = a[0] + 34, y = b[1] + 32; return `M${x} ${a[1] + a[3] + 2}V${y - 10}Q${x} ${y} ${x + 10} ${y}H${b[0] - 8}` }
const head = (b: Box) => { const x = b[0] - 6, y = b[1] + 32; return `M${x - 6} ${y - 5}L${x} ${y}L${x - 6} ${y + 5}` }
const hold = (b: Box): Point => [b[0] + b[2] * 0.84, b[1] + b[3] * 0.68]
const between = (a: Box, b: Box, k: number) => a.map((v, i) => mix(v, b[i], k)) as Box
const fit = (el: HTMLElement, b: Box) => { [el.style.left, el.style.top, el.style.width, el.style.height] = b.map(v => v.toFixed(2) + 'px') }

const CLEAR = 2
const MOVES = [{ grab: 3.1, drop: 4.1, name: 'Energy Networks' }, { grab: 6.6, drop: 7.6, name: 'Fuel Cells' }]
/* Two cards are cleared, then dragged back in from the ready-made parts and given their words */
export function ChartKit() {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, 10.8, (root, get) => {
    const parts = [get('part-0'), get('part-1')], nodes = [get('node-0'), get('node-1'), get('node-2')], select = get('select'), cursor = get('cursor')
    const lines = [1, 2].map(i => ({ mask: get<SVGElement>('mask-' + i), dash: get<SVGElement>('line-' + i), head: get<SVGElement>('head-' + i) }))
    let L = WIDE
    return {
      measure: () => {
        L = root.clientWidth < 638 ? narrow(root.clientWidth) : WIDE
        parts.forEach((el, i) => fit(el, L.parts[i])); fit(nodes[0], L.nodes[0])
        lines.forEach((l, i) => { const d = line(L.nodes[i], L.nodes[i + 1]); l.mask.setAttribute('d', d); l.dash.setAttribute('d', d); l.head.setAttribute('d', head(L.nodes[i + 1])) })
      },
      draw: t => {
        const tray = L.parts[1], [mx, my, mw, mh] = L.select
        MOVES.forEach((m, i) => {
          const el = nodes[i + 1], to = L.nodes[i + 1], [name, kind] = el.querySelectorAll<HTMLElement>('b,small'), back = t >= m.grab, gone = 1 - part(t, CLEAR, 0.18)
          fit(el, back ? between(tray, to, part(t, m.grab, m.drop - m.grab, travel)) : to)
          const up = back ? part(t, m.grab, 0.15) - part(t, m.drop - 0.05, 0.25) : 0, ring = back ? 0 : part(t, 1.45, 0.12)
          el.style.opacity = String(back ? 1 : gone); el.style.zIndex = up > 0 ? '2' : ''; el.style.transform = `scale(${1 + 0.03 * up})`
          el.style.boxShadow = `0 0 0 1.5px rgba(0,0,0,${ring}),0 12px 24px -10px rgba(0,0,0,${0.3 * up})`
          // The card lands with placeholder words, which are then typed over
          const from = m.drop + 0.45, n = Math.floor((t - from) / 0.045), then = from + m.name.length * 0.045 + 0.3, k = Math.floor((t - then) / 0.055)
          name.textContent = !back ? m.name : n >= 1 ? m.name.slice(0, n) : 'Card Title'
          kind.textContent = !back ? 'Sector' : k >= 1 ? 'Sector'.slice(0, k) : 'Card subtitle'
          name.style.background = back && t > m.drop + 0.2 && n < 1 ? '#0000001f' : ''
          kind.style.background = back && t > then - 0.22 && k < 1 ? '#0000001f' : ''
          const drawn = back ? part(t, m.drop + 0.05, 0.55, travel) : 1, l = lines[i], seen = back ? 1 : gone
          l.mask.setAttribute('stroke-dashoffset', String(1 - drawn)); l.dash.style.opacity = String(seen); l.head.style.opacity = String(seen * clamp((drawn - 0.85) / 0.15))
        })
        const q = part(t, 0.75, 0.65, travel)
        fit(select, [mx, my, mw * q, mh * q]); select.style.opacity = String(t > 0.72 ? 1 - part(t, 1.5, 0.15) : 0)
        let at: Point = t < CLEAR ? [mx + mw * q, my + mh * q] : walk(t, [mx + mw, my + mh], [[hold(tray), CLEAR + 0.15, 0.8]])
        MOVES.forEach((m, i) => {
          if (t >= m.grab) at = hold(between(tray, L.nodes[i + 1], part(t, m.grab, m.drop - m.grab, travel)))
          if (!i && t > 5.6) at = walk(t, hold(L.nodes[1]), [[hold(tray), 5.6, 0.8]])
        })
        const down = (a: number, b: number) => part(t, a - 0.1, 0.1) - part(t, b, 0.12)
        place(cursor, at, part(t, 0.3, 0.3) - part(t, 9.5, 0.3), down(0.75, 1.45) + down(3.1, 4.1) + down(6.6, 7.6))
      },
    }
  })
  const { parts, nodes } = WIDE
  return <figure className={'fig ' + s.frame}><div ref={ref} className={s.kit} role="img" aria-label="A chart being put together from ready-made parts">
    <div className={s.tray}><h4>Ready-made parts</h4><span>Label</span><span>Label</span><svg width="160" height="60" fill="none" stroke="#F58A62" strokeWidth="1.5"><path d="M2 24H68M92 2V34Q92 44 102 44H150" strokeDasharray="4 4" /><path d="M64 19L70 24L64 29M146 39L152 44L146 49" /></svg></div>
    <Node part="part-0" at={parts[0]} name="Card Title" kind="Line item" photo /><Node part="part-1" at={parts[1]} name="Card Title" kind="Card subtitle" />
    <svg className={s.lines} fill="none" stroke="#F58A62" strokeWidth="1.5">{[1, 2].map(i => <g key={i}>
      <mask id={'chart-line-' + i} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="420"><path data-part={'mask-' + i} d={line(nodes[i - 1], nodes[i])} stroke="#fff" strokeWidth="6" pathLength="1" strokeDasharray="1 1" /></mask>
      <g mask={`url(#chart-line-${i})`}><path data-part={'line-' + i} d={line(nodes[i - 1], nodes[i])} strokeDasharray="4 4" /></g><path data-part={'head-' + i} d={head(nodes[i])} />
    </g>)}</svg>
    <Node part="node-0" at={nodes[0]} name="Energy & Power" kind="Industry Group" photo /><Node part="node-1" at={nodes[1]} name="Energy Networks" kind="Sector" /><Node part="node-2" at={nodes[2]} name="Fuel Cells" kind="Sector" />
    <div data-part="select" className={s.select} /><Cursor part="cursor" className={s.cursor} />
  </div><figcaption>Anyone on their team can pick a part, drop it in and change the words.</figcaption></figure>
}
