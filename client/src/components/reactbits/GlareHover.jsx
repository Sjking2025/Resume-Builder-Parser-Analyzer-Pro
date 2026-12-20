import React from 'react'

/**
 * GlareHover (React Bits style)
 * Crisp diagonal light sheen sweeping smoothly across a card on hover.
 */
const GlareHover = ({
  children,
  className = '',
  glareColor = 'rgba(255, 255, 255, 0.55)',
}) => {
  return (
    <div className={`rb-glare-hover relative overflow-hidden ${className}`}>
      {children}
      <span
        aria-hidden="true"
        className="rb-glare-overlay pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(120deg, transparent 25%, ${glareColor} 50%, transparent 75%)`,
        }}
      />
    </div>
  )
}

export default GlareHover
