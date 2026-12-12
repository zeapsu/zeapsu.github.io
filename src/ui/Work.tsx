import { useEffect } from 'react'
import { site } from '../content/site'
import { intro, entries, experience, education, honors, tools, type WorkEntry } from '../content/work'
import { media } from '../content/media'
import { stage, invalidate } from '../field/stage'
import { Figure } from './marks'
import { hrefFor, intercept, type Go } from './route'

// The work view: a plain, fast record for someone arriving from a CV. No
// field, no scroll effects; the real photograph and the facts.

// Result phrases rendered in Plex Sans 500 so technical evidence scans cleanly.
const RESULT_RE =
  /(161 s to 85\.6 ms|bit-identical output|2e-16 error|61 MB to about 6 MB RSS|5\.6% median gap|0\.02%|0\.487 unprotected to 0\.846 \(36 percentage points\))/g

function FactText({ text }: { text: string }) {
  const parts = text.split(RESULT_RE)
  if (parts.length === 1) return <>{text}</>
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong className="fact-result" key={i}>
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  )
}

export function Entry({ e }: { e: WorkEntry }) {
  return (
    <article className="entry" id={e.id}>
      <header>
        <h3>{e.title}</h3>
        <p className="meta">{e.meta}</p>
      </header>
      <p className="summary">{e.summary}</p>
      <ul className="facts">
        {e.facts.map((f) => (
          <li key={f}>
            <FactText text={f} />
          </li>
        ))}
      </ul>
      {(e.links || e.note) && (
        <p className="entry-links">
          {e.links?.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
          {e.note && <span>{e.note}</span>}
        </p>
      )}
      {e.media && (
        <div className={`entry-media n${e.media.length}`}>
          {e.media.map((k) => (
            <Figure key={k} {...media[k]} pixel={k === 'gubba'} frame />
          ))}
        </div>
      )}
    </article>
  )
}

export function Rows({ rows }: { rows: { title: string; where: string; when: string; detail: string }[] }) {
  return (
    <dl className="rows">
      {rows.map((r) => (
        <div key={r.title}>
          <dt>
            <strong>{r.title}</strong>
            <span>{r.where}</span>
            <span className="when">{r.when}</span>
          </dt>
          <dd>{r.detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Honors() {
  return (
    <ul className="honors">
      {honors.map((h) => (
        <li key={h.title}>
          <strong>{h.title}</strong>
          <span>{h.detail}</span>
          {h.credential && (
            <a href={h.credential} target="_blank" rel="noopener">
              credential
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

export function Tools() {
  return (
    <dl className="tools">
      {tools.map((t) => (
        <div key={t.label}>
          <dt>{t.label}</dt>
          <dd>{t.items.join(', ')}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Contact() {
  return (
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
      {site.resumes.map((r) => (
        <li key={r.href}>
          <a href={r.href} target="_blank" rel="noopener">
            {r.label} resume
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Work({ go }: { go: Go }) {
  useEffect(() => {
    stage.active = false
    invalidate()
  }, [])
  const p = media.portrait
  return (
    <div className="work">
      <aside className="work-side">
        <div className="work-id">
          <img className="work-portrait" src={p.src} alt={p.alt} width={p.w} height={p.h} />
          <div className="work-id-text">
            <h1>{site.name}</h1>
            <p className="work-line">{intro.line}</p>
          </div>
        </div>
        <p className="work-body">{intro.body}</p>
        <Contact />
        <p className="onward">
          <a href={hrefFor('story')} onClick={intercept(go, 'story')}>
            Read the story instead
          </a>
        </p>
      </aside>
      <div className="work-main">
        <section aria-labelledby="w-work">
          <h2 id="w-work">Research and projects</h2>
          {entries.map((e) => (
            <Entry key={e.id} e={e} />
          ))}
        </section>
        <section aria-labelledby="w-exp" id="experience">
          <h2 id="w-exp">Experience</h2>
          <Rows rows={experience} />
        </section>
        <section aria-labelledby="w-edu" id="education">
          <h2 id="w-edu">Education</h2>
          <Rows rows={education} />
        </section>
        <section aria-labelledby="w-honors" id="honors">
          <h2 id="w-honors">Honors and programs</h2>
          <Honors />
        </section>
        <section aria-labelledby="w-tools" id="tools">
          <h2 id="w-tools">What I work in</h2>
          <Tools />
        </section>
      </div>
    </div>
  )
}
