import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AlignScene } from './components/AlignScene'
import { EvaluateScene } from './components/EvaluateScene'
import { ChapterRail, FixedIdentity, JumpGrid, TechnicalOverlay, TopActions } from './components/Interface'
import { ObserveScene } from './components/ObserveScene'
import { PointerTracker } from './components/PointerTracker'
import { TechnicalCanvas } from './components/TechnicalCanvas'
import { setupScrollAnimations } from './motion'
import type { PointerChapter } from './pointerState'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const jumpTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(null)
  const [active, setActive] = useState(0)
  const [jumping, setJumping] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const cleanup = setupScrollAnimations(root)
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.chapter'))
    const triggers = sections.map((section, index) => ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => self.isActive && setActive(index),
    }))
    const progressElement = root.querySelector<HTMLElement>('.progress')
    const progressFill = root.querySelector<HTMLElement>('.progress__fill')
    const frameReadout = root.querySelector<HTMLElement>('[data-system-frame]')
    const updateProgress = (progress: number) => {
      const percent = Math.round(progress * 100)
      if (progressFill) progressFill.style.transform = `scaleX(${progress})`
      progressElement?.setAttribute('aria-valuenow', String(percent))
      if (frameReadout) frameReadout.textContent = `FRAME ${String(Math.round(progress * 999)).padStart(3, '0')}`
    }
    const progressTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => updateProgress(self.progress),
    })
    updateProgress(progressTrigger.progress)
    return () => {
      cleanup()
      triggers.forEach((trigger) => trigger.kill())
      progressTrigger.kill()
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current)
    }
  }, [])

  const navigate = (id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    const distance = Math.abs(target.offsetTop - window.scrollY)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const showTransition = !reduced && distance > window.innerHeight * 1.5
    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current)
    setJumping(showTransition)
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    if (showTransition) jumpTimerRef.current = window.setTimeout(() => setJumping(false), 460)
  }

  return (
    <div className="app" ref={rootRef}>
      <a className="skip-link" href="#main-content">跳至主要内容</a>
      <TechnicalCanvas />
      <PointerTracker chapter={active as PointerChapter} />
      <FixedIdentity />
      <TopActions />
      <ChapterRail active={active} onNavigate={navigate} />
      <TechnicalOverlay active={active} />
      <JumpGrid visible={jumping} />
      <main id="main-content" tabIndex={-1}>
        <ObserveScene />
        <AlignScene />
        <EvaluateScene />
      </main>
    </div>
  )
}
