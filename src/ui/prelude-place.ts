// Placement for the prelude: where each line and its scene sit for the
// current scroll position. Kept apart from Prelude.tsx so that file exports
// only its component.
import { fragments } from '../content/fragments'
import type { SceneId } from '../content/story'
import { smooth } from '../field/stage'
import type { Rect } from '../field/Field'

interface Item {
  scene: SceneId
  at: [number, number, number]
}

export const ITEMS: Item[] = [{ scene: 'avatar', at: [-0.2, 0, 0] }, ...fragments.map((f) => ({ scene: f.scene, at: f.at }))]

// An item is laid out one of two ways on a wide screen. Most sit to one side
// with the field across from them; an item with no sideways offset is stacked,
// field above and text below. Narrow screens always stack.
function layout(it: Item, vw: number, vh: number): { text: [number, number]; field: Rect } {
  const [ax, ay, rot] = it.at
  const face = it.scene === 'avatar' || it.scene === 'portrait'
  if (vw < 760)
    return {
      text: [ax * vw * 0.12, vh * 0.2],
      field: { x: vw * 0.5, y: vh * 0.28, s: Math.min(vw * 0.42, vh * 0.19) * (face ? 1.12 : 1), r: rot * -0.012 },
    }
  if (Math.abs(ax) < 0.06)
    return {
      text: [ax * vw, vh * 0.27],
      field: { x: vw * 0.5, y: vh * 0.35, s: Math.min(vw * 0.24, vh * 0.25) * (face ? 1.15 : 1), r: rot * -0.014 },
    }
  const side = ax < 0 ? -1 : 1
  return {
    text: [side * Math.max(Math.abs(ax), 0.18) * vw, ay * vh],
    field: {
      x: vw * (0.5 - side * 0.25),
      y: vh * (0.52 - ay * 0.4),
      s: Math.min(vw * 0.19, vh * 0.33) * (face ? 1.16 : 1),
      r: rot * -0.014,
    },
  }
}

export interface PreludeFrame {
  from: SceneId
  to: SceneId
  mix: number
  rectA: Rect
  rectB: Rect
  agitation: number
}

export const stepOf = (el: HTMLElement, n: number, vh: number) => (el.offsetHeight > vh ? (el.offsetHeight - vh) / (n - 1) : vh)

/** Moves the prelude's items for the current scroll position and returns what
 *  the field should draw. Past the end of the runway the last line stays in
 *  focus and its stage scrolls away with the page. */
export function placePrelude(el: HTMLElement, nodes: HTMLElement[], vw: number, vh: number): PreludeFrame {
  const n = nodes.length
  const step = stepOf(el, n, vh)
  const p = Math.min(n - 1, Math.max(0, -el.getBoundingClientRect().top / step))
  const i0 = Math.min(n - 1, Math.floor(p))
  // Hold each line in focus for most of its step, then move on.
  const e = smooth((p - i0 - 0.34) / 0.42)
  const peff = i0 + e

  const places = ITEMS.map((it) => layout(it, vw, vh))
  nodes.forEach((node, i) => {
    const d = i - peff
    const rot = ITEMS[i].at[2]
    let scale: number
    let opacity: number
    if (d >= 0) {
      // approaching: small and faint until it is nearly here
      scale = 1 / (1 + d * 1.15)
      opacity = Math.max(0, 1 - d * 0.86) ** 1.6
    } else {
      // passing: it swells past the viewer and is gone
      scale = 1 + -d * 2.4
      opacity = Math.max(0, 1 + d * 2.6)
    }
    const [tx, ty] = places[i].text
    const near = Math.abs(d)
    node.style.transform = `translate3d(calc(-50% + ${(tx * scale).toFixed(1)}px), calc(-50% + ${(ty * scale).toFixed(1)}px), 0) scale(${scale.toFixed(4)}) rotate(${(rot * (1 + near)).toFixed(2)}deg)`
    node.style.opacity = opacity.toFixed(3)
    node.style.visibility = opacity <= 0.01 ? 'hidden' : ''
    node.style.setProperty('--ghost', `${Math.min(18, near * 16).toFixed(1)}px`)
    node.style.filter = near > 0.04 && opacity > 0 ? `blur(${Math.min(7, near * 5).toFixed(1)}px)` : 'none'
    node.style.pointerEvents = near < 0.3 ? 'auto' : 'none'
    node.style.zIndex = String(100 - Math.round(near * 10))
  })

  const j = Math.min(n - 1, i0 + 1)
  return {
    from: ITEMS[i0].scene,
    to: ITEMS[j].scene,
    mix: e,
    rectA: places[i0].field,
    rectB: places[j].field,
    agitation: 0.16 + Math.sin(Math.PI * e) * 0.5,
  }
}

/** Under reduced motion: the scene of whichever line is mid-screen, beside it. */
export function stillPrelude(nodes: HTMLElement[], vw: number, vh: number): { scene: SceneId; field: Rect } {
  let best = 0
  let bestD = Infinity
  nodes.forEach((node, i) => {
    const r = node.getBoundingClientRect()
    const d = Math.abs(r.top + r.height / 2 - vh / 2)
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return { scene: ITEMS[best].scene, field: layout({ ...ITEMS[best], at: [-0.2, 0, 0] }, vw, vh).field }
}
