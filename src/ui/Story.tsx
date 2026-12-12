import { useEffect, useRef, useState } from 'react'
import { site, closing, type ModeId } from '../content/site'
import { hero, chapters, interlude, type Chapter, type Figure as Fig } from '../content/story'
import { media } from '../content/media'
import { stage, invalidate, smooth, useReducedMotion } from '../field/stage'
import { whenReady } from '../field/ready'
import type { Rect } from '../field/Field'
import type { SceneId } from '../content/story'
import { Figure } from './marks'
import { Prelude } from './Prelude'
import { placePrelude, stillPrelude } from './prelude-place'
import { applyMode, hrefFor, intercept, type Go } from './route'

// The story view, one scroll in three parts. The prelude runs on the dark
// ground; the seam below it is an empty band where the field settles, the
// page turns to paper, and the portrait lands in the hero; then the chapters.
// Every story section carries a slot, an empty box that marks where the field
// should draw that section's scene. The director below reads the slots on
// scroll and blends between neighbours, so layout stays in CSS: a slot is
// sticky beside the text on wide screens and scrolls inline on narrow ones.

function slotRect(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) / 2, r: 0 }
}

// Seam progress at which the ground turns. Turning back happens a little
// earlier, so a scroll that stops on the line doesn't flicker.
const TURN = 0.5
const TURN_BACK = 0.44

/**
 * Drives `stage` and the page ground from scroll, and reports the chapter
 * under the reading line (`active`) and the last chapter scrolled into
 * (`reached`).
 */
function useDirector(reduced: boolean, onChange: (active: number, reached: number) => void) {
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
    const slots = sections.map((s) => s.querySelector('.slot') ?? s)
    const heroTitle = sections[0]?.querySelector<HTMLElement>('.hero-title') ?? null
    const heads = Array.from(document.querySelectorAll<HTMLElement>('.chapter'))
    const pre = document.querySelector<HTMLElement>('.prelude')
    const preStage = pre?.querySelector<HTMLElement>('.prelude-stage') ?? null
    const seam = document.querySelector<HTMLElement>('.cohere-seam')
    const frags = pre ? Array.from(pre.querySelectorAll<HTMLElement>('.frag')) : []
    if (!sections.length) return

    const clearHeroTitle = () => {
      if (!heroTitle) return
      heroTitle.style.transform = ''
      heroTitle.style.opacity = ''
      heroTitle.style.visibility = ''
    }

    stage.active = true
    // Upload the layers the seam turns between before anyone gets there.
    void whenReady(['avatar', 'loop', 'portrait'], 'light')
    void whenReady(['portrait'], 'ink')

    let mode: ModeId | null = null
    const turn = (m: ModeId) => {
      stage.look = m === 'coherence' ? 'ink' : 'light'
      if (m !== mode) {
        mode = m
        applyMode(m)
      }
    }

    // Where the hero sits once it has been scrolled to: the scroll padding
    // that clears the mast.
    let rest = 0
    const measure = () => {
      rest = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    }
    measure()

    let raf = 0
    let last = { active: -2, reached: -2 }

    const update = () => {
      raf = 0
      const vw = innerWidth
      const vh = innerHeight
      const c = vh * 0.5

      let active = -1
      let reached = -1
      heads.forEach((h, k) => {
        const r = h.getBoundingClientRect()
        if (r.top < c) reached = k
        if (r.top < c && r.bottom > c) active = k
      })
      if (active !== last.active || reached !== last.reached) {
        last = { active, reached }
        cb.current(active, reached)
      }

      const heroTop = sections[0].getBoundingClientRect().top

      if (pre && seam && !reduced && heroTop > rest) {
        const f = placePrelude(pre, frags, vw, vh)
        const sr = seam.getBoundingClientRect()
        // 0 as the seam enters the bottom of the screen, 1 as the hero
        // comes to rest under the mast.
        const u = Math.min(1, Math.max(0, (vh - sr.top) / (sr.height + vh - rest)))
        if (u <= 0) {
          clearHeroTitle()
          if (preStage) {
            preStage.style.opacity = ''
            preStage.style.visibility = ''
          }
          stage.from = f.from
          stage.to = f.to
          stage.mix = f.mix
          stage.rectA = f.rectA
          stage.rectB = f.rectB
          stage.agitation = f.agitation
          stage.settle = 0
          turn('decoherence')
        } else {
          // Fade the last prelude line out before the unpinned stage reaches the mast.
          const op = 1 - smooth(u / 0.18)
          if (preStage) {
            preStage.style.opacity = op.toFixed(3)
            preStage.style.visibility = op <= 0.01 ? 'hidden' : ''
          }
          // On narrow screens the portrait sits under the title, so hold the
          // title at its resting position and fade it in above the portrait
          // instead of scrolling it across the face.
          if (heroTitle && vw < 960 && document.documentElement.dataset.gl !== 'off') {
            const titleOp = smooth((u - 0.58) / 0.16)
            heroTitle.style.transform = `translate3d(0, ${(rest - heroTop).toFixed(2)}px, 0)`
            heroTitle.style.opacity = titleOp.toFixed(3)
            heroTitle.style.visibility = titleOp <= 0.01 ? 'hidden' : ''
          } else {
            clearHeroTitle()
          }
          // The last line's scene gathers into the portrait where the hero's
          // slot will be at rest, and holds there while the hero rises to it.
          const k = smooth(u / 0.44)
          const target = slotRect(slots[0])
          target.y -= heroTop - rest
          stage.from = f.from
          stage.to = 'portrait'
          stage.mix = k
          stage.rectA = f.rectA
          stage.rectB = target
          stage.agitation = 0.16 * (1 - k)
          stage.settle = smooth(u / 0.46)
          turn(u >= (mode === 'coherence' ? TURN_BACK : TURN) ? 'coherence' : 'decoherence')
        }
        invalidate()
        return
      }

      clearHeroTitle()

      if (preStage) {
        preStage.style.opacity = reduced ? '' : '0'
        preStage.style.visibility = reduced ? '' : 'hidden'
      }
      turn('coherence')
      stage.settle = 0
      stage.agitation = 0

      if (pre && reduced && heroTop > c && vw >= 760) {
        // Reduced motion: the prelude is in normal flow, each line with its
        // scene beside it. Narrow screens have no room beside the lines, so
        // there the field waits at the hero's slot below.
        const still = stillPrelude(frags, vw, vh)
        stage.from = stage.to = still.scene
        stage.mix = 0
        stage.rectA = stage.rectB = still.field
        invalidate()
        return
      }

      const rects = sections.map((s) => s.getBoundingClientRect())
      let i = 0
      for (let k = 0; k < rects.length; k++) if (rects[k].top <= c) i = k
      const sec = rects[i]
      const win = Math.min(vh * 0.42, sec.height / 2)
      let from = i
      let to = i
      let mix = 0
      if (sec.bottom - c < win && i + 1 < sections.length) {
        to = i + 1
        mix = 0.5 * (1 - (sec.bottom - c) / win)
      } else if (c - sec.top < win && i > 0) {
        from = i - 1
        mix = 0.5 + 0.5 * ((c - sec.top) / win)
      }

      // A section whose slot is hidden (display: none measures zero) borrows
      // the scene and slot of the nearest visible section above it.
      const slotRects = slots.map(slotRect)
      const visible = (k: number) => {
        while (k > 0 && slotRects[k].s === 0) k--
        return k
      }
      from = visible(from)
      to = visible(to)

      stage.from = sections[from].dataset.scene as SceneId
      stage.to = sections[to].dataset.scene as SceneId
      stage.rectA = slotRects[from]
      stage.rectB = slotRects[to]
      stage.mix = reduced ? (mix < 0.5 ? 0 : 1) : smooth(mix)
      invalidate()
    }

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      queue()
    }
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', onResize)
    const ro = new ResizeObserver(queue)
    ro.observe(document.body)
    update()

    return () => {
      clearHeroTitle()
      removeEventListener('scroll', queue)
      removeEventListener('resize', onResize)
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [reduced])
}

function Slot({ fallback }: { fallback?: keyof typeof media }) {
  const m = fallback ? media[fallback] : null
  return (
    <div className="aside" aria-hidden={m ? undefined : true}>
      <div className="slot">
        {m && <img className="slot-fallback" src={m.src} alt={m.alt} width={m.w} height={m.h} />}
      </div>
    </div>
  )
}

function StoryFigure({ f }: { f: Fig }) {
  if (f.kind === 'code')
    return (
      <figure className="figure code">
        <pre>
          <code>{f.code}</code>
        </pre>
        <figcaption>{f.caption}</figcaption>
      </figure>
    )
  if (f.kind === 'readout')
    return (
      <figure className="figure readout">
        <p>
          <span>{f.from}</span>
          <span className="arrow" aria-hidden="true" />
          <span className="visually-hidden"> to </span>
          <span>{f.to}</span>
        </p>
        <figcaption>{f.caption}</figcaption>
      </figure>
    )
  const m = media[f.media]
  return <Figure {...m} caption={f.caption} link={f.link} pixel={f.pixel} frame />
}

const ordinal = (n: number) => String(n).padStart(2, '0')

function Onward({ links, go }: { links: { id: string; label: string }[]; go: Go }) {
  return (
    <p className="onward">
      {links.map((w) => (
        <a key={w.id} href={hrefFor('work', w.id)} onClick={intercept(go, 'work', w.id)}>
          {w.label}
        </a>
      ))}
    </p>
  )
}

function ChapterSection({ ch, n, go, end }: { ch: Chapter; n: number; go: Go; end?: boolean }) {
  return (
    <section className="chapter" id={ch.id} data-scene={ch.scene} aria-labelledby={`${ch.id}-t`}>
      <header className="chapter-head">
        <p className="period">
          <span className="ordinal">{ordinal(n)}</span>
          {ch.period}
        </p>
        <h2 id={`${ch.id}-t`}>{ch.title}</h2>
      </header>
      <Slot />
      <div className="prose">
        {ch.body.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
        {ch.figures?.map((f) => <StoryFigure key={f.caption} f={f} />)}
        {ch.work && <Onward links={ch.work} go={go} />}
        {end && (
          <p className="tombstone" aria-label="End of proof">
            <span aria-hidden="true" />
          </p>
        )}
      </div>
    </section>
  )
}

function Register({ active, reached }: { active: number; reached: number }) {
  return (
    <nav className="register" aria-label="Chapters">
      <ol>
        {chapters.map((ch, k) => (
          <li key={ch.id}>
            <a
              href={`#${ch.id}`}
              aria-current={k === active ? 'step' : undefined}
              data-on={k <= reached || undefined}
              aria-label={`Chapter ${k + 1}, ${ch.title}`}
            >
              {ordinal(k + 1)}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Story({ go }: { go: Go }) {
  const [state, setState] = useState({ active: -1, reached: -1 })
  const reduced = useReducedMotion()
  useDirector(reduced, (active, reached) => setState({ active, reached }))
  const last = chapters.length - 1

  return (
    <>
      <Register active={state.active} reached={state.reached} />

      <Prelude />
      {!reduced && <div className="cohere-seam" aria-hidden="true" />}

      <section className="hero" id="story" data-scene="portrait" aria-labelledby="story-t">
        <div className="hero-title">
          <h2 className="hero-display" id="story-t">
            {site.title}
          </h2>
          <p className="byline">
            {site.name}
            <span aria-hidden="true"> / </span>
            <span className="visually-hidden">, also known as </span>
            {site.handle}
          </p>
        </div>
        <Slot fallback="portrait" />
        <div className="hero-text">
          <p className="lede">{hero.lede}</p>
          <p className="lede">{hero.invite}</p>
          <p className="hero-links">
            <a href={hrefFor('work')} onClick={intercept(go, 'work')}>
              Skip to the work
            </a>
            <a href={site.cv} target="_blank" rel="noopener">
              CV
            </a>
          </p>
        </div>
      </section>

      {chapters.map((ch, k) => (
        <ChapterSection key={ch.id} ch={ch} n={k + 1} go={go} end={k === last} />
      ))}

      <section className="interlude" id={interlude.id} data-scene={interlude.scene}>
        <header className="chapter-head">
          <p className="period">{interlude.period}</p>
          <h2>{interlude.title}</h2>
        </header>
        <Slot />
        <div className="prose">
          {interlude.body.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <StoryFigure f={interlude.figure} />
          <p className="onward">
            <a href={interlude.cta.href} target="_blank" rel="noopener">
              {interlude.cta.label}
            </a>
          </p>
        </div>
      </section>

      <section className="closing" data-scene="portrait">
        <div className="prose">
          <h2>{closing.title}</h2>
          {closing.body.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <p>{closing.contact}</p>
          <ul className="contact">
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <a href={site.github}>GitHub</a>
            </li>
            <li>
              <a href={site.linkedin}>LinkedIn</a>
            </li>
            <li>
              <a href={site.cv} target="_blank" rel="noopener">
                CV (PDF)
              </a>
            </li>
          </ul>
          <p className="onward">
            <a href={hrefFor('work')} onClick={intercept(go, 'work')}>
              The work, without the story
            </a>
            <a href={hrefFor('story')} onClick={intercept(go, 'story')}>
              Back to the top
            </a>
          </p>
        </div>
        <Slot />
      </section>
    </>
  )
}
