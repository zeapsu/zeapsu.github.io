import { useEffect, useRef } from 'react'
import { site } from '../content/site'
import { fragments } from '../content/fragments'
import { media } from '../content/media'
import { useReducedMotion } from '../field/stage'
import { ITEMS, stepOf } from './prelude-place'

// The prelude: the title and six lines from the story on one pinned dark
// stage, scrolled through in depth. The next line approaches from far away,
// comes into focus, and passes. All of it is ordinary DOM text in reading
// order. The story's scroll handler places it (see prelude-place.ts); under
// reduced motion the stage is dropped and the lines sit in normal flow.

export function Prelude() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const avatar = media.avatar

  // Tabbing to the link in a far item brings that item forward.
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (reduced) {
      // Clear any inline depth-scroll styles when switching to static flow live.
      const st = el.querySelector<HTMLElement>('.prelude-stage')
      if (st) {
        st.style.opacity = ''
        st.style.visibility = ''
      }
      el.querySelectorAll<HTMLElement>('.frag').forEach((n) => {
        n.style.transform = ''
        n.style.opacity = ''
        n.style.visibility = ''
        n.style.filter = ''
        n.style.pointerEvents = ''
        n.style.zIndex = ''
      })
      return
    }
    const onFocus = (ev: FocusEvent) => {
      const nodes = Array.from(el.querySelectorAll<HTMLElement>('.frag'))
      const frag = (ev.target as HTMLElement).closest('.frag')
      const i = frag ? nodes.indexOf(frag as HTMLElement) : -1
      if (i < 0) return
      const step = stepOf(el, nodes.length, innerHeight)
      const top = el.getBoundingClientRect().top + scrollY + i * step
      if (Math.abs(scrollY - top) > step * 0.3) scrollTo({ top })
    }
    el.addEventListener('focusin', onFocus)
    return () => el.removeEventListener('focusin', onFocus)
  }, [reduced])

  return (
    <div
      className={`prelude${reduced ? ' static' : ''}`}
      ref={root}
      style={{ '--count': ITEMS.length } as React.CSSProperties}
    >
      <div className="prelude-stage">
        <header className="frag opening">
          {/* shown only when the field can't draw the figure itself */}
          <img className="deco-fallback" src={avatar.src} alt={avatar.alt} width={avatar.w} height={avatar.h} />
          <h1 className="prelude-title">{site.title}</h1>
          <p className="byline">
            {site.name}
            <span aria-hidden="true"> / </span>
            <span className="visually-hidden">, also known as </span>
            {site.handle}
          </p>
          <p className="prelude-skip">
            <a href="#story">Skip to story</a>
          </p>
        </header>
        {fragments.map((f) => (
          <div key={f.id} className={`frag ${f.tone}`} id={`f-${f.id}`}>
            <p className="frag-text">{f.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
