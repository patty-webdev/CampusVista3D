import { Compass, MapPin } from 'lucide-react'
import campusOverview from '../assets/campus-overview.jpg'
import logo from '../assets/logo.png'
import './LandingPage.css'

export default function LandingPage({ active, sceneReady, onEnter }) {
  return (
    <main className={`landing${active ? '' : ' landing-hidden'}${sceneReady ? '' : ' landing-loading'}`}
      aria-hidden={!active} inert={!active}>
      {active && !sceneReady && <img className="landing-scene" src={campusOverview} alt="" fetchPriority="high" />}
      <header className="landing-header">
        <span className="landing-brand">
          <img src={logo} width="40" height="40" alt="" />
          CampusVista <span>3D</span>
        </span>
        <span className="landing-location"><MapPin size={16} aria-hidden="true" /> Lucena City, Philippines</span>
      </header>
      <section className="landing-intro" aria-labelledby="landing-title">
        <h1 id="landing-title">Explore the <span>Sacred Heart College</span> campus</h1>
        <p>Visit the beautiful buildings, cross the courtyard, and explore the campus along the Dumacaa River in an interactive 3D map.</p>
        <a className="landing-enter" href="?tour" onClick={onEnter}>
          <Compass size={21} aria-hidden="true" /> Enter the 3D tour
        </a>
      </section>
      <footer className="landing-footer">
        <span>Campus reconstruction from reference photographs</span>
      </footer>
    </main>
  )
}
