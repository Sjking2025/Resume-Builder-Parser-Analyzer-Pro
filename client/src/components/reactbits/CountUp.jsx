import React, { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

/**
 * CountUp (React Bits style)
 * Eased numeric roll-up triggered when scrolled into view.
 */
const CountUp = ({
  to,
  from = 0,
  duration = 0.9,
  suffix = '',
  prefix = '',
  className = '',
}) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })
  const prefersReduced = useReducedMotion()
  const [value, setValue] = useState(prefersReduced ? to : from)

  useEffect(() => {
    if (!isInView || prefersReduced) return

    let rafId = null
    const start = performance.now()
    const diff = to - from

    const step = (now) => {
      const progress = Math.min((now - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(from + diff * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [from, to, duration, isInView, prefersReduced])

  const displayValue = prefersReduced ? to : value

  return (
    <span ref={ref} className={className}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  )
}

export default CountUp
