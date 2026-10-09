'use client'

import { useEffect, useRef, useState } from 'react'

interface NumberCounterProps {
  value: number
  prefix?: string
  formatFn?: (val: number) => string
  duration?: number
  className?: string
}

export function NumberCounter({
  value,
  prefix = '',
  formatFn,
  duration = 500,
  className,
}: NumberCounterProps) {
  const [current, setCurrent] = useState(0)
  const prevValueRef = useRef(0)

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startValue = prevValueRef.current
    let startTime: number | null = null
    let frameId: number

    function step(timestamp: number) {
      if (isReduced) {
        setCurrent(value)
        prevValueRef.current = value
        return
      }

      if (startTime === null) {
        startTime = timestamp
      }

      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Easing cubic-bezier(0.42, 0, 0.58, 1) identik dengan ease-out standard SVG chart
      // t^2 * (3 - 2t) smooth ease
      const easeProgress = progress * progress * (3 - 2 * progress)
      const nextValue = Math.round(startValue + (value - startValue) * easeProgress)

      setCurrent(nextValue)

      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      } else {
        setCurrent(value)
        prevValueRef.current = value
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [value, duration])

  const formatted = formatFn ? formatFn(current) : current.toLocaleString('id-ID')

  return (
    <span className={className}>
      {prefix}
      {formatted}
    </span>
  )
}
