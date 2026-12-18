'use client'

import { useEffect, useRef } from 'react'

interface Vec3 {
  x: number
  y: number
  z: number
}

const PHI = (1 + Math.sqrt(5)) / 2

// Icosahedron vertices normalized onto unit sphere for crisp 3D architectural geometry
const RAW_VERTICES: Vec3[] = [
  { x: -1, y: PHI, z: 0 },
  { x: 1, y: PHI, z: 0 },
  { x: -1, y: -PHI, z: 0 },
  { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI },
  { x: 0, y: 1, z: PHI },
  { x: 0, y: -1, z: -PHI },
  { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 },
  { x: PHI, y: 0, z: 1 },
  { x: -PHI, y: 0, z: -1 },
  { x: -PHI, y: 0, z: 1 },
].map((v) => {
  const len = Math.hypot(v.x, v.y, v.z)
  return { x: v.x / len, y: v.y / len, z: v.z / len }
})

const EDGES: [number, number][] = []
for (let i = 0; i < RAW_VERTICES.length; i++) {
  for (let j = i + 1; j < RAW_VERTICES.length; j++) {
    const d = Math.hypot(
      RAW_VERTICES[i].x - RAW_VERTICES[j].x,
      RAW_VERTICES[i].y - RAW_VERTICES[j].y,
      RAW_VERTICES[i].z - RAW_VERTICES[j].z
    )
    if (d < 1.15) {
      EDGES.push([i, j])
    }
  }
}

export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animId = 0
    let targetPointerX = 0
    let targetPointerY = 0
    let currentX = 0
    let currentY = 0
    let angleY = 0.45
    let angleX = 0.25

    const handleResize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = parent.clientWidth
      const h = parent.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const handlePointerMove = (ev: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      targetPointerX = ((ev.clientX - rect.left) / rect.width - 0.5) * 0.45
      targetPointerY = ((ev.clientY - rect.top) / rect.height - 0.5) * 0.45
    }

    const renderFrame = () => {
      const w = canvas.clientWidth || 320
      const h = canvas.clientHeight || 320
      ctx.clearRect(0, 0, w, h)

      currentX += (targetPointerX - currentX) * 0.05
      currentY += (targetPointerY - currentY) * 0.05
      const rotY = angleY + currentX
      const rotX = angleX + currentY

      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)

      const scale = Math.min(w, h) * 0.36
      const cx = w * 0.5
      const cy = h * 0.5

      const projected = RAW_VERTICES.map((v) => {
        const x1 = v.x * cosY - v.z * sinY
        const z1 = v.z * cosY + v.x * sinY
        const y2 = v.y * cosX - z1 * sinX
        const z2 = z1 * cosX + v.y * sinX
        const perspective = 2.6 / (2.6 - z2)
        return {
          x: cx + x1 * scale * perspective,
          y: cy + y2 * scale * perspective,
          z: z2,
        }
      })

      // Subtle wireframe lines
      for (const [i, j] of EDGES) {
        const a = projected[i]
        const b = projected[j]
        const depthAlpha = Math.max(0.12, Math.min(0.55, (a.z + b.z + 2) * 0.14))
        ctx.strokeStyle = `rgba(180, 255, 57, ${depthAlpha.toFixed(2)})`
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // Crisp orbital nodes
      for (const p of projected) {
        const front = p.z > 0
        ctx.fillStyle = front ? '#B4FF39' : 'rgba(180, 255, 57, 0.35)'
        ctx.beginPath()
        ctx.arc(p.x, p.y, front ? 3 : 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    handleResize()
    renderFrame()

    window.addEventListener('resize', handleResize)
    if (!reducedMotion) {
      window.addEventListener('mousemove', handlePointerMove, { passive: true })
      const loop = () => {
        angleY += 0.0032
        angleX += 0.0012
        renderFrame()
        animId = window.requestAnimationFrame(loop)
      }
      animId = window.requestAnimationFrame(loop)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handlePointerMove)
      if (animId) window.cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
    />
  )
}
