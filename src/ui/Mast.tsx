import { site, type ViewId } from '../content/site'
import { Exists, Psi } from './marks'
import { hrefFor, intercept, type Go } from './route'

// The top bar: the title and the story/work switch. Both marks are always in
// the DOM and the ground decides which one shows, so the mark turns with the
// page as the story scrolls from the prelude into the chapters.
export function Mast({ view, go }: { view: ViewId; go: Go }) {
  return (
    <header className="mast">
      <a className="wordmark" href={hrefFor('story')} onClick={intercept(go, 'story')}>
        <Exists className="mark-exists" />
        <Psi className="mark-psi" />
        <span>{site.title}</span>
      </a>
      <nav className="views" aria-label="View">
        <a
          href={hrefFor('story')}
          aria-current={view === 'story' ? 'page' : undefined}
          onClick={intercept(go, 'story')}
        >
          Story
        </a>
        <a
          href={hrefFor('work')}
          aria-current={view === 'work' ? 'page' : undefined}
          onClick={intercept(go, 'work')}
        >
          Work
        </a>
      </nav>
    </header>
  )
}
