export const SCROLL_RHYTHM = {
  chapterHeightVh: {
    desktop: { observe: 300, align: 340, evaluate: 325 },
    mobile: { observe: 270, align: 305, evaluate: 295 },
  },
  scrub: true,
} as const

export const CHAPTER_BEATS = {
  observe: {
    introHold: 0,
    objectEnter: 2,
    titleBuild: 12,
    structureScan: 32,
    blueprintShift: 40,
    thresholdShift: 52,
    birdCapture: 70,
    birdSlices: 78,
    birdBlueprint: 86,
    handoff: 94,
    end: 100,
  },
  align: {
    axisBuild: 0,
    receiveHand: 0,
    objectHold: 12,
    reviewBuild: 15,
    explode: 18,
    inspectionHold: 36,
    calibrationBuild: 39,
    blueprintBuild: 60,
    mediaHalftone: 60,
    mediaKeypoints: 65,
    mediaWireframe: 70,
    reviewMarks: 78,
    invert: 76,
    mediaBlueprint: 76,
    blueprintHold: 84,
    validated: 86,
    reassemble: 88,
    resultHold: 94,
    handoff: 96,
    end: 100,
  },
  evaluate: {
    haloEnter: 0,
    systemBuild: 5,
    expand: 10,
    systemHold: 22,
    detectStart: 25,
    correctionStart: 50,
    reEvaluate: 75,
    pass: 78,
    dismantle: 80,
    monumentBuild: 80,
    titleBuild: 82,
    monumentHold: 88,
    portalOpen: 92,
    contactBuild: 93,
    ctaBuild: 97,
    finalHold: 99,
    end: 100,
  },
} as const

export function applyChapterHeights(root: HTMLElement) {
  const { desktop, mobile } = SCROLL_RHYTHM.chapterHeightVh
  const values: Record<string, string> = {
    '--observe-scroll-desktop': `${desktop.observe}vh`,
    '--align-scroll-desktop': `${desktop.align}vh`,
    '--evaluate-scroll-desktop': `${desktop.evaluate}vh`,
    '--observe-scroll-mobile': `${mobile.observe}vh`,
    '--align-scroll-mobile': `${mobile.align}vh`,
    '--evaluate-scroll-mobile': `${mobile.evaluate}vh`,
  }

  Object.entries(values).forEach(([property, value]) => root.style.setProperty(property, value))
  return () => Object.keys(values).forEach((property) => root.style.removeProperty(property))
}

export function currentScrub() {
  return true
}
