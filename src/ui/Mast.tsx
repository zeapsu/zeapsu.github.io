import { site, modes } from '../content/site'
import { Exists, Psi } from './marks'
import { hrefFor, intercept, type Go, type Route } from './route'

// The top bar: the title, the story/work switch (first mode only), and the
// switch between the two modes.
export function Mast({ route, go, children }: { route: Route; go: Go; children?: React.ReactNode }) {
  const { mode, view } = route
  return (
    <header className="mast">
      <a className="wordmark" href={hrefFor('coherence')} onClick={intercept(go, 'coherence')}>
        {mode === 'coherence' ? <Exists /> : <Psi />}
        <span>{site.title}</span>
      </a>
      {mode === 'coherence' && (
        <nav className="views" aria-label="View">
          <a
            href={hrefFor('coherence', 'story')}
            aria-current={view === 'story' ? 'page' : undefined}
            onClick={intercept(go, 'coherence', 'story')}
          >
            Story
          </a>
          <a
            href={hrefFor('coherence', 'work')}
            aria-current={view === 'work' ? 'page' : undefined}
            onClick={intercept(go, 'coherence', 'work')}
          >
            Work
          </a>
        </nav>
      )}
      <nav className="modes" aria-label="Mode">
        <a
          href={hrefFor('coherence')}
          aria-current={mode === 'coherence' ? 'true' : undefined}
          onClick={intercept(go, 'coherence', view)}
        >
          {modes.coherence.label}
        </a>
        <a
          href={hrefFor('decoherence')}
          aria-current={mode === 'decoherence' ? 'true' : undefined}
          onClick={intercept(go, 'decoherence')}
        >
          {modes.decoherence.label}
        </a>
      </nav>
      {children}
    </header>
  )
}
