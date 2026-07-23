import { useEffect, useRef } from 'react'
import { REDUCED_MOTION_QUERY, pointerState } from '../pointerState'

type Particle = {
  x: number
  y: number
  baseVx: number
  baseVy: number
  forceX: number
  forceY: number
  alpha: number
}

const FIELD_RADIUS = 140
const MAX_FORCE_SPEED = 0.22

export function TechnicalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reducedQuery = window.matchMedia(REDUCED_MOTION_QUERY)
    let reduced = reducedQuery.matches
    let raf = 0
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let running = false
    let lastFrameTime = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, width < 720 ? 1.25 : 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = reduced ? 6 : width < 720 ? 8 : navigator.hardwareConcurrency <= 4 ? 18 : 28
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        baseVx: (Math.random() - 0.5) * 0.07,
        baseVy: (Math.random() - 0.5) * 0.07,
        forceX: 0,
        forceY: 0,
        alpha: 0.1 + Math.random() * 0.16,
      }))
    }

    const applyPointerField = (particle: Particle) => {
      if (!pointerState.enabled || !pointerState.active || pointerState.passive) return
      const dx = pointerState.x - particle.x
      const dy = pointerState.y - particle.y
      const distanceSquared = dx * dx + dy * dy
      if (!distanceSquared || distanceSquared >= FIELD_RADIUS * FIELD_RADIUS) return

      const distance = Math.sqrt(distanceSquared)
      const unitX = dx / distance
      const unitY = dy / distance
      const influence = 1 - distance / FIELD_RADIUS

      if (pointerState.chapter === 0) {
        particle.forceX += (unitX * 0.006 - unitY * 0.004) * influence
        particle.forceY += (unitY * 0.006 + unitX * 0.004) * influence
      } else if (pointerState.chapter === 1) {
        particle.forceX -= unitX * 0.014 * influence
        particle.forceY *= 0.86
      } else {
        particle.forceX += (-unitX * 0.01 - unitY * 0.003) * influence
        particle.forceY += (-unitY * 0.01 + unitX * 0.003) * influence
      }
    }

    const drawFrame = (time = 0) => {
      if (!running) return
      if (!reduced && time && time - lastFrameTime < 1000 / 30) {
        raf = requestAnimationFrame(drawFrame)
        return
      }
      lastFrameTime = time
      context.clearRect(0, 0, width, height)
      context.fillStyle = '#dce3e8'

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index]
        if (!reduced) {
          particle.forceX *= 0.9
          particle.forceY *= 0.9
          applyPointerField(particle)

          const forceSpeed = Math.hypot(particle.forceX, particle.forceY)
          if (forceSpeed > MAX_FORCE_SPEED) {
            const scale = MAX_FORCE_SPEED / forceSpeed
            particle.forceX *= scale
            particle.forceY *= scale
          }

          particle.x = (particle.x + particle.baseVx + particle.forceX + width) % width
          particle.y = (particle.y + particle.baseVy + particle.forceY + height) % height
        }

        context.globalAlpha = particle.alpha
        context.fillRect(particle.x, particle.y, index % 9 === 0 ? 4 : 1, 1)
      }

      context.globalAlpha = 1
      if (!reduced) raf = requestAnimationFrame(drawFrame)
    }

    const start = () => {
      if (running || document.hidden) return
      running = true
      drawFrame()
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
      raf = 0
      lastFrameTime = 0
    }
    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }
    const onReducedChange = () => {
      reduced = reducedQuery.matches
      stop()
      resize()
      start()
    }
    const onResize = () => {
      resize()
      if (reduced && running) drawFrame()
    }

    resize()
    start()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibilityChange)
    reducedQuery.addEventListener('change', onReducedChange)

    return () => {
      stop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      reducedQuery.removeEventListener('change', onReducedChange)
    }
  }, [])

  return <canvas className="technical-canvas" ref={canvasRef} aria-hidden="true" />
}
