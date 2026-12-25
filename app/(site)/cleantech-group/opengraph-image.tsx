import { studies } from '@/content/studies'
import { preview, size } from '@/lib/preview'
export { size }
const s = studies['cleantech-group']
export const contentType = 'image/png', alt = `${s.name}: ${s.claim}`
export default function Image() { return preview({ top: s.name, text: s.claim, image: 'content/cleantech-group/hero.jpg' }) }
export const dynamic = 'force-static'
