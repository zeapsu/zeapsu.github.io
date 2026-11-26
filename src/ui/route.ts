// The URL is the state: ?mode=decoherence, ?view=work, ?plain=1, plus a hash
// for a chapter or a work entry. Links are real anchors, so they can be
// copied, opened in a new tab, or put on a CV.
import type { ModeId, ViewId } from '../content/site'

export interface Route {
  mode: ModeId
  view: ViewId
  plain: boolean
}

export function readRoute(): Route {
  const q = new URLSearchParams(location.search)
  const mode: ModeId = q.get('mode') === 'decoherence' ? 'decoherence' : 'coherence'
  const view: ViewId = mode === 'coherence' && q.get('view') === 'work' ? 'work' : 'story'
  return { mode, view, plain: q.has('plain') }
}

export function hrefFor(mode: ModeId, view: ViewId = 'story', hash?: string): string {
  const q = mode === 'decoherence' ? '?mode=decoherence' : view === 'work' ? '?view=work' : ''
  return `./${q}${hash ? `#${hash}` : ''}`
}

export type Go = (mode: ModeId, view?: ViewId, hash?: string) => void

/** onClick for an in-site link: plain left clicks navigate in place, anything
 *  else (new tab, copy link) is left to the browser. */
export function intercept(go: Go, mode: ModeId, view: ViewId = 'story', hash?: string) {
  return (e: React.MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(mode, view, hash)
  }
}
