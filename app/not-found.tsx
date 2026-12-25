import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Page not found' }
export default function NotFound() { return <main className="col lost"><h1>This page doesn't exist.</h1><p><a href="/">Go to the home page</a></p></main> }
