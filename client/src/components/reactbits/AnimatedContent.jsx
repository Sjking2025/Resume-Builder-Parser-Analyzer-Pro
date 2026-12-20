import React from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

/**
 * AnimatedContent (React Bits style)
 * Reusable smooth entrance wrapper for sections, cards, and editor form panels.
 */
const AnimatedContent = ({
  children,
  distance = 16,
  direction = 'vertical',
  delay = 0,
  duration = 0.35,
  className = '',
  trigger = 'mount', // 'mount' | 'inView'
}) => {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  const initialOffset = direction === 'horizontal' ? { x: distance, y: 0 } : { x: 0, y: distance }
  const motionProps =
    trigger === 'inView'
      ? { whileInView: { opacity: 1, x: 0, y: 0 }, viewport: { once: true, amount: 0.15 } }
      : { animate: { opacity: 1, x: 0, y: 0 } }

  return (
    <Motion.div
      initial={{ opacity: 0, ...initialOffset }}
      {...motionProps}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Motion.div>
  )
}

export default AnimatedContent
