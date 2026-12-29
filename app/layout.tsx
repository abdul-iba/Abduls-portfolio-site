import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { site } from '@/content/site'
import '@/styles/base.css'
import '@/styles/app.css'
import '@/styles/site.css'
import '@/styles/glint.css'

const inter = localFont({ src: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', weight: '100 900', variable: '--inter' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s, ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: 'website', locale: 'en_CA' },
  twitter: { card: 'summary_large_image', creator: '@DesignByAbdul' },
}
export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' }

const person = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: site.url, jobTitle: 'Product Designer', address: { '@type': 'PostalAddress', addressLocality: 'Toronto' }, sameAs: [site.linkedin, site.github, site.x] }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={'light ' + inter.variable}><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    {children}
    {process.env.VERCEL && <Analytics />}
  </body></html>
}
