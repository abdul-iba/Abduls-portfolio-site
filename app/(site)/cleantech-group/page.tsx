import type { Metadata } from 'next'
import { studies } from '@/content/studies'
const s = studies['cleantech-group']
export const metadata: Metadata = { title: s.name, description: s.claim + '.', alternates: { canonical: '/cleantech-group' } }
export default function Page() { return null }
