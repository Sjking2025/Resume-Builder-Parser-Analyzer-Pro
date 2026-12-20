import React, { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Magnet (React Bits style)
 * Subtle cursor-attraction effect on primary CTA buttons.
 */
const Magnet = ({
  children,
  padding = 36,
  magnetStrength = 0.22,
  disabled = false,
  className = '',
}) => {
  const ref = useRef(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [active, setActive] = useState(false)
  const prefersReduced = useReducedMotion()

  if (disabled || prefersReduced) {
    return <div className={`inline-block ${className}`}>{children}</div>
  }

  const handleMove = (e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy

    if (
      Math.abs(dx) < rect.width / 2 + padding &&
      Math.abs(dy) < rect.height / 2 + padding
    ) {
      setActive(true)
      setOffset({ x: dx * magnetStrength, y: dy * magnetStrength })
    } else {
      setActive(false)
      setOffset({ x: 0, y: 0 })
    }
  }

  const handleLeave = () => {
    setActive(false)
    setOffset({ x: 0, y: 0 })
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: active
            ? 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  )
}

export default Magnet
