import { House, List, Maximize, Minimize } from 'lucide-react'
import logo from '../assets/logo.png'

export default function Header({ onHome, directoryOpen, onDirectoryToggle, fullscreen, onFullscreenToggle }) {
  return (
    <header className="header">
      <a className="brand campus-home" href="./" onClick={onHome} aria-label="CampusVista 3D home">
        <img className="brand-icon" src={logo} width="36" height="36" alt="" />
        <div><h1>CampusVista 3D</h1><p>Sacred Heart College of Lucena City, Inc.</p></div>
      </a>
      <div className="header-actions">
        <a className="overlay-button home-button" href="./" onClick={onHome} aria-label="Home" title="Home">
          <House size={18} aria-hidden="true" /> <span>Home</span>
        </a>
        <button type="button" className="overlay-button directory-button" aria-label="Directory"
          aria-controls="campus-directory" aria-expanded={directoryOpen} onClick={onDirectoryToggle}>
          <List size={18} aria-hidden="true" /> <span>Directory</span>
        </button>
        {onFullscreenToggle && <button className="overlay-button" type="button" onClick={onFullscreenToggle}
          aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}
          title={fullscreen ? 'Exit full screen' : 'Enter full screen'}>
          {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>}
      </div>
    </header>
  )
}

