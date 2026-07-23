import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { applyChapterHeights, CHAPTER_BEATS } from './motionConfig'

type Timeline = ReturnType<typeof gsap.timeline>
type SmoothedProgressTrack = {
  timeline: Timeline
  trigger: ScrollTrigger | null
  current: number
  target: number
  lastUpdate: number
}

gsap.registerPlugin(CustomEase)

const PREMIUM_ENTRANCE_EASE = CustomEase.create('premiumEntrance', 'M0,0 C0.16,1 0.3,1 1,1')
const SCROLL_LERP_FACTOR = 0.1
const MAX_PROGRESS_LAG = 0.006
const IDLE_FLUSH_MS = 32
const PROGRESS_EPSILON = 0.0002

function createScrollProgressSmoother() {
  const tracks = new Set<SmoothedProgressTrack>()
  let frame = 0

  const render = (time: number) => {
    frame = 0
    let needsFrame = false

    tracks.forEach((track) => {
      const difference = track.target - track.current
      const shouldFlush = time - track.lastUpdate >= IDLE_FLUSH_MS

      if (shouldFlush || Math.abs(difference) <= PROGRESS_EPSILON) {
        track.current = track.target
      } else {
        track.current += difference * SCROLL_LERP_FACTOR
        needsFrame = true
      }

      track.timeline.progress(track.current).pause()
    })

    if (needsFrame) frame = requestAnimationFrame(render)
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }

  const bind = (timeline: Timeline, triggerElement: string) => {
    const track: SmoothedProgressTrack = {
      timeline,
      trigger: null,
      current: 0,
      target: 0,
      lastUpdate: performance.now(),
    }

    tracks.add(track)
    track.trigger = ScrollTrigger.create({
      trigger: triggerElement,
      start: 'top top',
      end: 'bottom bottom',
      onRefresh: (self) => {
        track.current = self.progress
        track.target = self.progress
        track.timeline.progress(self.progress).pause()
      },
      onUpdate: (self) => {
        track.target = self.progress
        track.lastUpdate = performance.now()

        const difference = track.target - track.current
        if (Math.abs(difference) > MAX_PROGRESS_LAG) {
          track.current = track.target - Math.sign(difference) * MAX_PROGRESS_LAG
          track.timeline.progress(track.current).pause()
        }

        schedule()
      },
    })

    track.current = track.trigger.progress
    track.target = track.trigger.progress
    timeline.progress(track.current).pause()
  }

  const destroy = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    tracks.forEach((track) => track.trigger?.kill())
    tracks.clear()
  }

  return { bind, destroy }
}

function addBeats(timeline: Timeline, beats: Record<string, number>) {
  Object.entries(beats).forEach(([label, position]) => timeline.addLabel(label, position))
}

// An empty tween is intentional: it reserves scroll distance without changing the frame.
function hold(timeline: Timeline, label: string, duration: number) {
  timeline.to({}, { duration }, label)
}

export function setupScrollAnimations(root: HTMLElement) {
  const removeChapterHeights = applyChapterHeights(root)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const scrollProgress = createScrollProgressSmoother()

  const ctx = gsap.context(() => {
    if (reduced) {
      gsap.set('.observe-init', { autoAlpha: 0 })
      gsap.set('.observe-world-blueprint, .observe-title--stroke, .observe-title--blueprint, .observe-title__guides, .observe-portrait__threshold, .observe-portrait__blueprint, .observe-portrait__structure, .observe-axis, .bird-transition, .chapter-transition-line', { autoAlpha: 0 })
      gsap.set('.observe-portrait__master, .observe-copy, .observe-title--solid, .align-title, .workflow, .record-object, .evidence-panel, .evaluation-system, .monument, .contact-portal', { clearProps: 'all' })
      return
    }

    const observe = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
    })
    addBeats(observe, CHAPTER_BEATS.observe)

    const axisPaths = Array.from(root.querySelectorAll<SVGPathElement>('.observe-axis__draw'))
    const structurePaths = Array.from(root.querySelectorAll<SVGPathElement>('.portrait-structure-draw'))
    const birdPaths = Array.from(root.querySelectorAll<SVGPathElement>('.bird-transition__draw'))
    const pathLengths = new Map<SVGPathElement, number>()
    ;[...axisPaths, ...structurePaths, ...birdPaths].forEach((path) => {
      const length = path.getTotalLength()
      pathLengths.set(path, length)
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    })

    // 00–35 / OBSERVE: the photographic sample and solid human-language title remain dominant.
    observe
      .set('.observe-portrait__master', { autoAlpha: 1 }, 'introHold')
      .set('.observe-world-blueprint, .observe-title--stroke, .observe-title--blueprint, .observe-title__guides, .observe-portrait__threshold, .observe-portrait__blueprint, .observe-portrait__structure, .observe-axis, .bird-transition', { autoAlpha: 0 }, 'introHold')
      .set('.observe-title--solid span', { yPercent: 0 }, 'introHold')
      .fromTo('.observe-copy', { autoAlpha: 0.92, y: 10 }, { autoAlpha: 1, y: 0, duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'introHold')
      .fromTo('.observe-init i', { scaleX: 0 }, { scaleX: 1, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'introHold')
      .to('.observe-init', { autoAlpha: 0, duration: 2 }, 'objectEnter+=2')
      .fromTo('.observe-portrait__master', { scale: 1.025 }, { scale: 1, duration: 18, ease: 'power1.inOut' }, 'introHold')
      .to('.observe-grid', { autoAlpha: 0.58, clipPath: 'inset(0 0 0 0)', duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'titleBuild+=7')

    // 35–70 / PARSE: measured structure and the semantic path draw while the full page becomes a blueprint field.
    observe
      .to('.observe-portrait__structure, .observe-axis', { autoAlpha: 1, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'structureScan')
      .fromTo('.portrait-scan-lines path', { scaleX: 0 }, { scaleX: 1, duration: 12, stagger: 0.8, ease: PREMIUM_ENTRANCE_EASE }, 'structureScan+=1')
      .fromTo('.portrait-structure-nodes > g', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 3, stagger: 0.65, ease: PREMIUM_ENTRANCE_EASE }, 'structureScan+=10')
      .fromTo('.observe-axis__step', { autoAlpha: 0 }, { autoAlpha: 1, duration: 3, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'structureScan+=8')

    structurePaths.forEach((path, index) => {
      const duration = Math.max(3, Math.min(11, (pathLengths.get(path) ?? 500) / 72))
      observe.to(path, { strokeDashoffset: 0, duration, ease: 'none' }, `structureScan+=${4 + index * 1.4}`)
    })
    axisPaths.forEach((path, index) => {
      const duration = Math.max(3, Math.min(18, (pathLengths.get(path) ?? 800) / 78))
      observe.to(path, { strokeDashoffset: 0, duration, ease: 'none' }, `structureScan+=${5 + index * 1.6}`)
    })

    // The portrait, page coordinates and identical title layers crossfade as one continuous state change.
    observe
      .fromTo('.observe-portrait__blueprint', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 28, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintShift')
      .to('.observe-portrait__master', { autoAlpha: 0.6, duration: 28, ease: 'power1.inOut' }, 'blueprintShift')
      .fromTo('.observe-world-blueprint', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 0.82, clipPath: 'inset(0 0% 0 0)', duration: 28, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintShift')
      .fromTo('.observe-title--stroke', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 0.82, clipPath: 'inset(0 0% 0 0)', duration: 22, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintShift+=5')
      .fromTo('.observe-title--blueprint', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 0.72, clipPath: 'inset(0 0% 0 0)', duration: 16, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintShift+=15')
      .fromTo('.observe-title__guides', { autoAlpha: 0 }, { autoAlpha: 0.55, duration: 12, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintShift+=15')
      .to('.observe-title--solid', { autoAlpha: 0.55, duration: 20, ease: 'power1.inOut' }, 'blueprintShift+=10')
      .to('.observe-portrait__structure', { autoAlpha: 0.52, duration: 16, ease: 'power1.inOut' }, 'blueprintShift+=15')

    // 48–68: thresholding is a brief analytical bridge; it never replaces the photographic sample.
    observe
      .fromTo('.observe-portrait__threshold', { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 0.24, clipPath: 'inset(0 0 0% 0)', duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'thresholdShift')
      .to('.observe-portrait__threshold', { autoAlpha: 0, duration: 8, ease: 'power2.inOut' }, 'thresholdShift+=8')
      .to('.portrait-scan-lines path', { x: 12, duration: 6, stagger: 0.35, ease: 'steps(5)' }, 'thresholdShift+=3')

    // 70–78 / CAPTURE: one selected pose enters along the measured path; this is a sample, not a carousel.
    observe
      .fromTo('.bird-transition', { autoAlpha: 0 }, { autoAlpha: 1, duration: 3, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture')
      .fromTo('.bird-transition__layer--clear', { autoAlpha: 0, xPercent: -7, scale: 0.92, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, xPercent: 0, scale: 1, clipPath: 'inset(0 0% 0 0)', duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture')
      .fromTo('.bird-transition__caption', { autoAlpha: 0 }, { autoAlpha: 1, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture+=2')
      .to('.observe-copy', { autoAlpha: 0.22, duration: 12, ease: 'power2.inOut' }, 'birdCapture')
      .to('.observe-portrait, .observe-world-blueprint', { autoAlpha: 0.12, duration: 12, ease: 'power2.inOut' }, 'birdCapture')
      .to('.bird-transition__nodes', { autoAlpha: 1, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture+=4')
      .fromTo('.bird-transition__trajectory--desktop .bird-transition__nodes > g', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 2, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture+=4')
      .fromTo('.bird-transition__trajectory--mobile .bird-transition__nodes > g', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 2, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture+=4')
      .fromTo('.bird-transition__label', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 2, stagger: 1.6, ease: PREMIUM_ENTRANCE_EASE }, 'birdCapture+=4')

    // 78–88 / TIME SLICES: the same directional movement gains measured residual poses.
    observe
      .fromTo('.bird-transition__layer--ghost-a', { autoAlpha: 0, xPercent: -5 }, { autoAlpha: 0.14, xPercent: 0, duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'birdSlices')
      .fromTo('.bird-transition__layer--ghost-b', { autoAlpha: 0, xPercent: -2.5 }, { autoAlpha: 0.2, xPercent: 0, duration: 7, ease: PREMIUM_ENTRANCE_EASE }, 'birdSlices+=1')
      .fromTo('.bird-transition__layer--threshold-main', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 0.78, clipPath: 'inset(0 0% 0 0)', duration: 10, ease: PREMIUM_ENTRANCE_EASE }, 'birdSlices')
      .to('.bird-transition__layer--clear', { autoAlpha: 0.2, xPercent: 3, scale: 0.97, duration: 10, ease: 'power2.inOut' }, 'birdSlices')

    // 86–94 / STRUCTURE: the captured sequence inherits its silhouette into a blueprint data field.
    observe
      .fromTo('.bird-transition__layer--blueprint', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'birdBlueprint')
      .to('.bird-transition__layer--threshold-main', { autoAlpha: 0.16, duration: 8, ease: 'power1.inOut' }, 'birdBlueprint')
      .to('.bird-transition__layer--ghost-a, .bird-transition__layer--ghost-b, .bird-transition__layer--clear', { autoAlpha: 0, duration: 6, ease: 'power1.inOut' }, 'birdBlueprint+=2')

    birdPaths.forEach((path) => {
      const length = pathLengths.get(path) ?? 800
      if (path.classList.contains('bird-transition__path-final')) {
        observe.to(path, { strokeDashoffset: 0, duration: 6, ease: 'none' }, 'handoff')
      } else if (path.classList.contains('bird-transition__path-guide')) {
        observe.to(path, { strokeDashoffset: 0, duration: Math.max(8, Math.min(14, length / 85)), ease: 'none' }, 'birdSlices')
      } else {
        observe.to(path, { strokeDashoffset: 0, duration: Math.max(18, Math.min(24, length / 80)), ease: 'none' }, 'birdCapture')
      }
    })

    // 70–100 / BLUEPRINT WORLD: the 60/40 face fusion remains readable while the measured axis reaches ALIGN.
    observe
      .to('.observe-axis__branch, .observe-axis__step:not(.observe-axis__step--4)', { autoAlpha: 0, duration: 4 }, 'handoff')
      .to('.bird-transition__visuals', { autoAlpha: 0.16, clipPath: 'inset(49.75% 0 49.75% 0)', duration: 6, ease: 'power3.inOut' }, 'handoff')
      .to('.bird-transition__path-main, .bird-transition__path-guide, .bird-transition__nodes, .bird-transition__label:not(.bird-transition__label--4), .bird-transition__caption', { autoAlpha: 0, duration: 4, ease: 'power2.inOut' }, 'handoff')
      .to('.bird-transition__path-final', { scaleX: 0.28, transformOrigin: 'right center', duration: 6, ease: 'power3.inOut' }, 'handoff')
      .fromTo('.chapter-transition-line', { scaleX: 0 }, { scaleX: 0.08, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'handoff')
    hold(observe, 'end-=1', 1)
    scrollProgress.bind(observe, '#observe')

    const align = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
    })
    addBeats(align, CHAPTER_BEATS.align)

    const alignmentPaths = Array.from(root.querySelectorAll<SVGPathElement>('.alignment-hand-sequence__draw'))
    const alignmentPathLengths = new Map<SVGPathElement, number>()
    alignmentPaths.forEach((path) => {
      const length = path.getTotalLength()
      alignmentPathLengths.set(path, length)
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    })

    // 00–15 / RECEIVE: the right-anchored bird data axis becomes an input line that reaches an open review hand.
    align
      .set('.alignment-hand__layer', { display: 'none', autoAlpha: 0 }, 'axisBuild')
      .set('.alignment-hand__layer--receive', { display: 'block' }, 'receiveHand')
      .fromTo('.alignment-hand-sequence', { autoAlpha: 0 }, { autoAlpha: 1, duration: 3, ease: PREMIUM_ENTRANCE_EASE }, 'receiveHand')
      .fromTo('.alignment-hand__layer--receive', { autoAlpha: 0, clipPath: 'inset(0 0 0 100%)', scale: 1.015 }, { autoAlpha: 1, clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 12, ease: PREMIUM_ENTRANCE_EASE }, 'receiveHand')
      .fromTo('.alignment-hand__caption', { autoAlpha: 0 }, { autoAlpha: 1, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'receiveHand+=4')
      .to('.align-axis', { autoAlpha: 0.18, duration: 7, ease: PREMIUM_ENTRANCE_EASE }, 'receiveHand+=8')

    alignmentPaths.filter((path) => path.classList.contains('alignment-path--input')).forEach((path) => {
      align.to(path, { strokeDashoffset: 0, duration: 15, ease: 'none' }, 'receiveHand')
    })

    // 00–14: the inherited line becomes a measured axis; indices precede content.
    align
      .fromTo('.align-axis', { scaleX: 0.08 }, { scaleX: 1, duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'axisBuild')
      .fromTo('.workflow-step', { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.8, duration: 3, ease: PREMIUM_ENTRANCE_EASE }, 'axisBuild+=4')
      .fromTo('.exploder', { autoAlpha: 0 }, { autoAlpha: 1, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'axisBuild+=5')
      .fromTo('.align-title', { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'axisBuild+=9')
    hold(align, 'objectHold', 3)

    // 15–35 / REVIEW: four semantic branches establish sample, label, human review and correction.
    align
      .to('.alignment-hand-nodes', { autoAlpha: 1, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, 'reviewBuild')
      .fromTo('.alignment-hand-map--desktop .alignment-node:not(.alignment-node--output)', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 2, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'reviewBuild+=3')
      .fromTo('.alignment-hand-map--mobile .alignment-node:not(.alignment-node--output)', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 2, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'reviewBuild+=3')
      .fromTo('.alignment-hand__label', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 2, stagger: 1.4, ease: PREMIUM_ENTRANCE_EASE }, 'reviewBuild+=3')

    alignmentPaths.filter((path) => path.classList.contains('alignment-path--branch')).forEach((path, index) => {
      const length = alignmentPathLengths.get(path) ?? 320
      align.to(path, { strokeDashoffset: 0, duration: Math.max(7, Math.min(13, length / 34)), ease: 'none' }, `reviewBuild+=${index % 4 * 1.4}`)
    })

    // 17–39: the image carries the weight while one auxiliary part moves at a time.
    align
      .to('.exploder__part--image', { x: '-18vw', y: '1vh', rotate: -3, duration: 18, ease: 'power2.inOut' }, 'explode')
      .to('.exploder__part--text', { x: '19vw', y: '-16vh', duration: 5, ease: 'power3.out' }, 'explode')
      .to('.exploder__part--tag', { x: '-22vw', y: '-20vh', duration: 4, ease: 'steps(5)' }, 'explode+=5')
      .to('.exploder__part--review', { x: '23vw', y: '15vh', duration: 7, ease: 'power1.inOut' }, 'explode+=9')
      .to('.exploder__part--meta', { x: '-12vw', y: '24vh', duration: 6, ease: 'steps(4)' }, 'explode+=14')
      .to('.align-title', { autoAlpha: 0.22, duration: 4 }, 'explode+=15')
    hold(align, 'inspectionHold', 3)

    // 35–60 / CALIBRATE: the receiving gesture inherits into the primary two-hand relation without a poster-like jump.
    align
      .set('.alignment-hand__layer--touch', { display: 'block' }, 'calibrationBuild')
      .fromTo('.alignment-hand__layer--touch', { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)', scale: 1.012 }, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 12, ease: PREMIUM_ENTRANCE_EASE }, 'calibrationBuild')
      .to('.alignment-hand__layer--receive', { autoAlpha: 0, duration: 10, ease: 'power2.inOut' }, 'calibrationBuild')
      .set('.alignment-hand__layer--receive', { display: 'none' }, 'calibrationBuild+=10')
      .fromTo('.alignment-hand__measure', { autoAlpha: 0, scaleX: 1.28 }, { autoAlpha: 1, scaleX: 1, duration: 12, ease: PREMIUM_ENTRANCE_EASE }, 'calibrationBuild+=6')

    alignmentPaths.filter((path) => path.classList.contains('alignment-path--relation') || path.classList.contains('alignment-path--correction')).forEach((path, index) => {
      const length = alignmentPathLengths.get(path) ?? 360
      align.to(path, { strokeDashoffset: 0, duration: Math.max(9, Math.min(15, length / 30)), ease: 'none' }, `calibrationBuild+=${4 + index % 2 * 2}`)
    })

    // 60–82 / STRUCTURE: the same gesture crosses material states with short overlaps and only two decoded layers in view.
    align
      .set('.alignment-hand__layer--halftone', { display: 'block' }, 'mediaHalftone')
      .fromTo('.alignment-hand__layer--halftone', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'mediaHalftone')
      .to('.alignment-hand__layer--touch', { autoAlpha: 0, duration: 6, ease: 'power1.inOut' }, 'mediaHalftone')
      .set('.alignment-hand__layer--touch', { display: 'none' }, 'mediaHalftone+=6')
      .set('.alignment-hand__layer--keypoints', { display: 'block' }, 'mediaKeypoints')
      .fromTo('.alignment-hand__layer--keypoints', { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'mediaKeypoints')
      .to('.alignment-hand__layer--halftone', { autoAlpha: 0, duration: 6, ease: 'power1.inOut' }, 'mediaKeypoints')
      .set('.alignment-hand__layer--halftone', { display: 'none' }, 'mediaKeypoints+=6')
      .set('.alignment-hand__layer--wireframe', { display: 'block' }, 'mediaWireframe')
      .fromTo('.alignment-hand__layer--wireframe', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'mediaWireframe')
      .to('.alignment-hand__layer--keypoints', { autoAlpha: 0, duration: 6, ease: 'power1.inOut' }, 'mediaWireframe')
      .set('.alignment-hand__layer--keypoints', { display: 'none' }, 'mediaWireframe+=6')
      .set('.alignment-hand__layer--blueprint', { display: 'block' }, 'mediaBlueprint')
      .fromTo('.alignment-hand__layer--blueprint', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'mediaBlueprint')
      .to('.alignment-hand__layer--wireframe', { autoAlpha: 0, duration: 6, ease: 'power1.inOut' }, 'mediaBlueprint')
      .set('.alignment-hand__layer--wireframe', { display: 'none' }, 'mediaBlueprint+=6')

    // 42–45: only the luminance inversion is fast.
    align
      .to('.align-stage', { backgroundColor: '#dce3e8', color: '#050505', duration: 1.2, ease: 'steps(2)' }, 'invert')
      .to('.exploder', { autoAlpha: 0, duration: 1.2 }, 'invert')
      .to('.workflow-step', { color: '#050505', duration: 1.2 }, 'invert')
      .to('.workflow-step i', { backgroundColor: '#050505', duration: 1.2 }, 'invert')

    // 45–72: the blueprint generates continuously after the hard switch.
    align
      .fromTo('.blueprint-field', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 11, ease: PREMIUM_ENTRANCE_EASE }, 'blueprintBuild')
      .to('.blueprint-field .flow-main', { strokeDashoffset: 0, duration: 16, ease: 'power1.inOut' }, 'blueprintBuild+=5')
      .fromTo('.pass--1', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: 'steps(3)' }, 'reviewMarks')
      .fromTo('.fault', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: 'steps(3)' }, 'reviewMarks+=2.5')
      .fromTo('.pass--2', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: 'steps(3)' }, 'reviewMarks+=5.5')
    hold(align, 'blueprintHold', 2)

    // 82–100 / VALIDATE: review branches converge into a corrected waveform aimed at the EVALUATE center.
    align
      .fromTo('.alignment-hand__pass', { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: 3, ease: 'steps(3)' }, 'validated')
      .to('.alignment-hand__measure', { autoAlpha: 0, duration: 3, ease: 'power2.inOut' }, 'validated+=2')
      .to('.alignment-path--branch, .alignment-path--relation, .alignment-path--correction, .alignment-hand__label', { autoAlpha: 0, duration: 4, ease: 'power2.inOut' }, 'validated')
      .fromTo('.alignment-node--output', { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, 'validated+=3')
      .to('.alignment-hand__layer--blueprint', { autoAlpha: 0.32, duration: 8, ease: 'power2.inOut' }, 'validated+=1')

    alignmentPaths.filter((path) => path.classList.contains('alignment-path--output')).forEach((path) => {
      align.to(path, { strokeDashoffset: 0, duration: 8, ease: 'none' }, 'validated')
    })

    // 75–89: a reviewed record assembles first; evidence follows and completes it.
    align
      .fromTo('.record-object', { autoAlpha: 0, y: 35 }, { autoAlpha: 1, y: 0, duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'reassemble')
      .fromTo('.evidence-panel', { autoAlpha: 0, x: 36 }, { autoAlpha: 1, x: 0, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'reassemble+=2')
      .to('.workflow, .blueprint-field, .align-title', { autoAlpha: 0, duration: 3 }, 'reassemble+=4')
    hold(align, 'resultHold', 2)

    // 93–98: reviewed data becomes the evaluation halo; 98–100 holds the shared outline.
    align
      .to('.record-object, .evidence-panel', { autoAlpha: 0, scale: 0.92, duration: 1.5 }, 'handoff')
      .to('.alignment-hand__media, .alignment-hand__pass, .alignment-hand__caption', { autoAlpha: 0, duration: 4, ease: 'power2.inOut' }, 'handoff')
      .to('.alignment-path--output, .alignment-node--output', { autoAlpha: 0.58, duration: 4, ease: 'power2.inOut' }, 'handoff')
      .to('.align-stage', { backgroundColor: '#050505', color: '#f2f1ec', duration: 1, ease: 'steps(2)' }, 'handoff+=0.8')
      .fromTo('.evaluation-ring--handoff', { autoAlpha: 0, scale: 0.42, rotate: -18 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'handoff')
    hold(align, 'end-=2', 2)
    scrollProgress.bind(align, '#align')

    const evaluate = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
    })
    addBeats(evaluate, CHAPTER_BEATS.evaluate)

    const evaluationPaths = Array.from(root.querySelectorAll<SVGPathElement>('.evaluation-pipeline__draw'))
    const evaluationPathLengths = new Map<SVGPathElement, number>()
    evaluationPaths.forEach((path) => {
      const length = path.getTotalLength()
      evaluationPathLengths.set(path, length)
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    })
    gsap.set('.evaluation-case', { display: 'none', autoAlpha: 0 })
    gsap.set('.evaluation-case__media--corrected', { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' })

    // 00–25 / MODEL OUTPUT: receive ALIGN's centered axis and establish the system result.
    evaluate
      .fromTo('.evaluation-system', { autoAlpha: 0.58 }, { autoAlpha: 1, duration: 8, ease: PREMIUM_ENTRANCE_EASE }, 'haloEnter')
      .fromTo('.evaluation-ring--main', { scale: 1, rotate: 0 }, { scale: 1, rotate: 14, duration: 20, ease: 'power1.inOut' }, 'haloEnter')
      .fromTo('.model-output', { autoAlpha: 0 }, { autoAlpha: 1, duration: 5, ease: PREMIUM_ENTRANCE_EASE }, 'systemBuild')
      .fromTo('.dimension', { autoAlpha: 0 }, { autoAlpha: 1, stagger: 1.2, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'systemBuild+=4')
      .to('.dimension--1', { x: '-28vw', y: '-18vh', duration: 10, ease: 'power2.inOut' }, 'expand')
      .to('.dimension--2', { x: '27vw', y: '-18vh', duration: 10, ease: 'power2.inOut' }, 'expand')
      .to('.dimension--3', { x: '-34vw', y: '12vh', duration: 9, ease: 'power2.inOut' }, 'expand+=2')
      .to('.dimension--4', { x: '33vw', y: '12vh', duration: 9, ease: 'power2.inOut' }, 'expand+=2')
      .to('.dimension--5', { y: '31vh', duration: 8, ease: 'power2.inOut' }, 'expand+=4')
    hold(evaluate, 'systemHold', 3)

    const inputPaths = evaluationPaths.filter((path) => path.classList.contains('evaluation-pipeline__draw--input'))
    const detectPaths = evaluationPaths.filter((path) => path.classList.contains('evaluation-pipeline__draw--detect'))
    const revisionPaths = evaluationPaths.filter((path) => path.classList.contains('evaluation-pipeline__draw--revision'))
    const loopPaths = evaluationPaths.filter((path) => path.classList.contains('evaluation-pipeline__draw--loop'))
    const drawPaths = (paths: SVGPathElement[], duration: number, position: string) => {
      paths.forEach((path) => evaluate.to(path, { strokeDashoffset: 0, duration, ease: 'none' }, position))
    }

    evaluate
      .fromTo('.evaluation-pipeline', { autoAlpha: 0 }, { autoAlpha: 1, duration: 3, ease: PREMIUM_ENTRANCE_EASE }, 'detectStart-=3')
      .to('.evaluation-system', { autoAlpha: 0.12, scale: 0.9, duration: 5, ease: 'power2.inOut' }, 'detectStart')
    drawPaths(inputPaths, 5, 'detectStart-=5')
    drawPaths(detectPaths, 25, 'detectStart')

    // 25–50 / HUMAN REVIEW: one inherited sample is inspected at a time on the same stage.
    const evaluationCaseIds = ['face', 'bird', 'hand', 'modal'] as const
    const detectionSpan = (CHAPTER_BEATS.evaluate.correctionStart - CHAPTER_BEATS.evaluate.detectStart) / evaluationCaseIds.length
    evaluationCaseIds.forEach((id, index) => {
      const label = `detect-${id}`
      const position = CHAPTER_BEATS.evaluate.detectStart + index * detectionSpan
      const current = `.evaluation-case--${id}`
      const previous = index > 0 ? `.evaluation-case--${evaluationCaseIds[index - 1]}` : null
      evaluate.addLabel(label, position)
      if (previous) {
        evaluate.to(previous, { autoAlpha: 0, duration: 1, ease: 'power1.inOut' }, label)
        evaluate.set(previous, { display: 'none' }, `${label}+=1.02`)
      }
      evaluate
        .set(current, { display: 'block' }, label)
        .fromTo(current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8, ease: PREMIUM_ENTRANCE_EASE }, label)
        .fromTo(`${current} .evaluation-case__title`, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, label)
        .fromTo(`${current} .evaluation-deviation__error`, { strokeDashoffset: 70, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, duration: 3.5, ease: 'power2.inOut' }, `${label}+=1`)
        .fromTo(`${current} .evaluation-deviation__nodes circle`, { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, stagger: 0.32, duration: 1.2, ease: PREMIUM_ENTRANCE_EASE }, `${label}+=2`)
        .to('.evaluation-pipeline__rail span', { autoAlpha: 0.3, borderColor: '#4f5357', duration: 0.4 }, label)
        .to(`[data-case-rail="${id}"]`, { autoAlpha: 1, borderColor: '#2457ff', color: '#f2f1ec', duration: 0.5 }, label)
    })
    evaluate.fromTo('.evaluation-pipeline__review-state', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 3, ease: PREMIUM_ENTRANCE_EASE }, 'detectStart+=2')

    // 50–75 / REVISION: the same four structures are corrected; no unrelated case is introduced.
    drawPaths(revisionPaths, 25, 'correctionStart')
    const correctionSpan = (CHAPTER_BEATS.evaluate.reEvaluate - CHAPTER_BEATS.evaluate.correctionStart) / evaluationCaseIds.length
    evaluationCaseIds.forEach((id, index) => {
      const label = `correct-${id}`
      const position = CHAPTER_BEATS.evaluate.correctionStart + index * correctionSpan
      const current = `.evaluation-case--${id}`
      const previous = index === 0 ? '.evaluation-case--modal' : `.evaluation-case--${evaluationCaseIds[index - 1]}`
      evaluate.addLabel(label, position)
      evaluate
        .to(previous, { autoAlpha: 0, duration: 1, ease: 'power1.inOut' }, label)
        .set(previous, { display: 'none' }, `${label}+=1.02`)
        .set(current, { display: 'block' }, label)
        .fromTo(current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8, ease: PREMIUM_ENTRANCE_EASE }, label)
        .set(`${current} .evaluation-case__media--corrected`, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, label)
        .to(`${current} .evaluation-case__media--input`, { autoAlpha: 0.32, xPercent: -2, duration: 4.5, ease: 'power2.inOut' }, `${label}+=0.6`)
        .to(`${current} .evaluation-deviation:not(.is-corrected)`, { autoAlpha: 0.28, duration: 3.5, ease: 'power2.inOut' }, `${label}+=0.8`)
        .to(`${current} .evaluation-case__media--corrected`, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 4.8, ease: 'power3.inOut' }, `${label}+=0.7`)
        .fromTo(`${current} .evaluation-deviation.is-corrected .evaluation-deviation__nodes circle`, { autoAlpha: 0, scale: 0, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, stagger: 0.3, duration: 1.1, ease: PREMIUM_ENTRANCE_EASE }, `${label}+=3.1`)
        .to('.evaluation-pipeline__rail span', { autoAlpha: 0.3, borderColor: '#4f5357', duration: 0.4 }, label)
        .to(`[data-case-rail="${id}"]`, { autoAlpha: 1, borderColor: '#2457ff', color: '#f2f1ec', duration: 0.5 }, label)
    })

    // 75–82 / RE-EVALUATION: the revised output returns to the shared center and validates once.
    drawPaths(loopPaths, 7, 'reEvaluate')
    evaluate
      .to('.evaluation-pipeline__review-state, .evaluation-pipeline__phase, .evaluation-pipeline__rail', { autoAlpha: 0, duration: 3 }, 'reEvaluate')
      .to('.evaluation-case--modal', { autoAlpha: 0.22, duration: 7, ease: 'power2.inOut' }, 'reEvaluate')
      .fromTo('.evaluation-pipeline__pass', { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, 'pass')

    // 82–100: preserve the existing conclusion and CTA after the quality-control loop resolves.
    evaluate
      .to('.evaluation-system, .evaluation-pipeline', { autoAlpha: 0, duration: 2.5 }, 'dismantle')
      .fromTo('.monument', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.5, ease: PREMIUM_ENTRANCE_EASE }, 'monumentBuild')
      .fromTo('.monument__slab--1', { x: '-18vw' }, { x: 0, duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'monumentBuild')
      .fromTo('.monument__slab--2', { x: '18vw' }, { x: 0, duration: 6, ease: PREMIUM_ENTRANCE_EASE }, 'monumentBuild')
      .fromTo('.monument__title h2 span', { yPercent: 110 }, { yPercent: 0, stagger: 0.8, duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'titleBuild')
      .fromTo('.monument__title p, .monument__title b, .monument__code', { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.4, duration: 2, ease: PREMIUM_ENTRANCE_EASE }, 'titleBuild+=3')
    hold(evaluate, 'monumentHold', 4)

    evaluate
      .to('.monument__slab--1', { x: '-36vw', duration: 5, ease: 'power3.inOut' }, 'portalOpen')
      .to('.monument__slab--2', { x: '36vw', duration: 5, ease: 'power3.inOut' }, 'portalOpen')
      .to('.monument__title', { autoAlpha: 0, duration: 3 }, 'portalOpen')
      .fromTo('.contact-portal', { autoAlpha: 0, clipPath: 'inset(0 49% 0 49%)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0%)', duration: 4, ease: PREMIUM_ENTRANCE_EASE }, 'contactBuild')
      .fromTo('.contact-actions > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.4, duration: 1.5, ease: PREMIUM_ENTRANCE_EASE }, 'ctaBuild')
    hold(evaluate, 'finalHold', 1)
    scrollProgress.bind(evaluate, '#evaluate')
  }, root)

  ScrollTrigger.refresh()
  return () => {
    scrollProgress.destroy()
    ctx.revert()
    removeChapterHeights()
  }
}
