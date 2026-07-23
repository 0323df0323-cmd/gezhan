import { useEffect, useRef } from 'react'
import { POINTER_MEDIA_QUERY, REDUCED_MOTION_QUERY, pointerState, type PointerChapter } from '../pointerState'

type ReactiveTarget = {
  element: HTMLElement | SVGElement
  chapter: PointerChapter
  depth: number
  axis: 'x' | 'y' | 'both'
  emphasisOnly: boolean
  x: number
  y: number
  emphasis: number
}

const labels = ['OBS / MM-24-071', 'ALIGN', 'EVAL'] as const
const depthLimit = { near: 3, mid: 1.8, far: 0.9 } as const

export function PointerTracker({ chapter }: { chapter: PointerChapter }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const scheduleRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    pointerState.chapter = chapter
    scheduleRef.current()
  }, [chapter])

  useEffect(() => {
    const root = rootRef.current
    const core = coreRef.current
    const ring = ringRef.current
    if (!root || !core || !ring) return

    const finePointer = window.matchMedia(POINTER_MEDIA_QUERY)
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    const targets: ReactiveTarget[] = Array.from(document.querySelectorAll<HTMLElement | SVGElement>('[data-pointer-reactive]')).map((element) => {
      const chapterElement = element.closest<HTMLElement>('.chapter')
      const depthName = element.getAttribute('data-pointer-depth') as keyof typeof depthLimit | null
      return {
        element,
        chapter: Number(chapterElement?.dataset.chapter ?? 0) as PointerChapter,
        depth: depthLimit[depthName ?? 'mid'],
        axis: (element.getAttribute('data-pointer-axis') ?? 'both') as ReactiveTarget['axis'],
        emphasisOnly: element.getAttribute('data-pointer-mode') === 'emphasis',
        x: 0,
        y: 0,
        emphasis: 0,
      }
    })

    let targetX = 0
    let targetY = 0
    let ringX = 0
    let ringY = 0
    let frame = 0
    let wasActive = false

    const writeTarget = (target: ReactiveTarget, x: number, y: number, emphasis: number) => {
      target.x = x
      target.y = y
      target.emphasis = emphasis
      target.element.style.setProperty('--pointer-x', `${x.toFixed(2)}px`)
      target.element.style.setProperty('--pointer-y', `${y.toFixed(2)}px`)
      target.element.style.setProperty('--pointer-emphasis', emphasis.toFixed(3))
    }

    const render = () => {
      frame = 0
      const active = pointerState.active

      if (active) {
        core.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`
        ringX += (targetX - ringX) * 0.68
        ringY += (targetY - ringY) * 0.68
        if (Math.abs(targetX - ringX) < 0.12) ringX = targetX
        if (Math.abs(targetY - ringY) < 0.12) ringY = targetY
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`
      }

      let needsResetFrame = false
      targets.forEach((target) => {
        let desiredX = 0
        let desiredY = 0
        let desiredEmphasis = 0

        if (active && target.chapter === pointerState.chapter) {
          const rect = target.element.getBoundingClientRect()
          if (rect.width || rect.height) {
            const centerX = rect.left + rect.width * 0.5
            const centerY = rect.top + rect.height * 0.5
            const dx = targetX - centerX
            const dy = targetY - centerY
            const distance = Math.hypot(dx, dy)
            const influence = Math.max(0, 1 - distance / 170)
            desiredEmphasis = influence
            if (!target.emphasisOnly && distance > 0) {
              const amount = target.depth * influence
              desiredX = target.axis === 'y' ? 0 : (dx / distance) * amount
              desiredY = target.axis === 'x' ? 0 : (dy / distance) * amount
            }
          }
          writeTarget(target, desiredX, desiredY, desiredEmphasis)
        } else if (Math.abs(target.x) > 0.05 || Math.abs(target.y) > 0.05 || target.emphasis > 0.01) {
          const resetX = target.x * 0.68
          const resetY = target.y * 0.68
          const resetEmphasis = target.emphasis * 0.68
          writeTarget(target, resetX, resetY, resetEmphasis)
          needsResetFrame = true
        } else if (target.x || target.y || target.emphasis) {
          writeTarget(target, 0, 0, 0)
        }
      })

      const ringMoving = active && (ringX !== targetX || ringY !== targetY)
      if (ringMoving || needsResetFrame) frame = requestAnimationFrame(render)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }
    scheduleRef.current = schedule

    const deactivate = () => {
      pointerState.active = false
      pointerState.passive = false
      root.dataset.active = 'false'
      wasActive = false
      schedule()
    }

    const updateAvailability = () => {
      pointerState.enabled = finePointer.matches && !reducedMotion.matches
      root.dataset.enabled = String(pointerState.enabled)
      if (!pointerState.enabled) deactivate()
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!pointerState.enabled || document.hidden || !document.hasFocus()) return deactivate()
      const eventTarget = event.target instanceof Element ? event.target : null
      const stage = eventTarget?.closest<HTMLElement>('.stage')
      const passive = Boolean(eventTarget?.closest('a, button, input, textarea, select, [contenteditable="true"], [data-pointer-passive]'))
      const stageChapter = Number(stage?.closest<HTMLElement>('.chapter')?.dataset.chapter ?? pointerState.chapter) as PointerChapter

      targetX = event.clientX
      targetY = event.clientY
      pointerState.x = targetX
      pointerState.y = targetY
      pointerState.normalizedX = targetX / Math.max(window.innerWidth, 1) * 2 - 1
      pointerState.normalizedY = targetY / Math.max(window.innerHeight, 1) * 2 - 1
      pointerState.chapter = stageChapter
      pointerState.passive = passive
      pointerState.active = Boolean(stage && !passive)
      root.dataset.active = String(pointerState.active)

      if (pointerState.active && !wasActive) {
        ringX = targetX
        ringY = targetY
      }
      wasActive = pointerState.active
      schedule()
    }

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) deactivate()
    }
    const onVisibilityChange = () => { if (document.hidden) deactivate() }

    updateAvailability()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerout', onPointerOut, { passive: true })
    window.addEventListener('blur', deactivate)
    document.addEventListener('visibilitychange', onVisibilityChange)
    finePointer.addEventListener('change', updateAvailability)
    reducedMotion.addEventListener('change', updateAvailability)

    return () => {
      cancelAnimationFrame(frame)
      frame = 0
      pointerState.active = false
      pointerState.passive = false
      pointerState.enabled = false
      root.dataset.active = 'false'
      targets.forEach((target) => writeTarget(target, 0, 0, 0))
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerout', onPointerOut)
      window.removeEventListener('blur', deactivate)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      finePointer.removeEventListener('change', updateAvailability)
      reducedMotion.removeEventListener('change', updateAvailability)
      scheduleRef.current = () => undefined
    }
  }, [])

  return (
    <div className="pointer-tracker" ref={rootRef} data-active="false" data-enabled="false" aria-hidden="true">
      <div className="pointer-tracker__core" ref={coreRef}><i /><i /></div>
      <div className="pointer-tracker__ring" ref={ringRef}><span>{labels[chapter]}</span></div>
    </div>
  )
}
