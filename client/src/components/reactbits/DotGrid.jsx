import React, { useEffect, useRef } from 'react'

/**
 * DotGrid (React Bits style)
 * Interactive springy dot grid canvas tuned for light hero backgrounds.
 * Automatically disables motion when prefers-reduced-motion is enabled.
 */
const DotGrid = ({
  dotSize = 2.5,
  gap = 28,
  baseColor = 'rgba(148, 163, 184, 0.42)',
  activeColor = '#0ea5e9',
  proximity = 120,
  shockRadius = 180,
  className = '',
}) => {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    let width = 0
    let height = 0
    let dots = []
    let animId = null
    const pointer = { x: -9999, y: -9999 }
    const shock = { x: 0, y: 0, r: 0, active: false }

    const buildDots = () => {
      const rect = container.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      dots = []
      const cols = Math.floor(width / gap) + 1
      const rows = Math.floor(height / gap) + 1
      const offsetX = (width - (cols - 1) * gap) / 2
      const offsetY = (height - (rows - 1) * gap) / 2

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * gap
          const y = offsetY + r * gap
          dots.push({ bx: x, by: y, x, y, vx: 0, vy: 0 })
        }
      }
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = baseColor
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        ctx.beginPath()
        ctx.arc(d.bx, d.by, dotSize, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const tick = () => {
      ctx.clearRect(0, 0, width, height)

      if (shock.active) {
        shock.r += 9
        if (shock.r > shockRadius * 1.4) shock.active = false
      }

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        const dx = d.bx - pointer.x
        const dy = d.by - pointer.y
        const dist = Math.hypot(dx, dy)

        if (dist < proximity && dist > 0.01) {
          const force = (1 - dist / proximity) * 1.25
          d.vx += (dx / dist) * force
          d.vy += (dy / dist) * force
        }

        if (shock.active) {
          const sdx = d.bx - shock.x
          const sdy = d.by - shock.y
          const sdist = Math.hypot(sdx, sdy)
          if (Math.abs(sdist - shock.r) < 26 && sdist > 0.01) {
            const sforce = (1 - sdist / (shockRadius * 1.4)) * 2.4
            d.vx += (sdx / sdist) * sforce
            d.vy += (sdy / sdist) * sforce
          }
        }

        // Spring back to origin
        d.vx += (d.bx - d.x) * 0.08
        d.vy += (d.by - d.y) * 0.08
        d.vx *= 0.82
        d.vy *= 0.82
        d.x += d.vx
        d.y += d.vy

        const ratio = dist < proximity ? 1 - dist / proximity : 0
        ctx.fillStyle = ratio > 0.15 ? activeColor : baseColor
        ctx.globalAlpha = ratio > 0.15 ? 0.28 + ratio * 0.65 : 1
        ctx.beginPath()
        ctx.arc(d.x, d.y, dotSize + ratio * 1.35, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      animId = requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      const rect = container.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    const onClick = (e) => {
      const rect = container.getBoundingClientRect()
      shock.x = e.clientX - rect.left
      shock.y = e.clientY - rect.top
      shock.r = 0
      shock.active = true
    }

    buildDots()
    if (prefersReduced) {
      drawStatic()
    } else {
      animId = requestAnimationFrame(tick)
      container.addEventListener('pointermove', onMove)
      container.addEventListener('pointerleave', onLeave)
      container.addEventListener('click', onClick)
    }

    const ro = new ResizeObserver(() => {
      buildDots()
      if (prefersReduced) drawStatic()
    })
    ro.observe(container)

    return () => {
      if (animId) cancelAnimationFrame(animId)
      ro.disconnect()
      container.removeEventListener('pointermove', onMove)
      container.removeEventListener('pointerleave', onLeave)
      container.removeEventListener('click', onClick)
    }
  }, [dotSize, gap, baseColor, activeColor, proximity, shockRadius])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-auto absolute inset-0 overflow-hidden no-print ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full pointer-events-none" />
    </div>
  )
}

export default DotGrid
