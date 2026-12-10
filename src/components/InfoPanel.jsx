import { Building2, ChevronRight, Layers, MapPin, X } from 'lucide-react'
import { buildings } from '../data/buildings'

export default function InfoPanel({ building, onSelect, onClear }) {
  return (
    <aside className="sidebar" aria-label="Campus directory">
      <div className="sidebar-header">
        <span className="section-icon"><MapPin size={19} /></span>
        <div><h2>Campus directory</h2><p>{buildings.length} locations to explore</p></div>
      </div>
      <ul className="building-list">
        {buildings.map(item => (
          <li key={item.id}>
            <button type="button" className="building-button" aria-pressed={building?.id === item.id} onClick={() => onSelect(item.id)}>
              <span className="building-icon"><Building2 size={19} /></span>
              <span><strong>{item.name}</strong><small>{item.type}</small></span>
              <ChevronRight className="building-chevron" size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="details" aria-live="polite">
        {building ? (
          <>
            <div className="detail-heading"><h3>{building.name}</h3><button type="button" className="clear" onClick={onClear} aria-label="Clear selection"><X size={18} /></button></div>
            <p>{building.description}</p>
            {building.floors && <div className="floors"><Layers size={17} /> {building.floors} {building.floors === 1 ? 'floor' : 'floors'}</div>}
            <h4>Architecture</h4><p>{building.notes}</p>
          </>
        ) : (
          <><h3>Explore a building</h3><p>Select a location on the map or in the directory to see its details.</p></>
        )}
      </div>
    </aside>
  )
}

