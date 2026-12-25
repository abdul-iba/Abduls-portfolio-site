import { site } from '@/content/site'
import { preview, size } from '@/lib/preview'
export { size }
export const contentType = 'image/png', alt = site.title
export default function Image() { return preview({ top: site.name, text: 'Product designer working with startups and early-stage teams.' }) }
