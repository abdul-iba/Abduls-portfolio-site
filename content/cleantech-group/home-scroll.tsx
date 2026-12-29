'use client'
import { useRef } from 'react'
import { Plus_Jakarta_Sans } from 'next/font/google'
import Image from 'next/image'
import { arrive, clamp, glide, mix, part, tint, travel, useLoop, type Clock } from '@/components/site/loop'
import { SIZES } from '@/components/site/sizes'
import top from './home-top.jpg'
import page from './home-page.jpg'
import { Node } from './node'
import s from './home-scroll.module.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '600'], variable: '--jakarta', preload: false })
/* The page is drawn at 1440 wide and scaled to its window. Each stop is a place on the page, when to leave for it, and for how long */
const WIDE = 1440
const STOPS = [[1046, 1.2, 2], [1522, 4, 1.4], [2246, 8.4, 1.5], [3228, 11, 1.5], [5611, 13.2, 3.2], [6530, 18.4, 1.5], [7560, 20.6, 1.6], [8393, 22.8, 1.4], [0, 25.2, 2]]
const OPTIONS = [
  ['Capital Stack', 'Our extensive database allows you to identify trends and benchmarks quickly. This means you can act on insights before your competitors do.'],
  ['Value Chain', 'See how industries, sectors and technologies connect, so you know who to work with at each step.'],
  ['Top Investment Sectors', ''],
]
// The first option opens at 5s and holds for 1.75s
const FIRST = 5, HOLD = 1.75
const NUMBERS: [number, number, number, number, string, string, string, string][] = [
  [760, 190, 616, 66, '$', 'B', 'Invested in Cleantech in 2026', 'In 2003, our first count was in the millions.'],
  [64, 471, 298, 264, '', '', 'Companies Shortlisted', 'Scored by our analysts for the 2026 Global Cleantech 100.'],
  [402, 471, 298, 57, '', '+', 'Countries Represented', 'Nominations came from investors and advisors worldwide.'],
  [740, 471, 298, 25, '', '%', 'Into Efficient Computing', 'Its share of cleantech investment in 2026.'],
  [1078, 471, 298, 24, '', '', 'Years of Research', 'Tracking cleantech innovation since 2002.'],
]

/* The work card and the case study's hero run on one clock, so the hero carries on from where the card was */
const clock: Clock = { t: 0, at: 0 }
export function HomeScroll({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, 28, (root, get) => {
    const strip = get('strip'), over = get('over'), chain = get('chain'), whole = root.querySelector<HTMLImageElement>('[data-whole]')!
    const options = [...root.querySelectorAll<HTMLElement>('[data-option]')], numbers = [...root.querySelectorAll<HTMLElement>('[data-number]')]
    let k = 1
    return {
      ready: () => whole.complete && whole.naturalWidth > 0,
      measure: () => { k = root.clientWidth / WIDE; over.style.transform = `scale(${k})` },
      draw: t => {
        const y = STOPS.reduce((at, [to, from, length]) => mix(at, to * k, part(t, from, length, glide)), 0)
        strip.style.transform = `translate3d(0,${-y.toFixed(2)}px,0)`
        // The orange line runs down, then the next option opens with its description below it
        const second = part(t, FIRST + HOLD, 0.5, travel)
        options.forEach((el, i) => {
          const open = i == 0 ? 1 - second : i == 1 ? second : 0, start = FIRST + i * HOLD, lag = i ? 0.3 : 0, [line, name, text] = el.children as unknown as HTMLElement[]
          el.style.height = 74 + 54 * open + 'px'; name.style.color = tint([128, 128, 128, 1], [26, 26, 26, 1], open)
          text.style.opacity = String(i == 0 ? 1 - part(t, start + HOLD, 0.15) : i == 1 ? part(t, start + 0.18, 0.35) : 0)
          text.style.transform = `translateY(${i ? 8 * (1 - part(t, start + 0.18, 0.35)) : 0}px)`
          line.style.opacity = String(open); (line.firstChild as HTMLElement).style.transform = `scaleY(${t < 0 ? +!i : clamp((t - start - lag) / (HOLD - lag))})`
        })
        chain.style.opacity = String(second)
        numbers.forEach((el, i) => { const [, , , n, before, after] = NUMBERS[i], text = before + Math.round(n * (t < 0 ? 1 : part(t, 15.2 + i * 0.09, 1.7, arrive))) + after; if (el.textContent != text) el.textContent = text })
      },
    }
  }, 0, clock)
  return <div ref={ref} className={s.view + ' ' + jakarta.variable}>
    <div data-part="strip" className={s.strip}>
      <Image data-whole src={page} alt="" sizes={SIZES} quality={85} loading="eager" fetchPriority="low" decoding="sync" />
      <div className={s.top}><Image src={top} alt={alt} sizes={SIZES} quality={85} loading="eager" decoding="sync" /></div>
      <div data-part="over" className={s.over} aria-hidden>
        <div className={s.options}>{OPTIONS.map(([name, text]) => <div key={name} data-option className={s.option}><i><u /></i><b>{name}</b><p>{text}</p></div>)}</div>
        <div data-part="chain" className={s.panel}><div className={s.chain}>
          <svg width="438" height="328" fill="none" stroke="#F58A62" strokeWidth="1.5"><path d="M58 98V154Q58 164 68 164H112M154 198V254Q154 264 164 264H208" strokeDasharray="4 4" /><path d="M108 159L114 164L108 169M204 259L210 264L204 269" /></svg>
          <Node at={[24, 32, 204, 64]} name="Energy & Power" kind="Industry Group" photo /><Node at={[120, 132, 188, 64]} name="Energy Networks" kind="Sector" /><Node at={[216, 232, 188, 64]} name="Fuel Cells" kind="Sector" />
        </div></div>
        <div className={s.impact}><i style={{ left: 740, top: 150, width: 700, height: 240 }} /><i style={{ left: 0, top: 440, width: 1440, height: 320 }} />
          {NUMBERS.map(([x, y, w, n, before, after, name, text]) => <div key={name} style={{ left: x, top: y, width: w }}><b data-number>{before}{n}{after}</b><strong>{name}</strong><span>{text}</span></div>)}</div>
      </div>
    </div>
  </div>
}
