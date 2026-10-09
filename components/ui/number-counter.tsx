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
  duration = 380,
  className,
}: NumberCounterProps) {
  const [current, setCurrent] = useState(0)
  const prevValueRef = useRef(0)

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startValue = prevValueRef.current
    const startTime = performance.now()

    let frameId: number

    function step(timestamp: number) {
      if (isReduced) {
        setCurrent(value)
        prevValueRef.current = value
        return
      }

      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Strong ease-out curve cubic-bezier(0.23, 1, 0.32, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)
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
