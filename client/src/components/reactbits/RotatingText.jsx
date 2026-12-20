import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'

/**
 * RotatingText (React Bits style)
 * Cycles through short phrases cleanly with spring transition and zero layout shift.
 */
const RotatingText = ({
  texts = [],
  interval = 2600,
  className = '',
}) => {
  const [index, setIndex] = useState(0)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced || texts.length <= 1) return
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length)
    }, interval)
    return () => clearInterval(id)
  }, [texts.length, interval, prefersReduced])

  if (!texts.length) return null

  if (prefersReduced) {
    return <span className={className}>{texts[0]}</span>
  }

  return (
    <span className={`relative inline-flex overflow-hidden align-bottom justify-center ${className}`}>
      <AnimatePresence mode="wait">
        <Motion.span
          key={texts[index]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block whitespace-nowrap"
        >
          {texts[index]}
        </Motion.span>
      </AnimatePresence>
    </span>
  )
}

export default RotatingText
