"use client"

import { useEffect, useRef } from "react"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
}

const LINK_DISTANCE = 100
const LINK_DISTANCE_SQ = LINK_DISTANCE * LINK_DISTANCE

// Decorative hero animation. It stays off the critical path: it starts once the page is idle
// after load, runs only while the hero is on screen, stops when unmounted, and draws a single
// still frame for visitors who ask for reduced motion.
export default function ElectronicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const particles: Particle[] = []
    let frame = 0
    let visible = true
    let started = false

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      if (reducedMotion && started) draw()
    }

    const createParticles = () => {
      const particleCount = Math.min(Math.floor(window.innerWidth / 10), 150)
      const colors = ["rgba(0, 100, 255, 0.5)", "rgba(0, 150, 255, 0.3)", "rgba(255, 215, 0, 0.4)"]
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
    }

    // Electronic circuit-like patterns
    const drawCircuitPatterns = (width: number, height: number) => {
      const time = Date.now() * 0.001

      // A few circuit lines that move slowly
      for (let i = 0; i < 5; i++) {
        const x = (Math.sin(time * 0.1 + i) * 0.5 + 0.5) * width
        const y = (Math.cos(time * 0.1 + i * 2) * 0.5 + 0.5) * height

        ctx.beginPath()
        ctx.strokeStyle = i % 2 === 0 ? "rgba(0, 150, 255, 0.2)" : "rgba(255, 215, 0, 0.2)"
        ctx.lineWidth = 1

        const lineLength = 100 + Math.sin(time + i) * 50

        if (i % 2 === 0) {
          ctx.moveTo(x - lineLength / 2, y)
          ctx.lineTo(x + lineLength / 2, y)
        } else {
          ctx.moveTo(x, y - lineLength / 2)
          ctx.lineTo(x, y + lineLength / 2)
        }

        // Circuit node
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Pulsing circuit nodes
      for (let i = 0; i < 10; i++) {
        const x = (Math.sin(time * 0.2 + i * 0.5) * 0.5 + 0.5) * width
        const y = (Math.cos(time * 0.2 + i * 0.7) * 0.5 + 0.5) * height
        const pulse = (Math.sin(time * 3 + i) * 0.5 + 0.5) * 5

        ctx.beginPath()
        ctx.arc(x, y, pulse, 0, Math.PI * 2)
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 215, 0, 0.3)" : "rgba(0, 150, 255, 0.3)"
        ctx.fill()
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (!reducedMotion) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 0 || p.x > canvas.width) p.vx = -p.vx
          if (p.y < 0 || p.y > canvas.height) p.vy = -p.vy
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const distSq = dx * dx + dy * dy
          if (distSq >= LINK_DISTANCE_SQ) continue

          const fade = 1 - Math.sqrt(distSq) / LINK_DISTANCE
          ctx.beginPath()
          ctx.strokeStyle = `rgba(0, 150, 255, ${0.1 * fade})`
          ctx.lineWidth = 0.5
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.stroke()

          // Occasional gold "circuit" connections
          if (!reducedMotion && Math.random() < 0.001) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(255, 215, 0, ${0.3 * fade})`
            ctx.lineWidth = 1
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()
          }
        }
      }

      drawCircuitPatterns(canvas.width, canvas.height)
    }

    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }

    const play = () => {
      if (!started || reducedMotion || !visible || frame) return
      frame = requestAnimationFrame(loop)
    }

    const pause = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    // Pause while the hero is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) play()
      else pause()
    })
    observer.observe(canvas)

    const start = () => {
      started = true
      handleResize()
      createParticles()
      window.addEventListener("resize", handleResize)
      if (reducedMotion) draw()
      else play()
    }

    // Start after load, when the main thread is idle.
    let idleId: number | undefined
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const scheduleStart = () => {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(start, { timeout: 2000 })
      else timeoutId = setTimeout(start, 1000)
    }
    if (document.readyState === "complete") scheduleStart()
    else window.addEventListener("load", scheduleStart, { once: true })

    return () => {
      pause()
      observer.disconnect()
      window.removeEventListener("load", scheduleStart)
      window.removeEventListener("resize", handleResize)
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-0"
      style={{ pointerEvents: "none" }}
    />
  )
}
