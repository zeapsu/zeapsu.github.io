// The URL is the state: ?view=work, ?plain=1, plus a hash for a chapter or a
// work entry. Links are real anchors, so they can be copied, opened in a new
// tab, or put on a CV. An old ?mode=decoherence link is read as the story,
// which opens on the dark prelude anyway.
import { modes, type ModeId, type ViewId } from '../content/site'

export interface Route {
  view: ViewId
  plain: boolean
}

export function readRoute(): Route {
  const q = new URLSearchParams(location.search)
  return { view: q.get('view') === 'work' ? 'work' : 'story', plain: q.has('plain') }
}

export function hrefFor(view: ViewId = 'story', hash?: string): string {
  return `./${view === 'work' ? '?view=work' : ''}${hash ? `#${hash}` : ''}`
}

export type Go = (view?: ViewId, hash?: string) => void

/** onClick for an in-site link: plain left clicks navigate in place, anything
 *  else (new tab, copy link) is left to the browser. */
export function intercept(go: Go, view: ViewId = 'story', hash?: string) {
  return (e: React.MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(view, hash)
  }
}

/** Puts the page ground (and the browser chrome) on one mode. The story
 *  calls this from its scroll handler, so it only writes on a change. */
export function applyMode(mode: ModeId) {
  const root = document.documentElement
  if (root.dataset.mode === mode) return
  root.dataset.mode = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', modes[mode].ground)
}
