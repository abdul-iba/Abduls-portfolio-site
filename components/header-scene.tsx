'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { mountScene, type Scene } from './scene'
export function HeaderScene({ make, scroller }: { make: () => Scene; scroller: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => mountScene(ref.current!, scroller.current, make()), [])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
}
