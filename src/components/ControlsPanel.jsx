import { Compass, Moon, RotateCcw, Sun } from 'lucide-react'

export default function ControlsPanel({ night, setNight, reset }) {
  return (
    <>
      <div className="map-tools">
        <div className="mode-switch" role="group" aria-label="Map lighting">
          <button type="button" aria-label="Day" aria-pressed={!night} onClick={() => setNight(false)}>
            <Sun size={16} aria-hidden="true" /><span>Day</span>
          </button>
          <button type="button" aria-label="Night" aria-pressed={night} onClick={() => setNight(true)}>
            <Moon size={15} aria-hidden="true" /><span>Night</span>
          </button>
        </div>
        <button className="reset" type="button" onClick={reset} aria-label="Reset view"><RotateCcw size={16} /><span>Reset view</span></button>
      </div>
      <div className="map-hint"><Compass size={16} /><span>Drag to rotate · Scroll to zoom · Right-drag to pan</span></div>
    </>
  )
}

