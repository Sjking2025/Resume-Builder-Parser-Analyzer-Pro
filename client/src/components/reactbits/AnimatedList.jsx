import React from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

/**
 * AnimatedList (React Bits style)
 * Spring-transitioned list items for recommendations, insights, and roadmap weeks.
 */
const AnimatedList = ({
  items = [],
  renderItem,
  className = 'space-y-2.5',
  stagger = 0.05,
}) => {
  const prefersReduced = useReducedMotion()

  return (
    <div className={className}>
      {items.map((item, index) =>
        prefersReduced ? (
          <div key={index}>{renderItem(item, index)}</div>
        ) : (
          <Motion.div
            key={index}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: Math.min(index * stagger, 0.35),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {renderItem(item, index)}
          </Motion.div>
        )
      )}
    </div>
  )
}

export default AnimatedList
