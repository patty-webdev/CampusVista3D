import { Compass, Moon, RotateCcw, Sun } from 'lucide-react'

export default function ControlsPanel({ night, setNight, reset, view, changeView }) {
  return (
    <>
      <div className="map-tools">
        <div className="mode-switch" role="group" aria-label="Map lighting">
          <button type="button" aria-pressed={!night} onClick={() => setNight(false)}><Sun size={16} /> Day</button>
          <button type="button" aria-pressed={night} onClick={() => setNight(true)}><Moon size={15} /> Night</button>
        </div>
        <select className="view-select" aria-label="Camera view" value={view} onChange={event => changeView(event.target.value)}>
          <option value="free">Free roam</option>
          <option value="aerial">Aerial</option>
          <option value="isometric">Isometric</option>
          <option value="top">Top-down</option>
          {view === 'focus' && <option value="focus">Building view</option>}
        </select>
        <button className="reset" type="button" onClick={reset} aria-label="Reset view"><RotateCcw size={16} /><span>Reset view</span></button>
      </div>
      <div className="map-hint"><Compass size={16} /><span className="desktop-hint">Drag to rotate · Scroll to zoom · Right-drag to pan</span><span className="touch-hint">Drag to rotate · Pinch to zoom · Two fingers to pan</span></div>
    </>
  )
}

