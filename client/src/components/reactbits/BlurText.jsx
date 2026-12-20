import React from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

/**
 * BlurText (React Bits style)
 * Smooth word-by-word blur-to-sharp entrance animation.
 */
const BlurText = ({
  text = '',
  className = '',
  delay = 0.08,
  as = 'h1',
}) => {
  const prefersReduced = useReducedMotion()
  const words = text.split(' ')
  const Tag = as

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>
  }

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <Motion.span
          key={`${word}-${index}`}
          initial={{ filter: 'blur(10px)', opacity: 0, y: 12 }}
          animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: index * delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </Motion.span>
      ))}
    </Tag>
  )
}

export default BlurText
