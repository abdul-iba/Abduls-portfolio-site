import { rnd, smooth, type Scene } from './scene'

/* A quiet star field that goes into hyperspace on scroll. Travel, depth and streaks follow
   Radiant Lines; it leans toward the cursor and fades into the page with no container. */
const STARS = 660, DISPLACEMENT = 0.6, DEPTH = 1000, TINT = ['#E0472A', '#2A66D1', '#C98A00']
export function hyperspace(): Scene {
  type Star = { x: number; y: number; z: number; c: string; a: number; p: number; r: number }
  const stars: Star[] = Array.from({ length: STARS }, () => ({ x: rnd(-0.5, 0.5) * DEPTH, y: rnd(-0.5, 0.5) * DEPTH, z: rnd(60, DEPTH), c: Math.random() < 0.11 ? TINT[(Math.random() * 3) | 0] : '#17181A', a: rnd(0.35, 1), p: rnd(0, 6.3), r: 0.6 + Math.random() ** 4 * 1.2 }))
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
        const near = 1 - s.z / DEPTH, x = cx + (s.x * focal) / s.z, y = cy + (s.y * focal) / s.z, r = s.r * (0.75 + near * 0.9)
        if (x < -80 || x > w + 80 || y < -80 || y > h + 80) continue
        g.globalAlpha = Math.min(1, s.a * (0.3 + near * 0.6) * smooth(DEPTH, DEPTH - 120, s.z) * (calm ? 1 : 0.8 + 0.2 * Math.sin(t * 1.6 + s.p)))
        const tail = focal / Math.min(DEPTH, Math.max(30, s.z - dir * travel * (1 / 60))), px = cx + s.x * tail, py = cy + s.y * tail
        g.beginPath()
        if (Math.hypot(x - px, y - py) > 1.2) { g.strokeStyle = s.c; g.lineWidth = r * 1.5; g.moveTo(px, py); g.lineTo(x, y); g.stroke() }
        else { g.fillStyle = s.c; g.arc(x, y, r, 0, 6.3); g.fill() }
      }
    },
  }
}
