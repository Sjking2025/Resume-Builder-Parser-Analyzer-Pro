import React, { useRef, useEffect, useCallback } from 'react'

/**
 * ClickSpark (React Bits style)
 * Subtle particle spark burst on click for milestone actions (never affects PDF/print).
 */
const ClickSpark = ({
  sparkColor = '#0ea5e9',
  sparkSize = 9,
  sparkRadius = 24,
  sparkCount = 8,
  duration = 420,
  className = '',
  children,
}) => {
  const canvasRef = useRef(null)
  const sparksRef = useRef([])
  const animRef = useRef(null)

  const drawRef = useRef(null)

  const draw = useCallback((now) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    sparksRef.current = sparksRef.current.filter((spark) => {
      const elapsed = now - spark.startTime
      if (elapsed >= duration) return false

      const progress = elapsed / duration
      const eased = 1 - Math.pow(1 - progress, 3)
      const dist = eased * sparkRadius
      const len = sparkSize * (1 - eased)

      const x1 = spark.x + dist * Math.cos(spark.angle)
      const y1 = spark.y + dist * Math.sin(spark.angle)
      const x2 = spark.x + (dist + len) * Math.cos(spark.angle)
      const y2 = spark.y + (dist + len) * Math.sin(spark.angle)

      ctx.strokeStyle = sparkColor
      ctx.globalAlpha = 1 - eased
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()

      return true
    })

    ctx.globalAlpha = 1
    if (sparksRef.current.length > 0 && drawRef.current) {
      animRef.current = requestAnimationFrame(drawRef.current)
    } else {
      animRef.current = null
    }
  }, [duration, sparkColor, sparkRadius, sparkSize])

  useEffect(() => {
    drawRef.current = draw
  }, [draw])

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return

    const syncSize = () => {
      const rect = parent.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width))
      canvas.height = Math.max(1, Math.floor(rect.height))
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(parent)

    return () => {
      ro.disconnect()
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [])

  const handleClick = (e) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const now = performance.now()

    for (let i = 0; i < sparkCount; i++) {
      sparksRef.current.push({
        x,
        y,
        angle: (2 * Math.PI * i) / sparkCount,
        startTime: now,
      })
    }

    if (!animRef.current) {
      animRef.current = requestAnimationFrame(draw)
    }
  }

  return (
    <div className={`relative inline-block ${className}`} onClick={handleClick}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full no-print"
      />
      {children}
    </div>
  )
}

export default ClickSpark
