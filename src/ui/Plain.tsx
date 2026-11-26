import { site, closing, modes } from '../content/site'
import { hero, premise, chapters, interlude, qed, BYTE } from '../content/story'
import { intro as fragIntro, fragments, outro } from '../content/fragments'
import { intro as workIntro, entries, experience, education } from '../content/work'
import { media } from '../content/media'
import { Entry, Rows, Honors, Tools, Contact } from './Work'

// ?plain=1: every word on the site in one document, in reading order, with
// no canvas and nothing that depends on scrolling. This is the accessibility
// and crawl floor, so anything added to a view has to be added here too.
export function Plain() {
  const p = media.portrait
  return (
    <main className="plain" id="main">
      <p>
        <a href="./">Back to the full site</a>
      </p>
      <h1>{site.title}</h1>
      <p>
        {site.name}, also {site.handle}
      </p>
      <img className="work-portrait" src={p.src} alt={p.alt} width={p.w} height={p.h} />
      <Contact />

      <h2>{modes.coherence.label}: the story</h2>
      <p>{hero.lede}</p>
      <p>{hero.invite}</p>
      <blockquote>
        <p>{premise.quote}</p>
        <footer>{premise.source}</footer>
      </blockquote>
      {premise.body.map((t) => (
        <p key={t.slice(0, 32)}>{t}</p>
      ))}
      {chapters.map((ch, k) => (
        <section key={ch.id}>
          {k === chapters.length - 1 && (
            <>
              <h3>{interlude.title}</h3>
              {interlude.body.map((t) => (
                <p key={t.slice(0, 32)}>{t}</p>
              ))}
              <p>
                <a href={interlude.cta.href}>{interlude.cta.label}</a>
              </p>
            </>
          )}
          <h3>
            {k + 1}. {ch.question}
          </h3>
          <p>
            <strong>
              {ch.bit}. {ch.answer}
            </strong>{' '}
            {ch.title}, {ch.period}.
          </p>
          {ch.body.map((t) => (
            <p key={t.slice(0, 32)}>{t}</p>
          ))}
          {ch.figures?.map((f) =>
            f.kind === 'code' ? (
              <p key={f.caption}>
                <code>{f.code}</code> {f.caption}
              </p>
            ) : f.kind === 'readout' ? (
              <p key={f.caption}>
                {f.from} to {f.to}. {f.caption}
              </p>
            ) : (
              <p key={f.caption}>{f.caption}</p>
            ),
          )}
        </section>
      ))}
      <h3>
        {BYTE} = {qed.letter}
      </h3>
      {qed.body.map((t) => (
        <p key={t.slice(0, 32)}>{t}</p>
      ))}
      <h3>{closing.title}</h3>
      {closing.body.map((t) => (
        <p key={t.slice(0, 32)}>{t}</p>
      ))}
      <p>{closing.contact}</p>

      <h2>The work</h2>
      <p>{workIntro.line}</p>
      <p>{workIntro.body}</p>
      {entries.map((e) => (
        <Entry key={e.id} e={e} />
      ))}
      <h3>Experience</h3>
      <Rows rows={experience} />
      <h3>Education</h3>
      <Rows rows={education} />
      <h3>Honors and programs</h3>
      <Honors />
      <h3>What I work in</h3>
      <Tools />

      <h2>{modes.decoherence.label}</h2>
      <p>{fragIntro.body}</p>
      <p>{fragIntro.hint}</p>
      {fragments.map((f) => (
        <p key={f.id}>
          {f.tone === 'code' ? <code>{f.text}</code> : f.text}
          {f.note ? ` ${f.note}` : ''}
        </p>
      ))}
      <p>
        <code>{outro.code}</code> {outro.body}
      </p>
    </main>
  )
}
