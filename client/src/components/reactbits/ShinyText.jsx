import React from 'react'

/**
 * ShinyText (React Bits style)
 * Pure CSS metallic light-sweep animation across text.
 */
const ShinyText = ({
  text,
  children,
  disabled = false,
  speed = 4,
  className = '',
}) => {
  const content = text ?? children

  if (disabled) {
    return <span className={className}>{content}</span>
  }

  return (
    <span
      className={`inline-block bg-clip-text text-transparent rb-shiny-text ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(110deg, #0284c7 30%, #38bdf8 48%, #e0f2fe 52%, #6366f1 68%, #0284c7 85%)',
        backgroundSize: '250% 100%',
        animationDuration: `${speed}s`,
      }}
    >
      {content}
    </span>
  )
}

export default ShinyText
