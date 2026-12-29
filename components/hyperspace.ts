import { rnd, smooth, type Scene } from './scene'

/* A quiet star field that goes into hyperspace on scroll. Travel, depth and streaks follow
   Radiant Lines; it leans toward the cursor and fades into the page with no container. */
const STARS = 660, DISPLACEMENT = 0.6, DEPTH = 1000, INK = '#17181A'
/* The site's gradient runs across the sky from left to right, and each star takes the color of the place it's in */
const GRADIENT = [[31, 91, 255], [180, 40, 230], [235, 100, 160], [255, 130, 80], [255, 201, 21]], STEPS = 48
const SKY = Array.from({ length: STEPS + 1 }, (_, i) => { const at = (i / STEPS) * (GRADIENT.length - 1), n = Math.min(GRADIENT.length - 2, at | 0); return `rgb(${GRADIENT[n].map((v, j) => Math.round(v + (GRADIENT[n + 1][j] - v) * (at - n))).join()})` })
export function hyperspace(): Scene {
  type Star = { x: number; y: number; z: number; color: boolean; a: number; p: number; r: number }
  const stars: Star[] = Array.from({ length: STARS }, () => ({ x: rnd(-0.5, 0.5) * DEPTH, y: rnd(-0.5, 0.5) * DEPTH, z: rnd(60, DEPTH), color: Math.random() < 0.85, a: rnd(0.5, 1), p: rnd(0, 6.3), r: 0.6 + Math.random() ** 4 * 1.2 }))
  let cx = 0, cy = 0
  return {
    build(w, h) { cx = w / 2; cy = h / 2 },
    draw({ g, w, h, t, dt, calm, warp, dir, mx, my, over }) {
      // The vanishing point leans toward the cursor
      const ax = over ? w / 2 + (mx - w / 2) * 0.12 : w / 2, ay = over ? h / 2 + (my - h / 2) * 0.12 : h / 2, e = 1 - Math.exp(-dt * 3); cx += (ax - cx) * e; cy += (ay - cy) * e
      const focal = Math.max(w, h) * 0.5, travel = calm ? 0 : (0.22 + warp) * 144 * DISPLACEMENT
      g.lineCap = 'round'
      for (const s of stars) {
        s.z += dir * travel * dt
        if (s.z <= 40 || s.z >= DEPTH) { s.z = s.z <= 40 ? DEPTH - 1 : 41; s.x = rnd(-0.5, 0.5) * DEPTH; s.y = rnd(-0.5, 0.5) * DEPTH }
        const near = 1 - s.z / DEPTH, x = cx + (s.x * focal) / s.z, y = cy + (s.y * focal) / s.z, r = s.r * (0.75 + near * 0.9) * (s.color ? 1.45 : 1)
        if (x < -80 || x > w + 80 || y < -80 || y > h + 80) continue
        g.globalAlpha = Math.min(1, s.a * (s.color ? 0.8 + near * 0.6 : 0.3 + near * 0.6) * smooth(DEPTH, DEPTH - 120, s.z) * (calm ? 1 : 0.8 + 0.2 * Math.sin(t * 1.6 + s.p)))
        const tail = focal / Math.min(DEPTH, Math.max(30, s.z - dir * travel * (1 / 60))), px = cx + s.x * tail, py = cy + s.y * tail
        const c = s.color ? SKY[Math.round(Math.max(0, Math.min(1, x / w)) * STEPS)] : INK
        g.beginPath()
        if (Math.hypot(x - px, y - py) > 1.2) { g.strokeStyle = c; g.lineWidth = r * 1.5; g.moveTo(px, py); g.lineTo(x, y); g.stroke() }
        else { g.fillStyle = c; g.arc(x, y, r, 0, 6.3); g.fill() }
      }
    },
  }
}
