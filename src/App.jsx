import { lazy, Suspense, useEffect, useState } from 'react'
import LandingPage from './components/LandingPage'

const loadTour = () => import('./CampusTour')
const CampusTour = lazy(loadTour)
const Comparison = import.meta.env.DEV ? lazy(() => import('./components/ReferenceComparison')) : null

export default function App() {
  const [search, setSearch] = useState(window.location.search)
  const [sceneReady, setSceneReady] = useState(false)
  const [showTourHelp, setShowTourHelp] = useState(false)
  useEffect(() => {
    const syncPage = () => {
      setSearch(window.location.search)
      setShowTourHelp(false)
    }
    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  function navigate(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const destination = new URL(event.currentTarget.href)
    if (destination.href === window.location.href) return
    window.history.pushState(null, '', destination.href)
    setSearch(destination.search)
    const mobile = window.matchMedia('(max-width: 620px), (max-height: 500px) and (pointer: coarse)').matches
    setShowTourHelp(mobile && destination.searchParams.has('tour'))
    window.scrollTo(0, 0)
  }

  const query = new URLSearchParams(search)
  if (Comparison && query.has('compare')) {
    return <Suspense fallback={<p>Loading reference comparison…</p>}><Comparison /></Suspense>
  }
  const landing = !query.has('tour')
  return <>
    <Suspense fallback={landing ? null : <p className="tour-loading" role="status">Loading the campus tour…</p>}>
      <CampusTour landing={landing} onHome={navigate} onSceneReady={setSceneReady}
        showTourHelp={showTourHelp} onDismissTourHelp={() => setShowTourHelp(false)} />
    </Suspense>
    <LandingPage active={landing} sceneReady={sceneReady} onEnter={navigate} />
  </>
}
