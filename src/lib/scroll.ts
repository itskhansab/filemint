import { useEffect, useRef, type RefObject } from 'react'

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
/** Progress of `value` between two points, eased at both ends. */
export const span = (value: number, from: number, to: number) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}
export const mix = (from: number, to: number, t: number) => from + (to - from) * t
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Progress = {
  /** 0 when the top of the element meets the bottom of the window, 1 when it meets the top. */
  enter: number
  /** 0 to 1 while a sticky child is pinned. */
  pin: number
}

/** Calls back with scroll progress, at most once per frame. Animation is written to the DOM, not to React state. */
export function useScrub(ref: RefObject<HTMLElement | null>, onProgress: (progress: Progress) => void) {
  const callback = useRef(onProgress)
  callback.current = onProgress
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = ref.current
      if (!element) return
      const { top, height } = element.getBoundingClientRect()
      const view = window.innerHeight
      callback.current({ enter: clamp((view - top) / view), pin: clamp(-top / Math.max(1, height - view)) })
    }
    const request = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [ref])
}
