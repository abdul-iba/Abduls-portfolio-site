'use client'
import { useEffect, useRef, type RefObject } from 'react'

const W = 133, H = 96, FULL = Math.sin((1.5 * Math.PI) / 180) // the card's furthest lean is 1.5 degrees
const bayer = (n: number): number[][] => { if (n == 1) return [[0]]; const b = bayer(n / 2); return [...b.map(r => [...r.map(v => 4 * v), ...r.map(v => 4 * v + 2)]), ...b.map(r => [...r.map(v => 4 * v + 3), ...r.map(v => 4 * v + 1)])] }
const GRID = bayer(8).map(r => r.map(v => (v + 0.5) / 64))
// The same silver as the name: darker at the top, lighter at the bottom
const DARK = [124, 126, 132], LIGHT = [210, 212, 216]
/* The beam in styles/glint.css: distance from its middle in px, color, strength */
const BEAM: [number, number[], number][] = [[-140, [255, 176, 122], 0], [-85, [255, 176, 122], 1], [-40, [235, 100, 160], 1], [0, [180, 40, 230], 1], [42, [154, 160, 255], 1], [85, [126, 196, 255], 1], [140, [126, 196, 255], 0]]
// How strong the light is: its color, and the soft white around it. The same as in styles/glint.css
const COLOR = 0.35, SILVER = 0.2, HALO = 170, SX = Math.sin((105 * Math.PI) / 180), SY = -Math.cos((105 * Math.PI) / 180)

export type Lean = () => void

/* The dotted branch, lit by the one beam that crosses the whole card. The leaves are print on a flat sheet, not mirrors of their own */
export function Branch({ card, lean, onTurn }: { card: RefObject<HTMLElement | null>; lean: RefObject<Lean | null>; onTurn: (at: number, lit: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), turn = useRef(onTurn); turn.current = onTurn
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!, now = { x: 0, y: 0 }
    let raf = 0, still = 0, gone = false, at = 0, lit = 0, dots: { i: number; x: number; y: number; tone: number; g: number }[] = []
    const draw = () => {
      const im = ctx.createImageData(W, H), sheet = cv.offsetParent as HTMLElement | null
      // Closed, the card has no size. It isn't lit then either, so the branch is drawn in plain silver
      const w = sheet?.offsetWidth ?? 0, mid = w * (0.5 - 0.42 * at), my = (sheet?.offsetHeight ?? 0) / 2, l = cv.offsetLeft, t = cv.offsetTop, kx = cv.offsetWidth / W, ky = cv.offsetHeight / H
      for (const d of dots) {
        const far = (l + (d.x + 0.5) * kx - mid) * SX + (t + (d.y + 0.5) * ky - my) * SY
        const white = Math.max(0, 1 - Math.abs(far) / HALO) * SILVER * lit
        let hue = BEAM[0][1], c = 0
        for (let n = 1; n < BEAM.length; n++) if (far >= BEAM[n - 1][0] && far < BEAM[n][0]) { const [a, ca, sa] = BEAM[n - 1], [b, cb, sb] = BEAM[n], m = (far - a) / (b - a); hue = ca.map((v, k) => v + (cb[k] - v) * m); c = (sa + (sb - sa) * m) * COLOR * lit }
        if (d.tone * 1.05 + Math.max(c, white * 0.5) * 0.35 <= d.g) continue
        const v = Math.min(1, d.y / H / 0.75)
        for (let n = 0; n < 3; n++) { const s = DARK[n] + (LIGHT[n] - DARK[n]) * v, b = s + (255 - s) * white; im.data[d.i * 4 + n] = b + (hue[n] - b) * c }
        im.data[d.i * 4 + 3] = 255
      }
      ctx.putImageData(im, 0, 0)
    }
    // Every frame reads the way the card is really facing, so the light moves, settles and leaves with the tilt, wherever the mouse is
    const step = () => {
      const m = new DOMMatrix(getComputedStyle(card.current!).transform), x = m.m31 / FULL, y = m.m32 / FULL
      still = Math.abs(x - now.x) + Math.abs(y - now.y) < 0.0005 ? still + 1 : 0
      if (!still) { now.x = x; now.y = y; at = x * 0.9 + y * 0.25; lit = Math.min(1, Math.hypot(x, y) / 0.15); draw(); turn.current(at, lit) }
      raf = still < 8 ? requestAnimationFrame(step) : 0
    }
    lean.current = () => { still = 0; if (!raf) raf = requestAnimationFrame(step) }
    const img = new Image(); img.src = '/images/branch.png'
    img.decode().then(() => {
      if (gone) return
      const c = document.createElement('canvas'); c.width = 2 * W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, 2 * W, H).data
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const tone = px[(y * 2 * W + x) * 4] / 255; if (tone > 0.02) dots.push({ i: y * W + x, x, y, tone, g: GRID[y % 8][x % 8] }) }
      draw()
    })
    return () => { gone = true; cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={ref} className="branch" width={W} height={H} aria-hidden />
}
