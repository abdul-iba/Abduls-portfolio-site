'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Eye } from '@/components/animate-ui/icons/eye'
import { ChartLine } from '@/components/animate-ui/icons/chart-line'

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const goji = '/images/goji.png', canada = '/images/canada.svg'
const SIZE = { size: 18 }
// Same as --c on the words
const COLOR: Record<string, string> = { focus: '#B428E6', business: '#1F5BFF' }
// Lucide's pointer, the set Animate UI is drawn from
const Touch = () => <svg className="touch" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 14a8 8 0 0 1-8 8" /><path d="M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2" /><path d="M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1" /><path d="M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10" /><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></svg>

/* Looks left and right, then blinks */
function Watching({ on }: { on: boolean }) {
  const [n, setN] = useState(0), look = n % 2 == 0
  useEffect(() => { if (!on || calm()) return; const t = setTimeout(() => setN(n + 1), look ? 1300 : 900); return () => clearTimeout(t) }, [on, n])
  return <Eye key={n} {...SIZE} animate={on && !calm() ? (look ? 'look' : 'default') : false} />
}

function Icon({ word, on }: { word: string; on: boolean }) {
  if (word == 'goji') return <img className="ico" src={goji} alt="" />
  if (word == 'toronto') return <img className="flag" src={canada} alt="" />
  return <span className="ico" style={{ background: COLOR[word] }}>{word == 'all' ? <Touch /> : word == 'focus' ? <Watching on={on} /> : <ChartLine {...SIZE} animate={on && !calm()} />}</span>
}

/* One icon at the cursor. "interaction details" also brings up the others over their words */
export function WordIcons({ word, cursor, home }: { word: string; cursor: RefObject<HTMLDivElement | null>; home: RefObject<HTMLElement | null> }) {
  const [spots, setSpots] = useState<HTMLElement[]>([]), last = useRef('goji'), all = word == 'all'
  useEffect(() => setSpots([...home.current!.querySelectorAll<HTMLElement>('.lk[data-icon]:not([data-icon=all])')]), [])
  // Keep the last icon while it fades out
  if (word) last.current = word
  return <>
    <div id="cursor" ref={cursor} aria-hidden><Icon key={last.current} word={last.current} on={word == last.current} /></div>
    {spots.map((el, i) => createPortal(<span className={'over-word' + (all ? ' on' : '')} style={{ '--d': all ? i * 50 + 'ms' : '0ms' } as any} aria-hidden><Icon word={el.dataset.icon!} on={all} /></span>, el))}
  </>
}
