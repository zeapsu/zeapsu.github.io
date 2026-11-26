// What the field should be showing right now. The views write this from
// their scroll handlers and the canvas reads it every frame, so React state
// stays out of the render loop.
import type { SceneId } from '../content/story'
import type { Look } from './scenes'
import type { Rect } from './Field'

export interface Stage {
  look: Look
  from: SceneId
  to: SceneId
  mix: number
  rectA: Rect
  rectB: Rect
  /** 0 calm .. 1 restless, on top of what scroll speed adds */
  agitation: number
  /** false parks the field (work view, plain view) */
  active: boolean
}

const still: Rect = { x: 0, y: 0, s: 1, r: 0 }

export const stage: Stage = {
  look: 'ink',
  from: 'wave',
  to: 'wave',
  mix: 0,
  rectA: still,
  rectB: still,
  agitation: 0,
  active: false,
}

type Listener = () => void
const listeners = new Set<Listener>()

/** Call after writing to `stage`; under reduced motion this is what redraws. */
export function invalidate() {
  listeners.forEach((l) => l())
}

export function onInvalidate(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const REDUCED =
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}
