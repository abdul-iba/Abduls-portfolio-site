import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

/* The picture shown when a link is shared */
export const size = { width: 1200, height: 630 }
const file = (p: string) => readFile(join(/* turbopackIgnore: true */ process.cwd(), p))
export async function preview({ top, text, image }: { top: string; text: string; image?: string }) {
  const [regular, medium, pic] = await Promise.all([file('node_modules/@fontsource/inter/files/inter-latin-400-normal.woff'), file('node_modules/@fontsource/inter/files/inter-latin-500-normal.woff'), image ? file(image) : null])
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: pic ? 'space-between' : 'flex-end', background: '#fff', padding: '72px 80px 0', fontFamily: 'Inter' }}>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: pic ? 40 : 72 }}>
        <div style={{ fontSize: 32, fontWeight: 500, color: '#000' }}>{top}</div>
        <div style={{ fontSize: pic ? 40 : 52, lineHeight: 1.25, letterSpacing: '-0.02em', color: '#00000099', marginTop: 12, maxWidth: 960 }}>{text}</div>
      </div>
      {pic && <img src={`data:image/jpeg;base64,${pic.toString('base64')}`} width={1040} height={350} style={{ objectFit: 'cover', objectPosition: 'top', borderRadius: '24px 24px 0 0' }} />}
    </div>,
    { ...size, fonts: [{ name: 'Inter', data: regular, weight: 400 }, { name: 'Inter', data: medium, weight: 500 }] })
}
