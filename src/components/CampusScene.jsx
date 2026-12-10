import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { ACESFilmicToneMapping, Box3, Color, MathUtils, Spherical, Vector3 } from 'three'
import { buildings, campusStructures, overview } from '../data/buildings'
import CampusBuilding from './CampusBuilding'
import CampusPedestrians from './CampusPedestrians'
import FlyingBirds from './FlyingBirds'
import Ground from './Ground'

const viewDirections = {
  aerial: [0, 1, 0.61],
  isometric: [-0.83, 0.91, 0.82],
  top: [0, 1, 0.0001],
}
const focusDirections = {
  louise: [-1, 0.52, 0.12],
  chapel: [-0.46, 0.23, 1],
  catherine: [1, 0.43, -0.42],
  rear: [-0.65, 0.30, -1],
}
const landingCamera = { position: [-10, 15, 76], fov: 39, near: 0.2, far: 750 }
const landingTarget = [5, 10.5, 15]
const mobileViewQuery = '(max-width: 620px), (max-height: 500px) and (pointer: coarse)'

function CampusMotion({ showBirds }) {
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) invalidate()
    }, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [invalidate])

  return <>
    <CampusPedestrians />
    {showBirds && <FlyingBirds />}
  </>
}

function CameraRig({ view, onRoam }) {
  const controls = useRef(null)
  const completed = useRef(null)
  const { camera, size } = useThree()
  const landing = view.mode === 'landing'
  const orbit = useMemo(() => ({ offset: new Vector3(), angles: new Spherical() }), [])
  const destination = useMemo(() => {
    if (view.mode === 'free') return null
    if (landing) {
      const position = new Vector3(...landingCamera.position)
      const target = size.width < 670 ? new Vector3(8, 0.5, 15) : new Vector3(...landingTarget)
      return { position, target, angles: new Spherical().setFromVector3(position.clone().sub(target)) }
    }
    const building = view.building
    const chapel = building?.id === 'chapel'
    const mobileReset = view.mode === 'aerial' && window.matchMedia(mobileViewQuery).matches
    const viewDirection = mobileReset ? [0.46, 0.48, 1] : viewDirections[view.mode]
    const direction = new Vector3(...(building ? focusDirections[building.id] ?? viewDirections.isometric : viewDirection)).normalize()
    const target = building
      ? new Vector3(building.position[0], building.height * (chapel ? 0.32 : 0.43), building.position[2] + (chapel ? 1 : 0))
      : new Vector3(...overview.target)
    const right = new Vector3(0, 1, 0).cross(direction).normalize()
    const up = direction.clone().cross(right)
    const fov = Math.tan(MathUtils.degToRad(camera.fov / 2)) * (mobileReset ? 0.90 : 0.80)
    const aspect = size.width / Math.max(1, size.height)
    const structures = building ? [building] : mobileReset ? buildings : campusStructures
    const points = structures.flatMap(item =>
      item.points.flatMap(([x, z]) => [0, item.height].map(y =>
        new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), item.rotation)
          .add(new Vector3(...item.position)))))
    if (mobileReset) new Box3().setFromPoints(points).getCenter(target)
    for (const point of points) point.sub(target)
    const distance = Math.max(...points.map(point =>
      point.dot(direction) + Math.max(Math.abs(point.dot(up)) / fov, Math.abs(point.dot(right)) / (fov * aspect))))
    const offset = direction.clone().multiplyScalar(distance * (chapel ? 1.10 : 1))
    return { position: target.clone().add(offset), target, angles: new Spherical().setFromVector3(offset) }
  }, [view, size, camera, landing])

  useFrame(({ invalidate }, delta) => {
    if (!destination || !controls.current || completed.current === destination) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const alpha = reducedMotion ? 1 : MathUtils.damp(0, 1, 5.8, Math.min(delta, 0.1))
    const target = controls.current.target
    const angles = orbit.angles.setFromVector3(orbit.offset.copy(camera.position).sub(target))
    const azimuth = MathUtils.euclideanModulo(destination.angles.theta - angles.theta + Math.PI, Math.PI * 2) - Math.PI
    angles.theta += azimuth * alpha
    angles.phi = MathUtils.lerp(angles.phi, destination.angles.phi, alpha)
    angles.radius = MathUtils.lerp(angles.radius, destination.angles.radius, alpha)
    target.lerp(destination.target, alpha)
    camera.position.copy(orbit.offset.setFromSpherical(angles).add(target))
    if (reducedMotion || (Math.abs(azimuth) < 0.003 && camera.position.distanceTo(destination.position) < 0.06 &&
        target.distanceTo(destination.target) < 0.06)) {
      camera.position.copy(destination.position)
      controls.current.target.copy(destination.target)
      completed.current = destination
    }
    controls.current.update()
    if (completed.current !== destination) invalidate()
  })

  return <OrbitControls ref={controls} target={landingTarget} enabled={!landing} makeDefault enableDamping minDistance={8} maxDistance={450}
    maxPolarAngle={Math.PI * 0.48} onStart={() => {
      completed.current = destination
      onRoam()
    }} />
}

const labelAnchor = {
  louise: building => [building.size[0] * 0.29, building.height + 2, 0],
  chapel: building => [0, building.height + 1.7, building.size[2] * 0.1],
  catherine: building => [0, building.height + 1.8, 0],
  rear: building => [0, building.height + 1.8, 0],
}

const shifts = [[0, 0], [0, -32], [0, 32], [0, -60], [0, 60], [-45, 0], [45, 0]]
const overviewLabelShifts = [[0, -24], [0, -64], [0, -104], ...shifts]
const civicLabels = [
  { id: 'street', name: 'Merchan Street', position: [4, 0.2, 45] },
  { id: 'river', name: 'Dumacaa River', position: [32, 0.2, -43] },
]

function LabelPositions({ selected, view, refs }) {
  const vector = useMemo(() => new Vector3(), [])
  const axis = useMemo(() => new Vector3(0, 1, 0), [])
  const mobileDock = useMemo(() => window.matchMedia(mobileViewQuery), [])
  useFrame(({ camera, size }) => {
    const occupied = []
    const mobile = mobileDock.matches
    const mobileReset = mobile && view.mode === 'aerial'
    function place(node, point, offsets) {
      const { x, y, z } = point.project(camera)
      const px = (1 + x) * size.width / 2
      const py = (1 - y) * size.height / 2
      const w = node.offsetWidth / 2 + 4
      const h = node.offsetHeight / 2 + 4
      const spot = z < 1 && offsets.map(([dx, dy]) => ({ x: px + dx, y: py + dy, w, h })).find(rect =>
        rect.x > w && rect.x < size.width - w && rect.y > h + (mobile ? 12 : 126) &&
        rect.y < size.height - h - (mobile ? 72 : 39) &&
        !occupied.some(other => Math.abs(other.x - rect.x) < other.w + w && Math.abs(other.y - rect.y) < other.h + h))
      node.style.setProperty('visibility', spot ? 'visible' : 'hidden')
      if (!spot) return
      node.style.setProperty('left', `${spot.x}px`)
      node.style.setProperty('top', `${spot.y}px`)
      occupied.push(spot)
    }

    const ordered = [...buildings].sort((a, b) => Number(b.id === selected) - Number(a.id === selected))
    for (const building of ordered) {
      const node = refs.current[building.id]
      if (!node) continue
      vector.set(...labelAnchor[building.id](building)).applyAxisAngle(axis, building.rotation)
        .add(new Vector3(...building.position))
      place(node, vector, mobileReset ? overviewLabelShifts : shifts)
    }
    for (const marker of civicLabels) {
      const node = refs.current[marker.id]
      if (!node) continue
      if (view.building || mobileReset) node.style.setProperty('visibility', 'hidden')
      else place(node, vector.set(...marker.position), shifts)
    }
  })
  return null
}

const dayColors = ['#bacece', '#f6fbff', '#9e8e75', '#fff1dc'].map(color => new Color(color))
const nightColors = ['#18242e', '#b3c6fb', '#393947', '#a9b9ff'].map(color => new Color(color))
const lightingDuration = 1.4

function CampusLighting({ night, onBlend }) {
  const progress = useRef(Number(night))
  const hemisphere = useRef(null)
  const sun = useRef(null)
  const courtyard = useRef(null)
  const background = useRef(null)
  const fog = useRef(null)
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)'), [])

  useFrame(({ invalidate, camera }, delta) => {
    const target = Number(night)
    const step = delta / lightingDuration
    const next = reducedMotion.matches ? target : progress.current + MathUtils.clamp(target - progress.current, -step, step)
    const blend = MathUtils.smoothstep(next, 0, 1)
    progress.current = next
    onBlend(blend)

    background.current.lerpColors(dayColors[0], nightColors[0], blend)
    fog.current.color.copy(background.current)
    // Keep the campus clear when a narrow viewport needs a more distant camera.
    const fogOffset = Math.max(0, camera.position.length() - 140)
    fog.current.near = 215 + fogOffset
    fog.current.far = 460 + fogOffset
    hemisphere.current.color.lerpColors(dayColors[1], nightColors[1], blend)
    hemisphere.current.groundColor.lerpColors(dayColors[2], nightColors[2], blend)
    hemisphere.current.intensity = MathUtils.lerp(1.95, 0.50, blend)
    sun.current.color.lerpColors(dayColors[3], nightColors[3], blend)
    sun.current.intensity = MathUtils.lerp(2.65, 0.55, blend)
    courtyard.current.intensity = 260 * blend
    courtyard.current.visible = blend > 0
    if (next !== target) invalidate()
  }, -1)

  return <>
    <color ref={background} attach="background" />
    <fog ref={fog} attach="fog" args={['#bacece', 215, 460]} />
    <hemisphereLight ref={hemisphere} />
    <directionalLight ref={sun} castShadow position={[-60, 86, 48]} shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-88} shadow-camera-right={88} shadow-camera-top={83} shadow-camera-bottom={-77}
      shadow-camera-far={230} shadow-normalBias={0.10} shadow-radius={3} />
    <pointLight ref={courtyard} position={[20, 7, 13]} color="#ffc187" distance={42} />
  </>
}

export default function CampusScene({ night, selected, onSelect, onRoam, view, onSceneReady }) {
  const refs = useRef({})
  const lighting = useRef(Number(night))
  return (
    <>
    <Canvas shadows frameloop="demand" dpr={[1, 1.6]} gl={{ toneMapping: ACESFilmicToneMapping }}
      camera={landingCamera} onCreated={() => onSceneReady(true)}
      fallback={<p className="map-fallback">The 3D map requires WebGL. Use the building directory to explore campus details.</p>}>
      <CampusLighting night={night} onBlend={blend => { lighting.current = blend }} />
      <Ground />
      <CampusMotion showBirds={view.mode === 'landing' || !night} />
      {campusStructures.map(building => <CampusBuilding key={building.id} building={building}
        selected={selected === building.id} lighting={lighting} onSelect={onSelect} />)}
      <CameraRig view={view} onRoam={onRoam} />
      {view.mode !== 'landing' && <LabelPositions selected={selected} view={view} refs={refs} />}
    </Canvas>
    {view.mode !== 'landing' && <div className="map-label-layer">
      {civicLabels.map(marker => <span key={marker.id} ref={node => { refs.current[marker.id] = node }}
        className="street-marker">{marker.name}</span>)}
      {buildings.map(building => <button key={building.id} ref={node => { refs.current[building.id] = node }}
        type="button" className={`map-label ${selected === building.id ? 'selected' : ''}`}
        aria-pressed={selected === building.id} onClick={() => onSelect(building.id)}><span />{building.mapLabel}</button>)}
    </div>}
    </>
  )
}

