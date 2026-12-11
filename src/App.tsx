import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { type ViewId } from './content/site'
import { FieldCanvas } from './field/FieldCanvas'
import { Mast } from './ui/Mast'
import { Story } from './ui/Story'
import { Work } from './ui/Work'
import { Plain } from './ui/Plain'
import { readRoute, hrefFor, applyMode, type Go } from './ui/route'

// One page, two views. The story is a single scroll: a dark prelude, a seam
// where the page turns to paper, then the chapters. The work view is the
// record without the story. The URL carries the view (see ui/route.ts) and
// ?plain=1 renders everything as a plain document.

/** Land on the hash target if there is one, else the top (and reset focus). */
function land() {
  const id = location.hash.slice(1)
  const el = id ? document.getElementById(id) : null
  if (el) el.scrollIntoView()
  else {
    scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const { view, plain } = route

  const go = useCallback<Go>((v: ViewId = 'story', hash?: string) => {
    const same = readRoute().view === v
    history.pushState(null, '', hrefFor(v, hash))
    // Same view: nothing remounts, so move the page here.
    if (same) land()
    else setRoute(readRoute())
  }, [])

  useEffect(() => {
    const onPop = () => setRoute(readRoute())
    addEventListener('popstate', onPop)
    // An old ?mode= link drops the parameter.
    const q = new URLSearchParams(location.search)
    if (q.has('mode') && !q.has('plain')) history.replaceState(null, '', hrefFor(readRoute().view, location.hash.slice(1)))
    return () => removeEventListener('popstate', onPop)
  }, [])

  // The story sets the ground from its scroll position; the work and plain
  // views are always on paper. index.html applies the starting ground before
  // first paint. Layout effects run before the story's scroll handler first
  // measures, so a deep link is already in place when it does.
  useLayoutEffect(() => {
    document.documentElement.dataset.view = view
    if (plain || view === 'work') applyMode('coherence')
    land()
  }, [view, plain])

  if (plain) return <Plain />

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <FieldCanvas />
      <Mast view={view} go={go} />
      <main id="main" key={view} tabIndex={-1}>
        {view === 'work' ? <Work go={go} /> : <Story go={go} />}
      </main>
    </>
  )
}
