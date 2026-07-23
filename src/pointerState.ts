export type PointerChapter = 0 | 1 | 2

export type PointerState = {
  x: number
  y: number
  normalizedX: number
  normalizedY: number
  active: boolean
  passive: boolean
  enabled: boolean
  chapter: PointerChapter
}

export const POINTER_MEDIA_QUERY = '(hover: hover) and (pointer: fine)'
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// Mutable by design: high-frequency pointer data is shared without React renders.
export const pointerState: PointerState = {
  x: 0,
  y: 0,
  normalizedX: 0,
  normalizedY: 0,
  active: false,
  passive: false,
  enabled: false,
  chapter: 0,
}
