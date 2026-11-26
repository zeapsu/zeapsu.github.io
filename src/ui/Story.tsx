import { Fragment, useEffect, useRef, useState } from 'react'
import { site, closing } from '../content/site'
import { hero, premise, chapters, interlude, qed, BYTE, type Chapter, type Figure as Fig } from '../content/story'
import { media } from '../content/media'
import { stage, invalidate, smooth, REDUCED } from '../field/stage'
import { whenReady } from '../field/ready'
import type { Rect } from '../field/Field'
import type { SceneId } from '../content/story'
import { Figure } from './marks'
import { hrefFor, intercept, type Go } from './route'

// The story view. Every section carries a slot, an empty box that marks where
// the field should draw that section's scene. The director below reads the
// slots on scroll and blends between neighbours, so layout stays in CSS: a
// slot is sticky beside the text on wide screens and scrolls inline on
// narrow ones.

function slotRect(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) / 2, r: 0 }
}

/** Drives `stage` from scroll, and reports which answers have been reached. */
function useDirector(onMeasured: (count: number, active: number) => void) {
  const cb = useRef(onMeasured)
  cb.current = onMeasured

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
    const slots = sections.map((s) => s.querySelector('.slot') ?? s)
    const answers = Array.from(document.querySelectorAll<HTMLElement>('.chapter .answer'))
    const heads = Array.from(document.querySelectorAll<HTMLElement>('.chapter'))
    if (!sections.length) return

    stage.look = 'ink'
    stage.agitation = 0
    stage.active = true

    let intro = !REDUCED && scrollY < 40
    let introT = 0
    let raf = 0
    let last = { count: -1, active: -2 }

    const update = () => {
      raf = 0
      const vh = innerHeight
      const c = vh * 0.5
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

      if (intro && scrollY > 80) intro = false
      if (intro) {
        // Arrive: the hero's portrait gathers out of the fringes once.
        stage.from = 'wave'
        stage.to = sections[0].dataset.scene as SceneId
        stage.rectA = stage.rectB = slotRect(slots[0])
        stage.mix = introT
      } else {
        stage.from = sections[from].dataset.scene as SceneId
        stage.to = sections[to].dataset.scene as SceneId
        stage.rectA = slotRect(slots[from])
        stage.rectB = slotRect(slots[to])
        stage.mix = REDUCED ? (mix < 0.5 ? 0 : 1) : smooth(mix)
      }

      // An answer is measured once it has scrolled up into the reading area,
      // and unmeasured again if you scroll back above it.
      let count = 0
      answers.forEach((a, k) => {
        const on = REDUCED || a.getBoundingClientRect().top < vh * 0.74
        if (on) count = k + 1
        heads[k].toggleAttribute('data-measured', on)
      })
      let active = -1
      heads.forEach((h, k) => {
        const r = h.getBoundingClientRect()
        if (r.top < c && r.bottom > c) active = k
      })
      if (count !== last.count || active !== last.active) {
        last = { count, active }
        cb.current(count, active)
      }
      invalidate()
    }

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    const ro = new ResizeObserver(queue)
    ro.observe(document.body)
    update()

    let introRaf = 0
    if (intro) {
      whenReady(['wave', 'portrait'], 'ink').then(() => {
        const t0 = performance.now()
        const step = () => {
          introT = smooth((performance.now() - t0) / 3200)
          if (!intro) return
          update()
          if (introT < 1) introRaf = requestAnimationFrame(step)
          else {
            intro = false
            update()
          }
        }
        introRaf = requestAnimationFrame(step)
      })
    }

    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      ro.disconnect()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(introRaf)
      intro = false
    }
  }, [])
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

function Bit({ bit }: { bit: 0 | 1 }) {
  // Both digits are present until the answer is measured, then one remains.
  return (
    <span className="bit" aria-hidden="true">
      <span className={bit === 0 ? 'is' : 'not'}>0</span>
      <span className={bit === 1 ? 'is' : 'not'}>1</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx="50" cy="50" rx="46" ry="44" pathLength="1" />
      </svg>
    </span>
  )
}

function ChapterSection({ ch, n, go }: { ch: Chapter; n: number; go: Go }) {
  return (
    <section className="chapter" id={ch.id} data-scene={ch.scene} aria-labelledby={`${ch.id}-q`}>
      <header className="chapter-head">
        <p className="period">
          <span className="ordinal">{String(n).padStart(2, '0')}</span>
          {ch.period}
        </p>
        <h2 id={`${ch.id}-q`}>{ch.question}</h2>
      </header>
      <Slot />
      <p className="answer">
        <Bit bit={ch.bit} />
        <span className="answer-word">
          <span className="visually-hidden">Answer: {ch.bit}. </span>
          {ch.answer}
        </span>
        <span className="answer-title">{ch.title}</span>
      </p>
      <div className="prose">
        {ch.body.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
        {ch.figures?.map((f) => <StoryFigure key={f.caption} f={f} />)}
        {ch.work && (
          <p className="onward">
            <a href={hrefFor('coherence', 'work', ch.work)} onClick={intercept(go, 'coherence', 'work', ch.work)}>
              The record for this chapter
            </a>
          </p>
        )}
      </div>
    </section>
  )
}

function Register({ count, active }: { count: number; active: number }) {
  return (
    <nav className="register" aria-label="The eight questions">
      <ol>
        {chapters.map((ch, k) => {
          const on = k < count
          return (
            <li key={ch.id}>
              <a
                href={`#${ch.id}`}
                aria-current={k === active ? 'step' : undefined}
                data-on={on || undefined}
                aria-label={`Question ${k + 1}, ${ch.title}. ${on ? `Answer ${ch.bit}` : 'Not reached yet'}`}
              >
                {on ? ch.bit : '·'}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function Story({ go }: { go: Go }) {
  const [state, setState] = useState({ count: REDUCED ? chapters.length : 0, active: -1 })
  useDirector((count, active) => setState({ count, active }))
  const last = chapters.length - 1

  return (
    <>
      <Register count={state.count} active={state.active} />

      <section className="hero" data-scene="portrait">
        <div className="hero-title">
          <h1>{site.title}</h1>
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
            <a href={hrefFor('coherence', 'work')} onClick={intercept(go, 'coherence', 'work')}>
              Skip to the work
            </a>
            <a href={site.cv} target="_blank" rel="noopener">
              CV
            </a>
          </p>
        </div>
      </section>

      <section className="premise" data-scene="wave">
        <blockquote>
          <p>{premise.quote}</p>
          <footer>{premise.source}</footer>
        </blockquote>
        <Slot />
        <div className="prose">
          {premise.body.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
      </section>

      {chapters.map((ch, k) => (
        <Fragment key={ch.id}>
          {k === last && (
            <section className="interlude" id={interlude.id} data-scene={interlude.scene}>
              <header className="chapter-head">
                <p className="period">Between questions</p>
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
          )}
          <ChapterSection ch={ch} n={k + 1} go={go} />
        </Fragment>
      ))}

      <section className="qed" id={qed.id} data-scene="portrait">
        <header className="chapter-head">
          <p className="byte" aria-label={`The eight answers: ${BYTE.split('').join(' ')}`}>
            {BYTE.split('').map((b, k) => (
              <span key={k} aria-hidden="true">
                {b}
              </span>
            ))}
          </p>
          <p className="byte-reads">
            <span className="visually-hidden">which reads as the letter </span>
            <span aria-hidden="true">= </span>
            {qed.letter}
          </p>
        </header>
        <Slot fallback="portrait" />
        <div className="prose">
          {qed.body.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <p className="tombstone" aria-label="End of proof">
            <span aria-hidden="true" />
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
            <a href={hrefFor('coherence', 'work')} onClick={intercept(go, 'coherence', 'work')}>
              The work, without the story
            </a>
            <a href={hrefFor('decoherence')} onClick={intercept(go, 'decoherence')}>
              The same person, out of order
            </a>
          </p>
        </div>
        <Slot />
      </section>
    </>
  )
}
