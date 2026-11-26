import { useCallback, useEffect, useState } from 'react'
import { modes, type ModeId, type ViewId } from './content/site'
import { FieldCanvas } from './field/FieldCanvas'
import { Mast } from './ui/Mast'
import { Story } from './ui/Story'
import { Work } from './ui/Work'
import { Decoherence } from './ui/Decoherence'
import { Plain } from './ui/Plain'
import { readRoute, hrefFor, type Go } from './ui/route'

// One page, three surfaces. The first mode holds the story and, behind a
// switch, the work-only record; the second mode is the same material out of
// order. The URL carries the choice (see ui/route.ts) and ?plain=1 renders
// everything as a plain document.

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const { mode, view, plain } = route

  const go = useCallback<Go>((m: ModeId, v: ViewId = 'story', hash?: string) => {
    history.pushState(null, '', hrefFor(m, v, hash))
    setRoute(readRoute())
  }, [])

  useEffect(() => {
    const onPop = () => setRoute(readRoute())
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])

  // The mode owns the page ground; index.html applies it before first paint
  // and this keeps the root attributes and the browser chrome in step.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.mode = mode
    root.dataset.view = mode === 'coherence' ? view : 'fragments'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', modes[mode].ground)
  }, [mode, view])

  // After a switch, land on the hash target if there is one, else the top.
  useEffect(() => {
    const id = location.hash.slice(1)
    const el = id ? document.getElementById(id) : null
    if (el) el.scrollIntoView()
    else scrollTo(0, 0)
  }, [mode, view])

  if (plain) return <Plain />

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <FieldCanvas />
      <Mast route={route} go={go} />
      <main id="main" key={`${mode}-${view}`}>
        {mode === 'decoherence' ? <Decoherence go={go} /> : view === 'work' ? <Work go={go} /> : <Story go={go} />}
      </main>
    </>
  )
}
