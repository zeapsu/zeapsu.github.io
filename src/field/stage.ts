// What the field should be showing right now. The views write this from
// their scroll handlers and the canvas reads it every frame, so React state
// stays out of the render loop.
import { useSyncExternalStore } from 'react'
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
  /** 0 .. 1 settles the light look before it turns to ink: no colour split,
   *  short trails, faint fringes, and scroll speed no longer stirs it */
  settle: number
  /** false parks the field (work view, plain view) */
  active: boolean
}

const still: Rect = { x: 0, y: 0, s: 1, r: 0 }

export const stage: Stage = {
  // index.html has already put the page on its starting ground
  look: typeof document !== 'undefined' && document.documentElement.dataset.mode === 'decoherence' ? 'light' : 'ink',
  from: 'wave',
  to: 'wave',
  mix: 0,
  rectA: still,
  rectB: still,
  agitation: 0,
  settle: 0,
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

const reducedMq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null

export function isReduced() {
  return reducedMq?.matches ?? false
}

export function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      if (!reducedMq) return () => {}
      reducedMq.addEventListener('change', onChange)
      return () => reducedMq.removeEventListener('change', onChange)
    },
    isReduced,
    () => false,
  )
}

export const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}
