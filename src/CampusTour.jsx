import { useEffect, useRef, useState } from 'react'
import { Move, RotateCw, ZoomIn } from 'lucide-react'
import CampusScene from './components/CampusScene'
import ControlsPanel from './components/ControlsPanel'
import Header from './components/Header'
import InfoPanel from './components/InfoPanel'
import { campusStructures } from './data/buildings'

const comparisonAvailable = import.meta.env.DEV
const chapel = campusStructures.find(item => item.id === 'chapel')
const chapelView = { mode: 'focus', building: chapel }
const landingView = { mode: 'landing', building: null }

function isLocalNight() {
  const hour = new Date().getHours()
  return hour >= 18 || hour < 6
}

function TourHelp({ onDismiss }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="tour-help" aria-labelledby="tour-help-title" onClose={onDismiss}>
      <h2 id="tour-help-title">Explore the campus</h2>
      <ul className="tour-gestures">
        <li>
          <span className="sr-only">Drag with one finger to rotate.</span>
          <div className="gesture-demo gesture-rotate" aria-hidden="true">
            <RotateCw size={26} />
            <span className="gesture-touches"><i /></span>
          </div>
        </li>
        <li>
          <span className="sr-only">Pinch with two fingers to zoom.</span>
          <div className="gesture-demo gesture-zoom" aria-hidden="true">
            <ZoomIn size={26} />
            <span className="gesture-touches"><i /><i /></span>
          </div>
        </li>
        <li>
          <span className="sr-only">Drag with two fingers to pan.</span>
          <div className="gesture-demo gesture-pan" aria-hidden="true">
            <Move size={26} />
            <span className="gesture-touches"><i /><i /></span>
          </div>
        </li>
      </ul>
      <form method="dialog"><button type="submit">Got it</button></form>
    </dialog>
  )
}

export default function CampusTour({ landing, onHome, onSceneReady, showTourHelp, onDismissTourHelp }) {
  const [localNight, setLocalNight] = useState(isLocalNight)
  const [lightingOverride, setLightingOverride] = useState(null)
  const [selected, setSelected] = useState(chapel.id)
  const [view, setView] = useState(chapelView)
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const shell = useRef(null)
  const building = campusStructures.find(item => item.id === selected)
  const [wasLanding, setWasLanding] = useState(landing)
  const night = landing ? localNight : lightingOverride ?? localNight
  if (landing !== wasLanding) {
    setWasLanding(landing)
    if (landing) {
      setLightingOverride(null)
      setSelected(chapel.id)
      setView(chapelView)
      setDirectoryOpen(false)
      setFullscreenError(false)
    }
  }

  useEffect(() => {
    const syncLighting = () => setLocalNight(isLocalNight())
    const timer = window.setInterval(syncLighting, 1000)
    document.addEventListener('visibilitychange', syncLighting)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', syncLighting)
    }
  }, [])

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === shell.current)
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    if (landing && document.fullscreenElement === shell.current) {
      document.exitFullscreen().catch(() => setFullscreenError(true))
    }
  }, [landing])

  async function toggleFullscreen() {
    setFullscreenError(false)
    try {
      if (document.fullscreenElement === shell.current) await document.exitFullscreen()
      else await shell.current.requestFullscreen()
    } catch {
      setFullscreenError(true)
    }
  }

  function roam() {
    setView(previous => previous.mode === 'free' ? previous : { mode: 'free', building: null })
  }

  function selectOnMap(id) {
    setSelected(id)
    setDirectoryOpen(true)
    setView(previous => previous.mode === 'focus' ? { mode: 'free', building: null } : previous)
  }

  function selectFromDirectory(id) {
    setSelected(id)
    setView({ mode: 'focus', building: campusStructures.find(item => item.id === id) })
  }

  function reset() {
    setSelected(null)
    setView({ mode: 'aerial', building: null })
  }

  return (
    <main className="campus-app" ref={shell} aria-hidden={landing} inert={landing}>
      <section className={`map ${night ? 'night' : ''}`} aria-label="Interactive 3D campus map">
        <CampusScene night={night} selected={landing ? null : selected} onSelect={selectOnMap}
          onRoam={roam} view={landing ? landingView : view} onSceneReady={onSceneReady} />
      </section>
      {!landing && <>
        <div className="tour-controls">
          <ControlsPanel night={night} setNight={setLightingOverride} reset={reset} />
          <Header onHome={onHome} directoryOpen={directoryOpen} onDirectoryToggle={() => setDirectoryOpen(open => !open)}
            fullscreen={fullscreen} onFullscreenToggle={document.fullscreenEnabled ? toggleFullscreen : undefined} />
        </div>
        <div className="directory-dock" id="campus-directory" hidden={!directoryOpen}>
          <InfoPanel building={building} onSelect={selectFromDirectory} onClear={() => setSelected(null)} />
        </div>
        {fullscreenError && <p className="fullscreen-message" role="status">Browser full screen is unavailable.</p>}
        {comparisonAvailable && <a className="comparison-link" href="?compare">Reference comparison</a>}
        {showTourHelp && <TourHelp onDismiss={onDismissTourHelp} />}
      </>}
    </main>
  )
}

