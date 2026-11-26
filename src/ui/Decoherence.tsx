import { useEffect, useRef } from 'react'
import { intro, fragments, outro, type Fragment as Frag } from '../content/fragments'
import { chapters, interlude, type SceneId } from '../content/story'
import { media } from '../content/media'
import { stage, invalidate, smooth, REDUCED } from '../field/stage'
import type { Rect } from '../field/Field'
import { hrefFor, intercept, type Go } from './route'

// The second mode. The fragments sit on one pinned stage and scrolling moves
// through them in depth: the next fragment approaches from far away, comes
// into focus, and passes. All of it is ordinary DOM text in reading order.
// Under reduced motion the stage is dropped and the same fragments are laid
// out in normal flow, fully formed.

interface Item {
  scene: SceneId
  at: [number, number, number]
}

const ITEMS: Item[] = [
  { scene: 'avatar', at: [-0.2, 0, 0] },
  ...fragments.map((f) => ({ scene: f.scene, at: f.at })),
  { scene: 'portrait', at: [-0.2, 0.02, 0] },
]

const titles = new Map<string, string>([
  ...chapters.map((c) => [c.id, c.title] as [string, string]),
  [interlude.id, interlude.title],
])

// An item is laid out one of two ways on a wide screen. Most sit to one side
// with the field across from them; an item with no sideways offset is stacked,
// field above and text below. Narrow screens always stack.
function layout(it: Item, vw: number, vh: number): { text: [number, number]; field: Rect } {
  const [ax, ay, rot] = it.at
  const face = it.scene === 'avatar' || it.scene === 'portrait' || it.scene === 'mirror'
  if (vw < 760)
    return {
      text: [ax * vw * 0.12, vh * 0.2],
      field: { x: vw * 0.5, y: vh * 0.28, s: Math.min(vw * 0.42, vh * 0.19) * (face ? 1.12 : 1), r: rot * -0.012 },
    }
  if (Math.abs(ax) < 0.06)
    return {
      text: [ax * vw, vh * 0.27],
      field: {
        x: vw * 0.5,
        y: vh * 0.35,
        s: Math.min(vw * 0.24, vh * 0.25) * (it.scene === 'mirror' ? 1.5 : face ? 1.15 : 1),
        r: rot * -0.014,
      },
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

function useDepthScroll(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('.frag'))
    stage.look = 'light'
    stage.active = true
    let raf = 0

    const update = () => {
      raf = 0
      const vw = innerWidth
      const vh = innerHeight
      if (REDUCED) {
        // Static layout: show the scene of whichever fragment is mid-screen.
        let best = 0
        let bestD = Infinity
        nodes.forEach((n, i) => {
          const r = n.getBoundingClientRect()
          const d = Math.abs(r.top + r.height / 2 - vh / 2)
          if (d < bestD) {
            bestD = d
            best = i
          }
        })
        stage.from = stage.to = ITEMS[best].scene
        stage.mix = 0
        stage.rectA = stage.rectB = layout({ ...ITEMS[best], at: [-0.2, 0, 0] }, vw, vh).field
        stage.agitation = 0
        invalidate()
        return
      }

      const step = el.offsetHeight > vh ? (el.offsetHeight - vh) / (nodes.length - 1) : vh
      const p = Math.min(nodes.length - 1, Math.max(0, -el.getBoundingClientRect().top / step))
      const i0 = Math.min(nodes.length - 1, Math.floor(p))
      // Hold each fragment in focus for most of its step, then move on.
      const e = smooth((p - i0 - 0.34) / 0.42)
      const peff = i0 + e

      const places = ITEMS.map((it) => layout(it, vw, vh))
      nodes.forEach((n, i) => {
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
        n.style.transform = `translate3d(calc(-50% + ${(tx * scale).toFixed(1)}px), calc(-50% + ${(ty * scale).toFixed(1)}px), 0) scale(${scale.toFixed(4)}) rotate(${(rot * (1 + near)).toFixed(2)}deg)`
        n.style.opacity = opacity.toFixed(3)
        n.style.setProperty('--ghost', `${Math.min(18, near * 16).toFixed(1)}px`)
        n.style.filter = near > 0.04 && opacity > 0 ? `blur(${Math.min(7, near * 5).toFixed(1)}px)` : 'none'
        n.style.pointerEvents = near < 0.3 ? 'auto' : 'none'
        n.style.zIndex = String(100 - Math.round(near * 10))
        n.toggleAttribute('data-focus', near < 0.3)
      })

      const a = ITEMS[i0]
      const b = ITEMS[Math.min(nodes.length - 1, i0 + 1)]
      stage.from = a.scene
      stage.to = b.scene
      stage.mix = e
      stage.rectA = places[i0].field
      stage.rectB = places[Math.min(nodes.length - 1, i0 + 1)].field
      stage.agitation = 0.16 + Math.sin(Math.PI * e) * 0.5
      invalidate()
    }

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    // Tabbing to a link inside a far fragment brings that fragment forward.
    const onFocus = (ev: FocusEvent) => {
      if (REDUCED) return
      const frag = (ev.target as HTMLElement).closest('.frag')
      const i = frag ? nodes.indexOf(frag as HTMLElement) : -1
      if (i < 0) return
      const step = (el.offsetHeight - innerHeight) / (nodes.length - 1)
      const top = el.getBoundingClientRect().top + scrollY + i * step
      if (Math.abs(scrollY - top) > step * 0.3) scrollTo({ top })
    }
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    el.addEventListener('focusin', onFocus)
    update()
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      el.removeEventListener('focusin', onFocus)
      cancelAnimationFrame(raf)
    }
  }, [root])
}

function FragmentView({ f, go }: { f: Frag; go: Go }) {
  const title = f.from ? titles.get(f.from) : null
  return (
    <article className={`frag ${f.tone}`} id={`f-${f.id}`}>
      <p className="frag-text">{f.text}</p>
      {f.note && <p className="frag-note">{f.note}</p>}
      {f.from && title && (
        <a className="frag-from" href={hrefFor('coherence', 'story', f.from)} onClick={intercept(go, 'coherence', 'story', f.from)}>
          In order: {title}
        </a>
      )}
    </article>
  )
}

export function Decoherence({ go }: { go: Go }) {
  const root = useRef<HTMLDivElement>(null)
  useDepthScroll(root)
  const avatar = media.avatar

  return (
    <div
      className={`deco${REDUCED ? ' static' : ''}`}
      ref={root}
      style={{ '--count': ITEMS.length } as React.CSSProperties}
    >
      <div className="deco-stage">
        <article className="frag opening">
          {/* shown only when the field can't draw the figure itself */}
          <img className="deco-fallback" src={avatar.src} alt={avatar.alt} width={avatar.w} height={avatar.h} />
          <h1>{intro.title}</h1>
          <p className="frag-note">{intro.body}</p>
          <p className="frag-note">{intro.hint}</p>
        </article>
        {fragments.map((f) => (
          <FragmentView key={f.id} f={f} go={go} />
        ))}
        <article className="frag ending">
          <p className="frag-text code-line">{outro.code}</p>
          <p className="frag-note">{outro.body}</p>
          <a className="cohere" href={hrefFor('coherence')} onClick={intercept(go, 'coherence')}>
            {outro.cta}
          </a>
        </article>
      </div>
    </div>
  )
}
