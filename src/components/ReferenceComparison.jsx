import { useState } from 'react'
import { buildings } from '../data/buildings'
import layout from '../data/campus-layout.json'
import { resolve, toImage, toWorld, worldFootprint } from '../data/layout'
import './ReferenceComparison.css'

const { width, height } = layout.reference
const names = Object.fromEntries(buildings.map(building => [building.id, building.name]))
const descriptions = {
  rear: 'Rear structure', 'lawn-edge': 'Lawn-edge structure', 'upper-left': 'Upper-left structure',
  'street-left': 'Street-side structure', 'outer-left': 'Outer-left structure', frontage: 'Frontage structure', neighbor: 'Adjacent structure',
}
const caption = id => names[id] ?? descriptions[id]
const svgPoints = points => points.map(point => point.join(',')).join(' ')
const pixel = ([u, v]) => [u * width, v * height]
const projected = entry => worldFootprint(entry).map(point => pixel(toImage(point)))

export default function ReferenceComparison() {
  const [draft, setDraft] = useState(layout)
  const [id, setId] = useState(draft.buildings[0].id)
  const [opacity, setOpacity] = useState(70)
  const [labels, setLabels] = useState(true)
  const [showTrace, setShowTrace] = useState(true)
  const [imageMissing, setImageMissing] = useState(false)
  const selected = draft.buildings.find(entry => entry.id === id)
  const original = layout.buildings.find(entry => entry.id === id)
  const errors = projected(selected).map(([x, y], index) => {
    const [ox, oy] = pixel(original.footprint[index])
    return { x, y, ox, oy, distance: Math.hypot(x - ox, y - oy) }
  })
  const largest = Math.max(...errors.map(item => item.distance))

  function update(patch) {
    setDraft(current => ({ ...current, buildings: current.buildings.map(entry => entry.id === id ? { ...entry, ...patch } : entry) }))
  }

  function exportLayout() {
    const blob = new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'campus-layout.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <main className="reference-comparison">
    <a href="?tour">Return to campus map</a>
    <h1>Reference comparison</h1>
    <div className="comparison-controls">
      <label>Structure <select value={id} onChange={event => setId(event.target.value)}>
        {draft.buildings.map(entry => <option key={entry.id} value={entry.id}>{caption(entry.id)}</option>)}
      </select></label>
      {['X offset', 'Z offset'].map((label, index) =>
        <label key={label}>{label} <input type="number" step="0.25" value={selected.offset[index]}
          onChange={event => { const value = Number(event.target.value); update({ offset: selected.offset.map((n, i) => i === index ? value : n) }) }} /></label>)}
      <label>Rotation (°) <input type="number" step="1" value={Math.round(selected.rotation * 18000 / Math.PI) / 100}
        onChange={event => update({ rotation: Number(event.target.value) * Math.PI / 180 })} /></label>
      <label>Reference opacity <input type="range" min="0" max="100" value={opacity}
        onChange={event => setOpacity(Number(event.target.value))} /></label>
      <label><input type="checkbox" checked={labels} onChange={event => setLabels(event.target.checked)} /> Labels</label>
      <label><input type="checkbox" checked={showTrace} onChange={event => setShowTrace(event.target.checked)} /> Original trace</label>
      <button onClick={() => update({ offset: original.offset, rotation: original.rotation })}>Reset structure</button>
      <button onClick={exportLayout}>Export campus-layout.json</button>
    </div>
    <p aria-live="polite">Largest vertex offset from the source trace for {caption(id)} is {largest.toFixed(1)} px.</p>
    {imageMissing && <p role="status">Place satellite-annotated.jpg in the workspace references directory to show the image.</p>}
    <div className="comparison-panels">
      <section>
        <h2>Rectified top-down model</h2>
        <svg viewBox="-85 -68 180 130" role="group" aria-label="Rectified campus plan">
          {draft.surfaces.map(entry => <polygon key={entry.id} fill={entry.color} points={svgPoints(entry.footprint.map(point => toWorld(point)))} />)}
          {draft.buildings.map(entry => {
            const { position } = resolve(entry)
            return <g key={entry.id}>
              <polygon points={svgPoints(worldFootprint(entry))} fill={entry.roof} stroke={entry.id === id ? '#ffea8a' : '#233235'}
                strokeWidth={entry.id === id ? 1.2 : 0.45} onClick={() => setId(entry.id)} />
              {labels && names[entry.id] && <text x={position[0]} y={position[2]} fontSize="3.2">{caption(entry.id)}</text>}
            </g>
          })}
        </svg>
      </section>
      <section>
        <h2>Annotated satellite overlay</h2>
        <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Model footprints projected onto the annotated satellite reference">
          <image href="/__campus_reference/annotated.jpg" width={width} height={height} opacity={opacity / 100}
            onError={() => setImageMissing(true)} />
          {draft.buildings.map(entry => <polygon key={entry.id} points={svgPoints(projected(entry))}
            fill={entry.id === id ? '#03f0cf42' : '#03f0cf16'} stroke="#63ffdf" strokeWidth={entry.id === id ? 2.8 : 1.2}
            onClick={() => setId(entry.id)} />)}
          {showTrace && <g pointerEvents="none">
            <polygon points={svgPoints(original.footprint.map(pixel))} fill="none" stroke="#ffd162" strokeWidth="2" strokeDasharray="6 4" />
            {errors.filter(item => item.distance >= 1).map(({ x, y, ox, oy }, i) =>
              <line key={i} x1={ox} y1={oy} x2={x} y2={y} stroke="#ffae73" strokeWidth="2" />)}
          </g>}
          {labels && draft.buildings.filter(entry => names[entry.id]).map(entry => {
            const [x, y] = pixel(toImage(resolve(entry).position.filter((_, i) => i !== 1)))
            return <text key={entry.id} x={x} y={y} fontSize="13">{caption(entry.id)}</text>
          })}
        </svg>
      </section>
    </div>
  </main>
}

