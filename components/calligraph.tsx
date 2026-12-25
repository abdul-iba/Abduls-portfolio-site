'use client'
/* Text transitions from Calligraph 1.4.1 by Raphael Salaja, MIT, https://calligraph.raphaelsalaja.com
   Same letter matching and the same movement. Two changes, for text this small:
   the spread and blur are scaled to the font size, and old letters clear before new ones arrive. */
import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

const EASE = [0.19, 1, 0.22, 1] as const
/* Seconds, except distance and blur in px. Calligraph itself uses 15px and 4px, for its 48px headline */
// New letters set off at once but stay unseen until they are nearly home
const FEEL = { clear: 0.1, slide: 0.45, start: 0, travel: 0.4, appear: 0.18, fade: 0.22, distance: 8, blur: 0 }
const t = (duration: number, delay = 0) => ({ duration, delay, ease: EASE })
const move = t(FEEL.slide), arrive = t(FEEL.travel, FEEL.start), show = t(FEEL.fade, FEEL.appear), leave = { ...t(FEEL.clear), ease: 'easeOut' as const }

const letters = (s: string) => Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), x => x.segment)
function shared(a: string[], b: string[]) {
  const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1])
  const pairs: [number, number][] = []; let i = a.length, j = b.length
  while (i && j) { if (a[i - 1] === b[j - 1]) pairs.push([--i, --j]); else if (d[i - 1][j] > d[i][j - 1] || (d[i - 1][j] === d[i][j - 1] && i >= j)) i--; else j-- }
  return pairs
}
type State = { text: string; keys: string[]; next: number; change: number }
const step = (s: State, text: string): State => {
  const a = letters(s.text), b = letters(text), keys: string[] = new Array(b.length).fill(''); let next = s.next, fresh = 0
  for (const [i, j] of shared(a, b)) keys[j] = s.keys[i]
  keys.forEach((k, i) => { if (!k) { keys[i] = 'c' + next++; fresh++ } })
  return { text, keys, next, change: (fresh + a.length - (b.length - fresh)) / Math.max(a.length, b.length, 1) }
}

export function Calligraph({ children: text }: { children: string }) {
  const [state, setState] = useState<State>(() => { const l = letters(text); return { text, keys: l.map((_, i) => 'c' + i), next: l.length, change: 0 } })
  if (text !== state.text) setState(step(state, text))
  const all = letters(state.text)
  return <MotionConfig transition={move}><span aria-label={state.text} style={{ display: 'inline-flex', position: 'relative' }}>
    <AnimatePresence mode="popLayout" initial={false}>
      {all.map((c, i) => {
        const x = ((all.length < 2 ? 0 : i / (all.length - 1)) - 0.5) * FEEL.distance * state.change, away = { opacity: 0, x, filter: `blur(${FEEL.blur}px)`, scale: 0.85 }
        return <motion.span key={state.keys[i]} aria-hidden layout="position" style={{ display: 'inline-block', whiteSpace: 'pre' }}
          initial={away} animate={{ opacity: 1, x: 0, filter: 'blur(0px)', scale: 1, transition: { ...arrive, opacity: show, filter: show, layout: move } }} exit={{ ...away, transition: leave }}>{c}</motion.span>
      })}
    </AnimatePresence>
  </span></MotionConfig>
}
