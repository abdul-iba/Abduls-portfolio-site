// Runs before `npm run dev` and `npm run build`. Two libraries need small changes to behave the way the site is designed.
// It stops there if a library has changed, so an update can't quietly undo them.
import { readFileSync, writeFileSync } from 'node:fs'

// distortion-waves always runs its wave off the far edge. This adds two style numbers: `reach`, how far up
// the card everything is gone (1 is the top, 0 or missing is off), and `fadeLength`, how much of that way it takes to fade.
const FADE = 'uniform vec2 uReach;\nuniform float uFrom;\nfloat upTo(float y) { return uReach.x <= 0.0 ? 1.0 : 1.0 - smoothstep(uReach.x * (1.0 - uReach.y), uReach.x, 1.0 - y / uFrom); }\n'
const REACH = 'r.uniform2f(h.loc("uReach"), e.reach ?? 0, Math.max(e.fadeLength ?? 0.5, 0.01)), r.uniform1f(h.loc("uFrom"), Math.max(t.oy, 1)), '

const PATCHES = {
  'distortion-waves': [
    ['float heldAt(vec2 p) {\n  if (uF[16] <= 0.0) return 1.0;', FADE + 'float heldAt(vec2 p) {\n  if (uF[16] <= 0.0) return upTo(p.y);'],
    ['float rimA = 0.0;\n  float hairA = 0.0;', 'float rimA = 0.0;\n  float hairA = 0.0;\n  float ends = upTo(p.y);'],
    ['rimA = hug * reached', 'rimA = ends * hug * reached'],
    ['hairA = line * reached', 'hairA = ends * line * reached'],
    ['uniform float uPoint;\nout float vA;', 'uniform float uPoint;\n' + FADE + 'out float vA;'],
    ['vA = aDot.z;', 'vA = floor(aDot.z) + fract(aDot.z) * upTo(aDot.y);'],
    ['r.uniform1f(h.loc("uAmplitude"), e.amplitude)', REACH + 'r.uniform1f(h.loc("uAmplitude"), e.amplitude)'],
    // The library never blurs less than a set minimum. Let a small blur be small
    ['Math.max(e.blur, H)', 'e.blur'],
    ['r.uniform1f(m.loc("uScale"), y)', REACH.replaceAll('h.loc', 'm.loc') + 'r.uniform1f(m.loc("uScale"), y)'],
  ],
  // metal-fx redraws about 15 times a second. The ring follows the card's tilt, so let it keep up with the screen.
  'metal-fx': [['const qa = 66,', 'const qa = 8,']],
}

const MARK = '/* patched for designbyabdul */\n'
for (const [name, changes] of Object.entries(PATCHES)) {
  const file = new URL(`../node_modules/${name}/dist/index.es.js`, import.meta.url)
  let code = readFileSync(file, 'utf8')
  if (code.includes(MARK)) continue
  for (const [from, to] of changes) {
    if (code.split(from).length != 2) throw new Error(`${name} has changed, check scripts/patch-libraries.mjs: ${from}`)
    code = code.replace(from, () => to)
  }
  // At the end, so a "use client" line stays first
  writeFileSync(file, code + '\n' + MARK)
  console.log('Patched ' + name)
}
