import React, { useRef } from 'react'
import { motion as Motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'

const DockItem = ({ item, mouseX, isActive }) => {
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return val - bounds.x - bounds.width / 2
  })

  const sizeSync = useTransform(distance, [-120, 0, 120], [40, 56, 40])
  const size = useSpring(sizeSync, { mass: 0.12, stiffness: 220, damping: 16 })

  const Icon = item.icon

  return (
    <Motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      aria-label={item.label}
      style={prefersReduced ? { width: 42, height: 42 } : { width: size, height: size }}
      className={`group relative flex items-center justify-center rounded-xl border transition-colors ${
        isActive
          ? 'bg-primary-600 text-white border-primary-500 shadow-lg shadow-primary-500/30'
          : 'bg-white/90 text-gray-600 border-gray-200 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200'
      }`}
    >
      <Icon className="text-base sm:text-lg" />
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
        {item.label}
      </span>
      {isActive && (
        <span className="absolute -bottom-1.5 h-1 w-1 rounded-full bg-primary-600" />
      )}
    </Motion.button>
  )
}

/**
 * Dock (React Bits style)
 * Floating bottom-center magnifying quick-navigation dock (hidden in print).
 */
const Dock = ({ items = [], activePath = '', className = '' }) => {
  const mouseX = useMotionValue(Infinity)

  return (
    <nav
      aria-label="Quick navigation"
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-end gap-2 rounded-2xl border border-white/70 bg-white/75 px-3 py-2 shadow-xl backdrop-blur-xl no-print ${className}`}
    >
      {items.map((item) => (
        <DockItem
          key={item.path}
          item={item}
          mouseX={mouseX}
          isActive={activePath === item.path}
        />
      ))}
    </nav>
  )
}

export default Dock
