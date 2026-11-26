// Lets a view wait for the field before it starts an entrance. Kept apart
// from FieldCanvas.tsx so that file exports only its component.
import type { SceneId } from '../content/story'
import type { Field } from './Field'
import { layerFor, type Look } from './scenes'

let current: Field | null = null

/** Called by the canvas when it creates its field. */
export function setField(f: Field) {
  current = f
}

/** Called on teardown. A remount may already have registered its own field. */
export function releaseField(f: Field) {
  if (current === f) current = null
}

/** Resolves once the layers for these scenes are on the GPU (or right away
 *  when there is no field), so an entrance never animates toward nothing. */
export function whenReady(scenes: SceneId[], look: Look): Promise<void> {
  return new Promise((resolve) => {
    const started = performance.now()
    const tick = () => {
      const f = current
      if (!f) return resolve()
      const idx = scenes.map((s) => layerFor(s, look))
      idx.forEach((i) => f.ensure(i))
      if (idx.every((i) => f.has(i)) || performance.now() - started > 4000) resolve()
      else requestAnimationFrame(tick)
    }
    tick()
  })
}
