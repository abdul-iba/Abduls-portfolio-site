'use client'
import { useEffect, useState } from 'react'
import { site } from '@/content/site'

// Filled in once the page is open, because the server's clock is not the visitor's
function Clock() {
  const [now, setNow] = useState('')
  useEffect(() => {
    const tell = () => setNow(', ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' }))
    tell(); const t = setInterval(tell, 10_000); return () => clearInterval(t)
  }, [])
  return <time>Toronto{now}</time>
}
export const out = { target: '_blank', rel: 'noopener' } as const
export const Footer = () => <footer className="home fade"><div><a href={site.linkedin} {...out}>LinkedIn</a><a href={site.github} {...out}>GitHub</a><a href={site.x} {...out}>X</a><a href={'mailto:' + site.email}>Email</a></div><Clock /></footer>
