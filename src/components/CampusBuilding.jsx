import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Object3D, SRGBColorSpace } from 'three'
import { Beam, Box, Panels, Slab } from './Geometry'

const concrete = '#e1ded5'
const charcoal = '#30383a'
const steel = '#bdc6c5'
const glass = '#456572'

function edge(points, index) {
  const [ax, az] = points[index]
  const [bx, bz] = points[(index + 1) % points.length]
  const dx = bx - ax
  const dz = bz - az
  const length = Math.hypot(dx, dz)
  return {
    length,
    position: [(ax + bx) / 2, 0, (az + bz) / 2],
    rotation: [0, Math.atan2(dz, -dx), 0],
  }
}

function Facade({ points, index, children }) {
  const { length, ...transform } = edge(points, index)
  return <group {...transform}>{children(length)}</group>
}

function insetEdges(points, distances) {
  const lines = points.map(([x, z], i) => {
    const [tx, tz] = points[(i + 1) % points.length]
    const dx = tx - x
    const dz = tz - z
    const shift = (distances[i] ?? 0) / Math.hypot(dx, dz)
    return [x - dz * shift, z + dx * shift, dx, dz]
  })
  return lines.map(([x, z, dx, dz], i) => {
    const [px, pz, vx, vz] = lines[(i + lines.length - 1) % lines.length]
    const t = ((px - x) * vz - (pz - z) * vx) / (dx * vz - dz * vx)
    return [x + t * dx, z + t * dz]
  })
}

function Window({ x, y, z, width, height, tint = glass, frame = steel }) {
  return <>
    <Box position={[x, y, z]} size={[width + 0.09, height + 0.09, 0.07]} color={frame} />
    <Box position={[x, y, z + 0.05]} size={[width, height, 0.045]} color={tint} roughness={0.23} metalness={0.35} />
    <Box position={[x, y, z + 0.08]} size={[0.045, height, 0.03]} color={frame} />
  </>
}

function Railing({ length, y, z }) {
  const posts = Math.ceil(length / 0.52)
  return <>
    {[0.27, 0.55, 0.84].map(level =>
      <Box key={level} position={[0, y + level, z]} size={[length, 0.055, 0.055]} color={steel} />)}
    {Array.from({ length: posts + 1 }, (_, i) =>
      <Box key={i} position={[-length / 2 + i * length / posts, y + 0.43, z]} size={[0.045, 0.86, 0.05]} color={steel} />)}
  </>
}

function Sign({ text, width, height = width * 96 / 1024, y, z, ink = '#292e2d' }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 96
    const ctx = canvas.getContext('2d')
    ctx.font = 'bold 68px Arial'
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 512, 48, 990)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [text, ink])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={[0, y, z]}>
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
  </mesh>
}

const louiseCurtainWallRatio = 0.80

function LouiseGlazedFloors({ building, length, corner = false }) {
  const level = building.height / building.floors
  const mainBays = Math.max(1, Math.round(length / 5.2))
  const panesPerBay = corner ? 3 : 4
  const bays = mainBays * panesPerBay
  const bay = length / bays
  return Array.from({ length: building.floors - 1 }, (_, i) => {
    const windowHeight = level * 0.62
    const windowY = level * 0.55
    return <group key={i} position={[0, (i + 1) * level, 0]}>
      <Box position={[0, 0.27, -0.08]} size={[length, 0.67, 0.66]} color="#e6e9e5" />
      {!corner && i < 3 && <Box position={[0, 0.14, 0.258]} size={[length, 0.27, 0.07]} color={charcoal} />}
      <Box position={[0, level * 0.90, -0.40]} size={[length, 0.21, 0.13]} color="#e0e4e1" />
      {Array.from({ length: bays }, (_, panel) => {
        const x = -length / 2 + (panel + 0.5) * bay
          return <group key={panel} position={[x, windowY, -0.44]}>
            <Box size={[bay - 0.025, windowHeight, 0.075]}
            color={['#4d676e', '#596e73', '#394e58'][panel % 3]} roughness={0.24} metalness={0.27} />
            {panel % panesPerBay !== 0 && <Box position={[-bay / 2 + 0.009, 0, 0.047]}
              size={[0.028, windowHeight, 0.037]} color="#dce3e0" />}
            <Box position={[0, windowHeight * 0.29, 0.046]} size={[bay, 0.030, 0.035]} color="#dce3e0" />
        </group>
      })}
        {Array.from({ length: mainBays + 1 }, (_, column) => (
          <Box key={column} position={[(column / mainBays - 0.5) * (length - 0.15), (level + 0.60) / 2, -0.35]}
            size={[corner ? 0.15 : 0.23, level - 0.60, 0.18]} color="#e6e9e5" />
        ))}
      <Railing length={length - 0.12} y={0.60} z={0.14} />
    </group>
  })
}

function Steps({ x = 0, z, width, rise, depth, treads = 4, color = concrete }) {
  return Array.from({ length: treads }, (_, i) => {
    const run = depth * (1 - i / (treads + 1))
    const height = rise * (i + 1) / treads
    return <Box key={i} position={[x, height / 2, z + run / 2]} size={[width, height, run]} color={color} />
  })
}

function AcademicShell({ building, selected, setbacks, groundSetbacks }) {
  const { points, height, floors } = building
  const level = height / floors
  const louise = building.id === 'louise'
  const wall = selected ? '#f7ddab' : building.color
  return <>
    {groundSetbacks && <Slab points={insetEdges(points, groundSetbacks)} height={level} color={wall} />}
    <Slab points={insetEdges(points, setbacks)} y={groundSetbacks ? level : 0}
      height={groundSetbacks ? height - level : height} color={wall} />
    {Array.from({ length: floors }, (_, i) =>
      <Slab key={i} points={points} y={i * level} height={0.27} color={concrete} />)}
    <Slab points={points} y={height} height={0.35} color={louise ? charcoal : concrete} />
    <Slab points={insetEdges(points, Object.fromEntries(points.map((_, i) => [i, 0.2])))}
      y={height + 0.35} height={0.06} color={building.roof} metalness={0.23} />
    {louise && points.map((point, i) => {
      const next = points[(i + 1) % points.length]
      return <Beam key={i} from={[point[0], height + 0.47, point[1]]}
        to={[next[0], height + 0.47, next[1]]} width={0.14} depth={0.39} color={charcoal} />
    })}
  </>
}

const louiseLanding = 0.40
const rampRailHeights = [0.48, 0.85]
const louiseTowerSetback = 0.76

function LouiseCrest({ position, size }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.translate(128, 128)
    for (const [radius, color] of [[115, '#7a232c'], [107, '#ece5df'], [98, '#94232e']]) {
      ctx.beginPath()
      for (let i = 0; i <= 144; i++) {
        const angle = i * Math.PI / 72
        const edge = radius + 5 * Math.cos(angle * 12)
        ctx.lineTo(edge * Math.cos(angle), edge * Math.sin(angle))
      }
      ctx.fillStyle = color
      ctx.fill()
    }
    for (const [radius, color] of [[87, '#d3a09b'], [82, '#962d37'], [64, '#dbcac5'], [58, '#f5ebe6']]) {
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
    }
    ctx.fillStyle = '#9b2934'
    ctx.beginPath()
    ctx.moveTo(0, 38)
    ctx.bezierCurveTo(-32, 17, -42, -4, -22, -13)
    ctx.quadraticCurveTo(-8, -20, 0, -6)
    ctx.quadraticCurveTo(8, -20, 22, -13)
    ctx.bezierCurveTo(42, -4, 32, 17, 0, 38)
    ctx.fill()
    ctx.fillRect(-3, -45, 6, 26)
    ctx.fillRect(-11, -38, 22, 6)
    ctx.fillStyle = '#f1d6d2'
    ctx.font = 'bold 11px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('SACRED HEART', 0, -72)
    ctx.fillText('COLLEGE', 0, 76)
    const crest = new CanvasTexture(canvas)
    crest.colorSpace = SRGBColorSpace
    crest.anisotropy = 4
    return crest
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={position}>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial map={texture} transparent alphaTest={0.25} roughness={0.8} />
  </mesh>
}

function LouiseEndTower({ building, length, selected }) {
  const level = building.height / building.floors
  const height = building.height
  const wall = selected ? '#faf0d8' : '#e8e8e1'
  const crestX = -length * 0.31
  const crestPanelWidth = length * 0.32
  const windowX = length * 0.24
  const windowWidth = length * 0.26
  const claddingX = -length * 0.055
  const claddingWidth = length * 0.19

  return <>
    <Box position={[0, (level + height) / 2, -louiseTowerSetback / 2]}
      size={[length, height - level, louiseTowerSetback]} color={wall} />
    <Box position={[crestX, (level + height) / 2, 0.08]} size={[crestPanelWidth, height - level, 0.18]} color={wall} />
    <Box position={[claddingX, (level + height) / 2, 0.075]}
      size={[claddingWidth, height - level - 0.12, 0.17]} color="#a12b34" />
    {Array.from({ length: 15 }, (_, i) => <Box key={i}
      position={[claddingX, level + (i + 1) * (height - level) / 16, 0.164]}
      size={[claddingWidth, 0.014, 0.012]} color="#bc5153" />)}
    <Box position={[claddingX - claddingWidth * 0.17, (level + height) / 2, 0.164]}
      size={[0.014, height - level - 0.12, 0.012]} color="#bc5153" />
    <LouiseCrest position={[crestX, height - level * 0.32, 0.204]} size={Math.min(2.2, length * 0.31)} />
    {Array.from({ length: building.floors - 1 }, (_, i) => {
      const y = (i + 1) * level
      return <group key={i}>
        <Box position={[windowX, y + level * 0.18, 0.05]} size={[length * 0.38, level * 0.28, 0.13]} color={charcoal} />
        <Window x={windowX} y={y + level * 0.62} z={0.04} width={windowWidth} height={level * 0.36} />
        {[-1, 1].map(side => <Box key={side} position={[windowX + side * windowWidth / 4, y + level * 0.62, 0.127]}
          size={[0.044, level * 0.36, 0.035]} color={steel} />)}
        <Box position={[windowX, y + level * 0.70, 0.127]} size={[windowWidth, 0.045, 0.033]} color={steel} />
        <Box position={[windowX, y + level * 0.33, 0.095]} size={[length * 0.38, 0.11, 0.25]} color={wall} />
        {i > 0 && <Box position={[crestX, y - 0.20, 0.175]}
          size={[crestPanelWidth, 0.044, 0.026]} color="#9f3137" />}
      </group>
    })}
    <Box position={[0, height + 0.21, 0.32]} size={[length + 0.7, 0.32, 0.87]} color={charcoal} />
    <Box position={[0, level - 0.13, 0.23]} size={[length, 0.19, 1.05]} color={charcoal} />
    {[-1, 0, 1].map(bay => <Window key={bay} x={(bay - 0.26) * length * 0.19}
      y={level * 0.50} z={-louiseTowerSetback + 0.06} width={length * 0.185} height={level * 0.61} />)}
    <mesh position={[length * 0.40, level / 2, -0.07]} castShadow receiveShadow>
      <cylinderGeometry args={[0.20, 0.20, level, 20]} />
      <meshStandardMaterial color="#d3d0c6" />
    </mesh>
  </>
}

function LouiseStreetFacade({ building, selected }) {
  const { points, height, floors, accent } = building
  const level = height / floors
  const concreteTrim = selected ? '#faf0d8' : '#e6e7e2'
  return <Facade points={points} index={2}>{length => {
    const bays = 3
    const inset = length * 0.045
    const bay = (length - 2 * inset) / bays
    return <>
      <Box position={[0, height + 0.20, 0.21]} size={[length, 0.32, 0.65]} color="#2c3942" />
      {Array.from({ length: floors - 1 }, (_, floor) => {
        const y = (floor + 1) * level
        return <group key={floor} position={[0, y, 0]}>
          <Box position={[0, level * 0.20, 0.066]} size={[length - inset, level * 0.26, 0.16]} color="#394449" />
          <Box position={[0, level * 0.36, 0.15]} size={[length - inset, 0.14, 0.32]} color={concreteTrim} />
          {Array.from({ length: bays }, (_, index) => {
            const x = -length / 2 + inset + (index + 0.5) * bay
            const width = bay * 0.69
            return <group key={index} position={[x, 0, 0]}>
              <Box position={[0, level * 0.64, 0.028]} size={[width + 0.13, level * 0.43, 0.085]} color={concreteTrim} />
              <Box position={[0, level * 0.64, 0.079]} size={[width, level * 0.38, 0.04]}
                color="#456372" roughness={0.23} metalness={0.25} />
              {[-2, -1, 0, 1, 2].map(mullion => <Box key={mullion}
                position={[mullion * width / 6, level * 0.64, 0.105]} size={[0.052, level * 0.38, 0.034]} color={steel} />)}
              <Box position={[0, level * 0.73, 0.105]} size={[width, 0.049, 0.034]} color={steel} />
            </group>
          })}
        </group>
      })}
      {[1, 2].map(index => {
        const x = -length / 2 + inset + index * bay
        const screenHeight = height - level - 0.18
        const screenWidth = 0.82
        return <group key={index} position={[x, level + screenHeight / 2, 0.1]}>
          <Box size={[screenWidth, screenHeight, 0.13]} color="#647278" />
          {Array.from({ length: 30 }, (_, row) => <Box key={row}
            position={[0, ((row + 0.5) / 30 - 0.5) * screenHeight, 0.095]}
            size={[screenWidth, 0.045, 0.045]} color={steel} castShadow={false} />)}
          {[-1, 1].map(side => <Box key={side} position={[side * screenWidth * 0.49, 0, 0.1]}
            size={[0.05, screenHeight, 0.08]} color={concreteTrim} />)}
        </group>
      })}
      <Box position={[-length / 2 + inset, (height + level) / 2, 0.12]}
        size={[0.30, height - level - 0.2, 0.18]} color={accent} />
    </>
  }}</Facade>
}

function LouiseLeftFacade({ building, selected }) {
  const { points, height, floors } = building
  const level = height / floors
  const white = selected ? '#faf0d8' : '#ebeae3'
  const timber = ['#ba8c63', '#ab7953', '#c29a73']
  return <Facade points={points} index={0}>{length => {
    const bays = 4
    const bay = length / bays
    const panel = bay * 0.73
    return <>
      <Box position={[0, height + 0.16, 0.21]} size={[length, 0.26, 0.64]} color={white} />
      {Array.from({ length: floors - 1 }, (_, i) => (
        <group key={i} position={[0, (i + 1) * level, 0]}>
          {Array.from({ length: bays }, (_, index) => {
            const x = (index + 0.5 - bays / 2) * bay
            return <group key={index} position={[x, 0, 0]}>
              <Box position={[0, level / 2, 0.06]} size={[panel, level - 0.15, 0.13]} color="#59646a" />
              <Box position={[0, level * 0.55, 0.14]} size={[panel * 0.76, level * 0.53, 0.035]}
                color="#3b515c" roughness={0.28} />
              {Array.from({ length: 16 }, (_, row) => <Box key={row}
                position={[((row + 0.5) / 16 - 0.5) * panel, level / 2, 0.27]}
                size={[0.09, level - 0.12, 0.19]} color={timber[(row + index) % timber.length]} />)}
              <Box position={[0, 0.16, 0.38]} size={[panel + 0.08, 0.32, 0.75]} color={white} />
              {Array.from({ length: 8 }, (_, plant) => (
                <mesh key={plant} position={[((plant + 0.5) / 8 - 0.5) * panel, 0.38 + (plant % 3) * 0.05, 0.53]}
                  scale={[panel / 13, 0.22 + (plant % 3) * 0.045, 0.22]} castShadow>
                  <icosahedronGeometry args={[1, 1]} />
                  <meshStandardMaterial color={['#496c3e', '#66874b', '#557748'][plant % 3]} />
                </mesh>
              ))}
            </group>
          })}
        </group>
      ))}
      {Array.from({ length: bays + 1 }, (_, index) => {
        const x = (index - bays / 2) * bay
        const screenWidth = bay * (index === 0 || index === bays ? 0.14 : 0.21)
        const screenHeight = height - level
        return <group key={index} position={[x, level + screenHeight / 2, 0]}>
          <Box position={[0, 0, 0.075]} size={[screenWidth, screenHeight, 0.16]} color="#777e7d" />
          {[-1, 1].map(side => <Box key={side} position={[side * screenWidth * 0.45, 0, 0.20]}
            size={[0.12, screenHeight, 0.36]} color={white} />)}
          {Array.from({ length: 25 }, (_, row) => <Box key={row}
            position={[0, ((row + 0.5) / 25 - 0.5) * screenHeight, 0.235]}
            size={[screenWidth, 0.092, 0.38]} color={white} castShadow={false} />)}
        </group>
      })}
    </>
  }}</Facade>
}

function CourtyardRamp({ x = 0, width, run, rise = louiseLanding, rails = false }) {
  return <group position={[x, 0, 0]}>
    <Box position={[0, rise / 2 - 0.08, run / 2]} rotation={[Math.atan2(rise, run), 0, 0]}
      size={[width, 0.16, Math.hypot(run, rise)]} color="#a39e91" />
    {rails && [-1, 1].map(side => {
      const edgeX = side * (width / 2 - 0.045)
      const railX = side * (width / 2 - 0.14)
      return <group key={side}>
        <Panels triangles={[[[side * width / 2, 0, 0], [side * width / 2, rise, 0], [side * width / 2, 0, run]]]}
          color="#dadbd3" />
        <Beam from={[edgeX, rise + 0.05, 0]} to={[edgeX, 0.05, run]}
          width={0.09} depth={0.10} color={concrete} />
        {rampRailHeights.map(railHeight => <Beam key={railHeight}
          from={[railX, rise + railHeight, 0]} to={[railX, railHeight, run]}
          width={0.042} color={steel} />)}
        {[0, 0.33, 0.67, 1].map(t => <Box key={t} position={[railX, rise * (1 - t) + 0.425, run * t]}
          size={[0.045, 0.85, 0.045]} color={steel} />)}
      </group>
    })}
  </group>
}

function LouiseFirstFloor({ building, setbacks }) {
  const { points, height, floors } = building
  const level = height / floors
  const inner = insetEdges(points, setbacks)
  const walkway = [...points.slice(4), ...inner.slice(4).reverse()]

  return <>
    <Slab points={walkway} y={0.27} height={louiseLanding - 0.27} color="#b2afa4" />
    {[4, 5, 6].map(index => <Facade key={index} points={points} index={index}>{length => {
      const center = index === 5
      const bays = Math.max(3, Math.round(length / 3.6))
      const bay = length / bays
      const back = -setbacks[index]
      const access = length * 0.275
      const border = (length - access) / 2
      return <>
        {!center && <>
          <Box position={[0, level - 0.10, 0.14]} size={[length, 0.23, 0.48]} color={charcoal} />
          {[-1, 1].map(side => <Box key={side} position={[side * (access + border) / 2, 0.39, 0.05]}
            size={[border, 0.78, 0.2]} color="#dadbd3" />)}
          {index === 6 ? <CourtyardRamp width={access} run={2.7} /> :
            <Steps z={0} width={access} rise={louiseLanding} depth={0.96} treads={3} color="#c5bcac" />}
        </>}
        {Array.from({ length: bays }, (_, i) => {
          const x = (i + 0.5 - bays / 2) * bay
          const windowX = x + bay * 0.13
          const windowWidth = bay * 0.40
          const doorX = x - bay * 0.21
          const doorWidth = bay * 0.22
          const frame = '#e1e8e3'
          const hasDoor = !center || ![0, 3, 4].includes(i)
          return <group key={i}>
            <Box position={[x - bay * 0.42, (level + louiseLanding) / 2, -0.34]}
              size={[0.23, level - louiseLanding, 0.25]} color="#b3aea0" />
            <Window x={windowX} y={2.19} z={back + 0.06} width={windowWidth} height={0.86}
              tint="#8fc1d2" frame={frame} />
            <Box position={[windowX, 2.42, back + 0.142]} size={[windowWidth, 0.034, 0.026]} color={frame} />
            {hasDoor && <>
              <Box position={[doorX, louiseLanding + 1.00, back + 0.055]}
                size={[doorWidth + 0.08, 2.00, 0.13]} color="#c2c5ba" />
              <Box position={[doorX, louiseLanding + 0.96, back + 0.12]}
                size={[doorWidth, 1.92, 0.06]} color="#f0efe7" />
              {[-1, 1].map(side => <Box key={side} position={[doorX + side * doorWidth * 0.17, louiseLanding + 1.53, back + 0.153]}
                size={[0.054, 0.28, 0.017]} color="#82969a" />)}
            </>}
          </group>
        })}
      </>
    }}</Facade>)}
  </>
}

function Louise({ building, selected }) {
  const { points, height } = building
  const upperFloorBase = height / building.floors
  const setbacks = { 3: louiseTowerSetback, 4: 0.64, 5: 1.15, 6: 0.64 }
  const groundSetbacks = { ...setbacks, 4: 1.65, 6: 1.65 }
  return <>
    <AcademicShell building={building} selected={selected} setbacks={setbacks} groundSetbacks={groundSetbacks} />
    <LouiseFirstFloor building={building} setbacks={groundSetbacks} />
    {[4, 6].map(index => <group key={index}>
      <Facade points={points} index={index}>{length => {
        const frameWidth = length * (index === 6 ? 0.50 : 0.58)
        return <>
          <LouiseGlazedFloors building={building} length={length} />
          <Box position={[(index === 6 ? -1 : 1) * (length / 2 - 0.34), (height + upperFloorBase) / 2, 0.19]}
            size={[0.68, height - upperFloorBase, 0.58]} color="#c8bda7" />
          <group position={[index === 6 ? -length * 0.22 : 0, 0, 0]}>
            {[height * 0.44, height * 0.57].map(y => <Box key={y} position={[0, y, 0.24]}
              size={[frameWidth, 0.44, 0.19]} color={building.accent} />)}
            {[-1, 1].map(side => <Box key={side} position={[side * (frameWidth / 2 - 0.22), height * 0.505, 0.24]}
              size={[0.44, height * 0.13, 0.19]} color={building.accent} />)}
          </group>
        </>
      }}</Facade>
    </group>)}
    <Facade points={points} index={3}>{length =>
      <LouiseEndTower building={building} length={length} selected={selected} />
    }</Facade>
    <LouiseStreetFacade building={building} selected={selected} />
    <LouiseLeftFacade building={building} selected={selected} />
    <Facade points={points} index={7}>{length => <>
      <Box position={[length * 0.25, height * 0.57, 0.055]} size={[length * 0.35, height * 0.76, 0.16]} color="#637377" />
      {Array.from({ length: 42 }, (_, i) => <Box key={i} position={[length * 0.25, height * (0.2 + i * 0.018), 0.16]}
        size={[length * 0.36, i % 10 === 0 ? 0.19 : 0.055, 0.085]} color={i % 10 === 0 ? building.accent : steel} />)}
      {Array.from({ length: 5 }, (_, i) => <group key={i}>
        <Window x={-length * 0.22} y={(i + 0.63) * height / 5} z={0.11} width={length * 0.32} height={height * 0.079} />
        <Box position={[-length * 0.22, (i + 0.3) * height / 5, 0.10]} size={[length * 0.42, 0.36, 0.15]} color={charcoal} />
      </group>)}
    </>}</Facade>
    <Facade points={points} index={5}>{length => {
      const span = length * 0.89
      const glassSpan = length * louiseCurtainWallRatio
      const returnLength = (length - glassSpan) / 2
      const base = height * 0.215
      const band = height * 0.72
      const palette = ['#f1efdf', '#9caaae', '#617a89', '#c1d3d7', '#52666c']
      return <>
        {[-1, 1].map(side => <group key={side} position={[side * (glassSpan + returnLength) / 2, 0, 0]}>
          <LouiseGlazedFloors building={building} length={returnLength} corner />
        </group>)}
        <Box position={[0, base + band / 2, 0]} size={[glassSpan, band, 0.25]} color="#242f33" />
        {Array.from({ length: 24 }, (_, i) => (
          <group key={i} position={[(i - 11.5) * glassSpan / 24, base, 0.16]}>
            {Array.from({ length: 3 }, (_, j) => {
              const rows = [1 + (i * 5) % 3, 4 + (i * 7) % 3, 8 + (i * 3) % 3]
              const panel = 1 + (i + j * 2) % 3
              return <Box key={j} position={[0, Math.min(11, rows[j] + panel / 2) * band / 12, 0]}
                size={[glassSpan / 25.5, panel * band / 12, 0.055]} color={palette[(i * 3 + j) % palette.length]}
                roughness={j === 1 ? 0.26 : 0.65} metalness={j === 1 ? 0.35 : 0.06} />
            })}
          </group>
        ))}
        <Box position={[0, height * 0.969, 0.01]} size={[glassSpan, height * 0.07, 0.29]} color={concrete} />
        <Sign text="ST. LOUISE DE MARILLAC BLDG." width={glassSpan * 0.45} y={height * 0.966} z={0.18} />
        <Box position={[0, base - 0.04, 0.65]} size={[span, 0.16, 1.9]} color="#696963" />
        <Box position={[0, louiseLanding / 2, 1.15]} size={[span * 0.35, louiseLanding, 2.35]} color={concrete} />
        {[-1, 1].map(side => <group key={side}>
          <Steps x={side * span * 0.278} z={0}
            width={span * 0.202} depth={0.99} rise={louiseLanding} treads={3} />
          <group position={[side * span * 0.408, 0, 0]}>
            <Box position={[0, louiseLanding / 2, 0.98]}
              size={[1.30, louiseLanding, 1.96]} color={concrete} />
            <group position={[side * 0.65, 0, 1.31]} rotation={[0, side * Math.PI / 2, 0]}>
              <CourtyardRamp width={1.28} run={Math.min(3.2, span * 0.12)} rails />
            </group>
            <Box position={[0, louiseLanding + 0.05, 1.91]} size={[1.3, 0.10, 0.10]} color={concrete} />
            {rampRailHeights.map(railHeight => <Box key={railHeight} position={[0, louiseLanding + railHeight, 1.81]}
              size={[1.3, 0.042, 0.042]} color={steel} />)}
            <Box position={[-side * 0.60, louiseLanding + 0.425, 1.81]} size={[0.045, 0.85, 0.045]} color={steel} />
          </group>
        </group>)}
        {[-1, 1].map(side => <Box key={side} position={[side * span * 0.085, louiseLanding + 1.15, 0.25]}
          size={[0.28, 2.3, 0.3]} color={building.accent} />)}
        <Box position={[0, louiseLanding + 2.3, 0.25]} size={[span * 0.17 + 0.28, 0.3, 0.3]} color={building.accent} />
      </>
    }}</Facade>
  </>
}

const chapelPorchSides = [
  { edges: [2, 3, 4], columns: [3, 4], mainEdge: 3, rampEdge: 4, rearDirection: 1, endPanelEdge: 2, rearEdge: 1 },
  { edges: [6, 7, 8], columns: [7, 8], mainEdge: 7, rampEdge: 6, rearDirection: -1, endPanelEdge: 8, rearEdge: 9 },
]

function ChapelSidePorch({ lip, walls, eave, side }) {
  const deck = 0.72
  const soffit = eave - 0.72
  const { edges, columns, mainEdge, rampEdge, rearDirection, endPanelEdge } = side
  const corners = [...edges, (edges.at(-1) + 1) % lip.length]
  const porch = [...corners.map(i => lip[i]), ...corners.map(i => walls[i]).reverse()]
  const verandaPanels = edges.map((_, i) => {
    const start = corners[i]
    const end = corners[i + 1]
    const at = (index, t, lift = 0) => [
      lip[index][0] + (walls[index][0] - lip[index][0]) * t,
      soffit + 0.39 + 0.28 * t + lift,
      lip[index][1] + (walls[index][1] - lip[index][1]) * t,
    ]
    const strip = (low, high, lift = 0) => [
      [at(start, low, lift), at(end, low, lift), at(end, high, lift)],
      [at(start, low, lift), at(end, high, lift), at(start, high, lift)],
    ]
    return { roof: strip(0, 1), joints: Array.from({ length: 6 }, (_, row) => {
      const t = (row + 1) / 7
      return strip(t, t + 0.012, 0.009)
    }).flat() }
  })
  return <>
    <Slab points={porch} height={deck} color="#d2c4ad" />
    <Slab points={porch} y={soffit} height={0.39} color="#a87953" />
    <Panels triangles={verandaPanels.flatMap(panel => panel.roof)} color="#bc5733" />
    <Panels triangles={verandaPanels.flatMap(panel => panel.joints)} color="#a64f2d" />
    {columns.map(index => {
      const [x, z] = lip[index]
      const [backX, backZ] = walls[index]
      return <mesh key={index} position={[x * 0.81 + backX * 0.19, (soffit + deck) / 2, z * 0.81 + backZ * 0.19]}
        castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.24, soffit - deck, 20]} />
        <meshStandardMaterial color="#e5ddc9" />
      </mesh>
    })}
    {edges.map(index => <group key={index}>
      <Facade points={walls} index={index}>{length => {
        const span = length * (index === mainEdge ? 0.79 : 0.68)
        const bays = Math.max(2, Math.round(span / 0.76))
        return <>
          <Box position={[0, (soffit + deck) / 2, 0.026]}
            size={[length - 0.08, soffit - deck, 0.07]} color="#76665b" />
          <Box position={[0, deck + 1.28, 0.085]} size={[span, 2.44, 0.075]} color="#302e2d" />
          {Array.from({ length: bays }, (_, i) => {
            const x = ((i + 0.5) / bays - 0.5) * span
            return <group key={i}>
              <Box position={[x, deck + 0.96, 0.13]} size={[span / bays - 0.08, 1.72, 0.03]} color="#262c2d" roughness={0.35} />
              <Box position={[x, deck + 2.14, 0.13]} size={[span / bays - 0.08, 0.40, 0.03]} color="#3d4646" roughness={0.32} />
            </group>
          })}
        </>
      }}</Facade>
      <Facade points={lip} index={index}>{length => {
        const stairWidth = Math.min(1.7, length * 0.32)
        const railLength = (length - stairWidth) / 2
        if (index === mainEdge) return <>
          <Steps z={0} width={stairWidth} depth={1.32} rise={deck} color="#c6b9a3" />
          {[-1, 1].map(direction => {
            const x = direction * stairWidth * 0.46
            return <group key={direction}>
              <Beam from={[x, deck + 0.82, 0.12]} to={[x, 0.92, 1.26]} width={0.067} color="#8e5e46" />
              <Box position={[x, deck + 0.4, 0.12]} size={[0.045, 0.8, 0.045]} color={charcoal} />
              <Box position={[x, 0.52, 1.26]} size={[0.045, 0.8, 0.045]} color={charcoal} />
            </group>
          })}
          {[-1, 1].map(direction => <ChapelPorchRail key={direction}
            length={railLength} x={direction * (stairWidth + railLength) / 2}
            deck={deck} planted />)}
        </>
        if (index === rampEdge) {
          const width = 1.28
          const start = -rearDirection * (length / 2 - 0.16)
          return <>
            <Box position={[start - rearDirection * 0.33, deck / 2, 0.31]}
              size={[0.66, deck, 1.9]} color="#d2c4ad" />
            <group position={[start, 0, width / 2]} rotation={[0, rearDirection * Math.PI / 2, 0]}>
              <CourtyardRamp width={width} run={length - 0.27} rise={deck} rails />
            </group>
            <ChapelPorchRail length={length - 0.55} x={rearDirection * 0.275} deck={deck} />
          </>
        }
        if (index === endPanelEdge) return <>
          <ChapelPorchRail length={length * 0.61} x={-rearDirection * length * 0.195} deck={deck} />
          <ChapelShrubBorder length={length - 0.16} />
          <Box position={[rearDirection * length * 0.305, deck + 0.40, -0.055]}
            size={[length * 0.39, 0.80, 0.16]} color="#b63735" />
        </>
        return <ChapelPorchRail length={length} deck={deck} />
      }}</Facade>
    </group>)}
  </>
}

function ChapelPorchRail({ length, x = 0, deck, planted = false }) {
  const sections = Math.max(4, Math.round(length / 0.47))
  return <group position={[x, 0, 0]}>
    <Box position={[0, deck + 0.83, -0.05]} size={[length, 0.055, 0.086]} color="#915e47" />
    <Box position={[0, deck + 0.12, -0.05]} size={[length, 0.036, 0.036]} color={charcoal} />
    {Array.from({ length: sections }, (_, i) => {
      const x = ((i + 0.5) / sections - 0.5) * length
      return <group key={i} position={[x, deck, -0.05]}>
        {[-0.14, 0.14].map(offset => <Box key={offset} position={[offset, 0.43, 0]}
          size={[0.027, 0.80, 0.027]} color={charcoal} />)}
        {[0.32, 0.60].map(y => <mesh key={y} position={[0, y, 0]}>
          <torusGeometry args={[0.097, 0.013, 5, 12]} />
          <meshStandardMaterial color="#4f514d" />
        </mesh>)}
      </group>
    })}
    {planted && <ChapelShrubBorder length={length} />}
  </group>
}

function ChapelShrubBorder({ length }) {
  const shrubs = Math.max(1, Math.round(length / 0.49))
  return <>
    <Box position={[0, 0.015, 0.42]} size={[length * 0.95, 0.06, 0.68]} color="#777360" />
    {Array.from({ length: shrubs }, (_, i) => <mesh key={i}
      position={[((i + 0.5) / shrubs - 0.5) * length * 0.92, 0.34 + (i % 3) * 0.07, 0.39]}
      scale={[0.29, 0.43 + (i % 3) * 0.07, 0.25]} castShadow>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color={['#567146', '#667d43', '#526842'][i % 3]} />
    </mesh>)}
  </>
}

function ChapelRoofSection({ faces, color, courses }) {
  const joints = faces.flatMap(([a, b, peak]) => {
    const at = (point, t) => point.map((value, axis) => value + (peak[axis] - value) * t + (axis === 1 ? 0.012 : 0))
    return Array.from({ length: courses }, (_, i) => {
      const t = (i + 1) / (courses + 1)
      const lowA = at(a, t)
      const lowB = at(b, t)
      const highA = at(a, t + 0.006)
      const highB = at(b, t + 0.006)
      return [[lowA, lowB, highA], [lowB, highB, highA]]
    }).flat()
  })
  return <>
    <Panels triangles={faces} color={color} />
    <Panels triangles={joints} color="#ab532e" />
  </>
}

function ChapelEntranceDoor() {
  const width = 2.5
  const height = 2.84
  const base = 0.73
  const center = base + height / 2
  return <>
    <Box position={[0, center, 0.07]} size={[width + 0.23, height + 0.18, 0.20]} color="#e1ded1" />
    <Box position={[0, center, 0.18]} size={[width, height, 0.09]} color="#372c28" roughness={0.92} />
    {[-1, 1].map(side => <group key={side}>
      <Box position={[side * width / 4, center, 0.23]} size={[width / 2 - 0.025, height - 0.025, 0.025]} color="#423530" />
      {Array.from({ length: 18 }, (_, i) => <Box key={i}
        position={[side * ((i + 0.5) * width / 36), center, 0.246]}
        size={[0.021, height - 0.055, 0.016]} color="#514139" castShadow={false} />)}
      <Box position={[side * 0.092, base + 1.24, 0.268]} size={[0.034, 0.29, 0.055]} color="#232222" />
    </group>)}
  </>
}

function ChapelRearSide({ walls, eave, side }) {
  const { rearDirection, rearEdge } = side
  return <Facade points={walls} index={rearEdge}>{length => {
    const plinth = 0.72
    const claddingWidth = length * 0.46
    const claddingX = rearDirection * (length - claddingWidth) / 2
    const windowX = -rearDirection * length * 0.29
    return <>
      <Box position={[0, plinth / 2, 0.06]} size={[length, plinth, 0.15]} color="#bcb1a0" />
      {[0.16, 0.31, 0.46, 0.61].map(y => <Box key={y} position={[0, y, 0.138]}
        size={[length, 0.013, 0.009]} color="#9c9182" />)}
      <Box position={[0, (plinth + eave) / 2, 0.035]} size={[length, eave - plinth, 0.07]} color="#e0dacc" />
      <Box position={[claddingX, (plinth + eave) / 2, 0.095]} size={[claddingWidth, eave - plinth, 0.10]} color="#756053" />
      {Array.from({ length: 17 }, (_, i) => <Box key={i} position={[claddingX + (i / 18 - 0.445) * claddingWidth, (plinth + eave) / 2, 0.149]}
        size={[0.013, eave - plinth, 0.012]} color="#5e4c43" castShadow={false} />)}
      <Box position={[windowX, eave * 0.56, 0.077]} size={[length * 0.19, 1.03, 0.045]} color="#2b2928" />
      <Box position={[windowX, eave * 0.56, 0.105]} size={[length * 0.162, 0.88, 0.026]} color="#233439" roughness={0.27} />
      <Box position={[windowX, eave * 0.56, 0.126]} size={[0.036, 0.91, 0.024]} color="#3c3b38" />
    </>
  }}</Facade>
}

function useNightFixture(lighting, intensity, glow) {
  const lamp = useRef(null)
  const material = useRef(null)
  useFrame(() => {
    const blend = lighting.current
    lamp.current.intensity = intensity * blend
    lamp.current.visible = blend > 0
    material.current.emissiveIntensity = glow * blend
  })
  return { lamp, material }
}

function ChapelFacadeLight({ height, recess, lighting }) {
  const { lamp, material } = useNightFixture(lighting, 360, 2.2)
  const target = useMemo(() => {
    const aim = new Object3D()
    aim.position.set(0, 2.65, -recess + 0.14)
    return aim
  }, [recess])
  const mountHeight = height * 0.88 - 0.23
  return <>
    <Box position={[0, mountHeight, 1.12]} size={[0.27, 0.13, 0.25]} color="#544a40" />
    <mesh position={[0, mountHeight - 0.073, 1.12]}>
      <cylinderGeometry args={[0.083, 0.083, 0.024, 20]} />
      <meshStandardMaterial ref={material} color="#ddd4bf" emissive="#ffd1a0" />
    </mesh>
    <primitive object={target} />
    <spotLight ref={lamp} position={[0, mountHeight - 0.10, 1.12]} target={target}
      color="#ffcf95" distance={13} angle={0.54} penumbra={0.72} />
  </>
}

function Chapel({ building, selected, lighting }) {
  const { points, height } = building
  const eave = height * 0.49
  const entranceRecess = 2
  const walls = insetEdges(points, { 1: 0.41, 2: 1.13, 3: 1.24, 4: 0.86, 5: entranceRecess + 0.35, 6: 0.86, 7: 1.24, 8: 1.13, 9: 0.41 })
  const lip = insetEdges(points, { 1: -0.55, 2: -0.55, 3: -0.82, 4: -0.74, 6: -0.74, 7: -0.82, 8: -0.55, 9: -0.55 })
  const front = Math.max(...points.map(([, z]) => z))
  const ring = points.map(([x, z]) => [x * 1.05, eave, Math.min(z * 1.05, front - entranceRecess - 0.20)])
  const [rearLeft, rearRight, rightShoulder] = ring
  const leftShoulder = ring.at(-1)
  const centerX = (rightShoulder[0] + leftShoulder[0]) / 2
  const ridgeHeight = height * 0.75
  const rearRidge = [centerX, ridgeHeight, (rearLeft[2] + rearRight[2]) / 2 + 1.32]
  const frontRidge = [centerX, ridgeHeight, (rightShoulder[2] + leftShoulder[2]) / 2 + building.size[2] * 0.26]
  const roofFaces = ring.map((point, i) => [point, ring[(i + 1) % ring.length], i === 0 || i === 1 || i === 9 ? rearRidge : frontRidge])
  roofFaces.push([frontRidge, rearRidge, rightShoulder], [rearRidge, frontRidge, leftShoulder])
  const width = building.size[0] * 0.83
  const curve = Array.from({ length: 13 }, (_, i) => {
    const angle = Math.PI * i / 12
    return [Math.cos(angle), Math.sin(angle)]
  })
  return <>
    <Slab points={walls} height={eave} color={selected ? '#f7ddab' : building.color} />
    <Slab points={ring.map(([x, , z]) => [x, z])} y={eave - 0.19} height={0.19} color="#966848" />
    <ChapelRoofSection faces={roofFaces} color={building.roof} courses={19} />
    <Beam from={rearRidge} to={frontRidge} width={0.07} color="#c4683c" />
    {chapelPorchSides.map(side => <group key={side.mainEdge}>
      <ChapelSidePorch lip={lip} walls={walls} eave={eave} side={side} />
      <ChapelRearSide walls={walls} eave={eave} side={side} />
    </group>)}
    <Facade points={walls} index={0}>{length => {
      const panelWidth = length * 0.39
      const flankWidth = (length * 0.68 - panelWidth) / 2 - 0.055
      const radius = Math.min(0.85, panelWidth * 0.18)
      return <>
        {[-1, 1].map(side => <Window key={side} x={side * (panelWidth + flankWidth + 0.055) / 2}
          y={eave * 0.62} z={0.03} width={flankWidth} height={eave * 0.38} />)}
        <Box position={[0, eave / 2, 0.045]} size={[panelWidth, eave, 0.10]} color="#95948e" />
        <mesh position={[0, eave * 0.70, 0.107]}>
          <circleGeometry args={[radius, 40]} />
          <meshStandardMaterial color="#253940" roughness={0.26} metalness={0.28} />
        </mesh>
        <mesh position={[0, eave * 0.70, 0.116]}>
          <ringGeometry args={[radius * 0.91, radius * 1.04, 40]} />
          <meshStandardMaterial color="#c3c1b9" />
        </mesh>
      </>
    }}</Facade>
    <group position={[0, 0, front + 0.13]}>
      {[0, 1, 2].map(i => {
        const z = 1.42 - i * 1.12
        const half = width * (0.51 - i * 0.022)
        const top = height * (0.88 + i * 0.054)
        const a = [-half, 0.9 + i * 1.15, z]
        const b = [0, top, z]
        const c = [half, a[1], z]
        const depth = i === 2 ? front + 0.13 + z - frontRidge[2] + 0.20 : [2.35, 2.75][i]
        const ridgeDrop = i === 2 ? top - ridgeHeight + 0.12 : [0.44, 0.59][i]
        const back = ([x, y, frontZ]) => {
          const shoulder = Math.abs(x) / half
          return [x * (i === 2 ? 0.96 : 1), y + shoulder * 0.12 - (1 - shoulder) * ridgeDrop, frontZ - depth]
        }
        const roof = [[a, b, back(b)], [a, back(b), back(a)], [b, c, back(c)], [b, back(c), back(b)]]
        const courses = [a, c].flatMap(eavePoint => Array.from({ length: 14 }, (_, course) => {
          const pointAt = t => [eavePoint[0] * (1 - t), eavePoint[1] + t * (top - eavePoint[1]) + 0.017, z]
          const low = pointAt((course + 1) / 15)
          const high = pointAt((course + 1.10) / 15)
          return [[low, high, back(high)], [low, back(high), back(low)]]
        }).flat())
        return <group key={i}>
          <Panels triangles={roof} color={i === 1 ? '#c26337' : building.roof} />
          <Panels triangles={courses} color="#9f492c" />
          <Beam from={a} to={b} width={0.24} depth={0.40} color="#ad805c" />
          <Beam from={b} to={c} width={0.24} depth={0.40} color="#ad805c" />
          {[a, c].map(point => <Beam key={point[0]} from={point} to={back(point)} width={0.14} color="#ac774e" />)}
          <Beam from={b} to={back(b)} width={0.095} color="#ca6e40" />
        </group>
      })}
      <ChapelFacadeLight height={height} recess={entranceRecess} lighting={lighting} />
      <Box position={[0, 0.365, -entranceRecess / 2]} size={[width * 0.88, 0.73, entranceRecess + 0.46]} color="#c7bca7" />
      <group position={[0, 0, -entranceRecess]}>
        <Panels triangles={[[[-width * 0.39, eave - 0.2, -0.05], [width * 0.39, eave - 0.2, -0.05], [0, height * 0.84, -0.05]]]} color={building.color} />
        <Box position={[0, 2.44, -0.06]} size={[width * 0.68, 3.95, 0.21]} color="#c2b69e" />
        <ChapelEntranceDoor />
        <Sign text="SACRED HEART CHAPEL" width={2.7} y={3.86} z={0.08} />
        {[-1, 1].map(side => {
          const x = side * width * 0.21
          return <group key={side}>
            <Box position={[x, 2.48, 0.065]} size={[1.01, 2.74, 0.07]} color="#302c29" />
            <Box position={[x, 2.48, 0.111]} size={[0.88, 2.60, 0.036]} color="#243438" roughness={0.22} metalness={0.28} />
            <Box position={[x, 3.35, 0.139]} size={[0.88, 0.045, 0.028]} color="#302c29" />
          </group>
        })}
        <mesh position={[0, eave + 0.61, 0.03]}>
          <circleGeometry args={[0.65, 40]} />
          <meshStandardMaterial color="#253a43" roughness={0.25} metalness={0.38} />
        </mesh>
        <mesh position={[0, eave + 0.61, 0.075]}>
          <ringGeometry args={[0.60, 0.68, 40]} />
          <meshStandardMaterial color="#e0d2bc" />
        </mesh>
      </group>
      {Array.from({ length: 4 }, (_, i) => <Slab key={i}
        points={curve.map(([x, z]) => [x * width * (0.55 - i * 0.027), z * (2.65 - i * 0.43) + 0.2]).reverse()}
        height={(i + 1) * 0.18} color="#c7bca7" />)}
      {[-1, 1].map(side => <group key={side}>
        <Beam from={[side * 0.94, 1.53, 0.42]} to={[side * 0.94, 0.96, 2.72]} width={0.053} color={steel} />
        {[0.42, 2.72].map(z => <Box key={z} position={[side * 0.94, z > 1 ? 0.52 : 1.12, z]}
          size={[0.055, 0.82, 0.055]} color={steel} />)}
      </group>)}
    </group>
  </>
}

const catherineHallDepth = 2.7
const catherineReturnDepth = 0.86
const catherineLanding = 0.64

function CorridorLight({ position, lighting }) {
  const { lamp, material } = useNightFixture(lighting, 40, 1.65)
  return <group position={position}>
    <Box size={[0.62, 0.14, 0.23]} color="#c5c2b4" />
    <mesh position={[0, -0.08, 0]}>
      <boxGeometry args={[0.52, 0.03, 0.17]} />
      <meshStandardMaterial ref={material} color="#ded9ca" emissive="#ffe1b4" />
    </mesh>
    <pointLight ref={lamp} position={[0, -0.17, 0]} color="#ffdbab" distance={8.4} />
  </group>
}

function CatherineHallways({ building, length, lighting }) {
  const level = building.height / building.floors
  const bays = 8
  const bay = length / bays
  const back = -catherineHallDepth

  return Array.from({ length: building.floors }, (_, floor) => {
    const y = floor * level
    const walkingSurface = floor === 0 ? catherineLanding : 0.27
    const clearance = level - walkingSurface
    return <group key={floor} position={[0, y, 0]}>
      {floor === 0 && <Box position={[0, (catherineLanding + 0.27) / 2, back / 2]}
        size={[length, catherineLanding - 0.27, catherineHallDepth]} color={concrete} />}
      <Box position={[0, walkingSurface - 0.135, 0.23]} size={[length + 0.12, 0.27, 0.58]} color="#e5e5dd" />
      <Box position={[0, walkingSurface + 0.014, back / 2]} size={[length - 0.08, 0.028, catherineHallDepth - 0.05]} color="#966b57" />
      <Box position={[0, walkingSurface + clearance / 2, back + 0.02]} size={[length - 0.08, clearance, 0.055]} color="#8f8b7f" />
      {[-1, 1].map(side => <CorridorLight key={side}
        position={[side * length * 0.24, level - 0.07, back * 0.52]} lighting={lighting} />)}
      {Array.from({ length: bays + 1 }, (_, i) =>
        <Box key={i} position={[(i - bays / 2) * bay, walkingSurface + clearance / 2, -0.12]}
          size={[0.26, clearance, 0.28]} color="#e5e5dd" />)}
      {Array.from({ length: bays }, (_, i) => {
        const x = (i + 0.5 - bays / 2) * bay
        const openAtLanding = floor === 0 && i >= 2 && i <= 5
        return <group key={i} position={[x, walkingSurface, 0]}>
          {!openAtLanding && <>
            <Box position={[0, 0.32, -0.12]} size={[bay - 0.26, 0.64, 0.14]} color="#9d9890" />
            <Box position={[0, 0.16, -0.045]} size={[bay - 0.26, 0.07, 0.023]} color="#a77c73" />
            <Box position={[0, 0.66, -0.12]} size={[bay - 0.26, 0.053, 0.16]} color="#746e64" />
          </>}
          <Window x={bay * (i % 2 ? 0.20 : 0.03)} y={1.67} z={back + 0.075}
            width={bay * (i % 2 ? 0.51 : 0.80)} height={1.03} />
          {i % 2 === 1 && <>
            <Box position={[-bay * 0.24, 1.03, back + 0.078]} size={[bay * 0.38, 2.06, 0.08]} color="#4d968f" />
            <Box position={[-bay * 0.24, 1.03, back + 0.125]} size={[0.023, 2.06, 0.019]} color="#49635d" />
          </>}
        </group>
      })}
    </group>
  })
}

function CatherineCornerGallery({ building, length, index }) {
  const level = building.height / building.floors
  const white = '#e7e8e1'
  const glassWidth = length * 0.90
  return <>
    <Box position={[0, catherineLanding / 2, -catherineReturnDepth / 2]}
      size={[length, catherineLanding, catherineReturnDepth + 0.42]} color={white} />
    <Box position={[0, catherineLanding + 0.32, -0.10]} size={[length - 0.08, 0.64, 0.14]} color="#a19a8f" />
    <Box position={[0, catherineLanding + 0.65, -0.10]} size={[length - 0.08, 0.048, 0.16]} color="#706b65" />
    <Window x={0} y={catherineLanding + 1.44} z={-catherineReturnDepth + 0.05} width={length * 0.82} height={1.46} />
    <Box position={[(index === 6 ? -1 : 1) * (length / 2 - 0.10), (level + catherineLanding) / 2, -0.08]}
      size={[0.24, level - catherineLanding, 0.34]} color={white} />
    {Array.from({ length: building.floors - 1 }, (_, i) => <group key={i} position={[0, (i + 1) * level, 0]}>
      <Box position={[0, level / 2, 0.037]} size={[length, level, 0.08]} color={white} />
      <Box position={[0, 0.17, 0.18]} size={[length + 0.10, 0.28, 0.52]} color={white} />
      <Box position={[0, level * 0.36, 0.081]} size={[glassWidth, level * 0.25, 0.073]} color="#93877b" />
      <Window x={0} y={level * 0.64} z={0.10} width={glassWidth} height={level * 0.43} />
      {[-3, -2, -1, 1, 2, 3].map(bar => <Box key={bar} position={[bar * glassWidth / 8, level * 0.64, 0.192]}
        size={[0.044, level * 0.43, 0.03]} color={steel} />)}
    </group>)}
    <Box position={[0, building.height + 0.24, 0.12]} size={[length + 0.10, 0.49, 0.45]} color={white} />
  </>
}

function Catherine({ building, selected, lighting }) {
  const { points, height } = building
  const [width] = building.size
  const ribs = Array.from({ length: Math.floor(width / 0.36) }, (_, i) => {
    const x = (i + 1) * 0.36 - width / 2
    const crossings = points.flatMap(([ax, az], j) => {
      const [bx, bz] = points[(j + 1) % points.length]
      if ((ax > x) === (bx > x)) return []
      return [az + (bz - az) * (x - ax) / (bx - ax)]
    }).sort((a, b) => a - b)
    return crossings.flatMap((start, j) => j % 2 || j + 1 >= crossings.length || crossings[j + 1] - start < 0.4 ? [] : [
      <Box key={`${i}-${j}`} position={[x, height + 0.42, (start + crossings[j + 1]) / 2]}
        size={[0.045, 0.035, crossings[j + 1] - start - 0.35]} color="#4a8a7e" castShadow={false} />,
    ])
  })
  return <>
    <AcademicShell building={building} selected={selected} setbacks={{ 5: catherineHallDepth }}
      groundSetbacks={{ 5: catherineHallDepth, 6: catherineReturnDepth, 7: catherineReturnDepth }} />
    {ribs}
    {[6, 7].map(index => <Facade key={index} points={points} index={index}>{length =>
      <CatherineCornerGallery building={building} length={length} index={index} />
    }</Facade>)}
    <Facade points={points} index={5}>{length => <>
      <CatherineHallways building={building} length={length} lighting={lighting} />
      <Box position={[0, height + 0.19, 0.10]} size={[length, 0.38, 0.17]} color={building.roof} />
      <Box position={[0, height - 0.27, 0.10]} size={[length, 0.65, 0.18]} color="#a5b5b3" />
      <Box position={[0, height - 0.63, 0.23]} size={[length, 0.14, 0.42]} color="#e5e5dd" />
      <Sign text="ST. CATHERINE LABOURE BLDG." width={length * 0.66} y={height - 0.28} z={0.207} ink="#4d5555" />
      <Box position={[0, catherineLanding / 2, 1.05]} size={[length * 0.27, catherineLanding, 2.2]} color="#e2ded1" />
      <Box position={[0, catherineLanding - 0.025, 1.05]} size={[length * 0.255, 0.06, 2.07]} color={building.accent} />
      {[-1, 1].map(side => <group key={side}>
        <Steps x={side * length * 0.19} z={0} width={length * 0.11}
          rise={catherineLanding} depth={2.12} color="#b39a91" />
        <Box position={[side * length * 0.125, 0.37, 1.97]} size={[0.30, 0.74, 0.30]} color="#e2ded1" />
      </group>)}
    </>}</Facade>
    {[3, 8].map(index => <Facade key={index} points={points} index={index}>{length => {
      const level = height / building.floors
      const width = length * 0.69
      const openingHeight = level * 0.43
      return <>
        <Box position={[0, height / 2, 0.035]} size={[length, height, 0.07]} color={selected ? '#f4ecda' : '#e7e7df'} />
        {Array.from({ length: building.floors }, (_, i) => <group key={i} position={[0, i * level, 0]}>
          <Box position={[0, 0.19, 0.23]} size={[length + 0.08, 0.25, 0.54]} color="#e5e5dd" />
          <Box position={[0, 1.26, 0.095]} size={[width, 0.48, 0.07]} color="#918980" />
          <Window x={0} y={level * 0.64} z={0.08} width={width} height={openingHeight} />
          {[-2, -1, 1, 2].map(bar => <Box key={bar} position={[bar * width / 6, level * 0.64, 0.17]}
            size={[0.045, openingHeight, 0.036]} color={steel} />)}
        </group>)}
      </>
    }}</Facade>)}
  </>
}

function RearCorridors({ building, length, depth, bays, lighting }) {
  const level = building.height / building.floors
  const spacing = length / bays
  const fixtures = Math.max(1, Math.round(length / 11))
  return Array.from({ length: building.floors }, (_, i) => (
    <group key={i} position={[0, i * level, 0]}>
      <Box position={[0, 0.14, 0.035]} size={[length, 0.28, 0.20]} color="#d0d1c8" />
      <Box position={[0, level / 2, -depth + 0.025]} size={[length - 0.10, level, 0.055]} color="#898b82" />
      {Array.from({ length: fixtures }, (_, index) => <CorridorLight key={index}
        position={[((index + 0.5) / fixtures - 0.5) * length, level - 0.07, -depth * 0.55]} lighting={lighting} />)}
      {Array.from({ length: bays }, (_, bay) => {
        const x = (bay + 0.5 - bays / 2) * spacing
        return <group key={bay} position={[x, 0, 0]}>
          <Box position={[-spacing / 2 + 0.11, level / 2, -0.10]} size={[0.22, level, 0.24]} color="#d4d5cd" />
          <Box position={[0.07, 0.47, -0.12]} size={[spacing - 0.24, 0.62, 0.13]} color="#a1a19a" />
          <Box position={[0.07, 0.79, -0.12]} size={[spacing - 0.24, 0.055, 0.13]} color="#6a736c" />
          <Window x={spacing * 0.16} y={level * 0.65} z={-depth + 0.07} width={spacing * 0.43} height={level * 0.39} />
          <Box position={[-spacing * 0.24, level * 0.46, -depth + 0.075]}
            size={[spacing * 0.24, level * 0.72, 0.07]} color="#837466" />
        </group>
      })}
    </group>
  ))
}

function RearAnnex({ length, roof }) {
  const half = length / 2
  const eaves = 2.65
  const width = 1.64
  const ridge = 3.20
  const a = [-half, eaves, -width]
  const b = [half, eaves, -width]
  const c = [half, eaves, width]
  const d = [-half, eaves, width]
  const peakA = [-half, ridge, 0]
  const peakB = [half, ridge, 0]
  return <>
    <Box position={[0, eaves / 2, 0]} size={[length - 0.12, eaves, width * 2 - 0.15]} color="#bbbeb4" />
    <Panels triangles={[[a, b, peakB], [a, peakB, peakA], [d, c, peakB], [d, peakB, peakA]]} color={roof} />
    <Panels triangles={[[a, d, peakA], [b, c, peakB]]} color="#a4ac9f" />
    {[-1, 1].map(side => <Box key={side} position={[0, eaves - 0.045, side * width]}
      size={[length, 0.11, 0.13]} color="#355c50" />)}
    <group position={[0, 0, -width + 0.055]} rotation={[0, Math.PI, 0]}>
      {Array.from({ length: 5 }, (_, i) => <Window key={i} x={(i - 2) * length / 5.6}
        y={1.49} z={0.026} width={length * 0.11} height={0.85} />)}
    </group>
    <group position={[half - 0.03, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <Window x={0} y={1.48} z={0.028} width={width * 1.28} height={1.10} />
      {[-3, -2, -1, 1, 2, 3].map(bar => (
        <Box key={bar} position={[bar * width * 0.15, 1.48, 0.12]} size={[0.033, 1.11, 0.033]} color="#d6d8ce" />
      ))}
    </group>
  </>
}

function RearEntranceFacade({ building, length, depth }) {
  const level = building.height / building.floors
  const bay = length / 3
  const white = '#d7d9d3'
  const glassWidth = bay * 0.74
  const windowZ = -depth + 0.08
  return <>
    <Box position={[0, building.height + 0.21, 0.21]}
      size={[length + 0.46, 0.32, 0.76]} color={white} />
    <Box position={[0, building.height + 0.40, -0.42]}
      size={[length * 0.91, 0.48, 0.21]} color="#c6c9c2" />
    <Box position={[0, building.height + 0.65, -0.42]}
      size={[length * 0.91, 0.047, 0.24]} color="#4d625c" />
    {Array.from({ length: building.floors }, (_, floor) => {
      const ground = floor === 0
      const windowHeight = ground ? level * 0.47 : level * 0.36
      const windowY = ground ? level * 0.56 : level * 0.58
      return <group key={floor} position={[0, floor * level, 0]}>
        {floor > 0 && <Box position={[0, 0.13, 0.19]} size={[length + 0.40, 0.25, 0.73]} color={white} />}
        {[0, 1, 2, 3].map(post => (
          <Box key={post} position={[(post / 3 - 0.5) * (length - 0.2), level / 2, -0.04]}
            size={[0.24, level, 0.33]} color={white} />
        ))}
        {[-1, 0, 1].map(index => <group key={index} position={[index * bay, 0, 0]}>
          <Box position={[0, 0.37, -0.10]} size={[bay - 0.25, 0.65, 0.14]} color="#a5a196" />
          <Box position={[0, 0.64, -0.024]} size={[bay * 0.66, 0.10, 0.025]} color="#aa8273" />
          <Box position={[0, 0.72, -0.09]} size={[bay - 0.25, 0.065, 0.16]} color="#565b55" />
          {index !== -1 && <>
            <Box position={[0, level / 2, -depth + 0.035]} size={[bay - 0.03, level, 0.07]} color="#888c86" />
            <Window x={0} y={windowY} z={windowZ} width={glassWidth} height={windowHeight}
              tint={ground ? '#60787e' : '#789cae'} frame="#d6dedb" />
            <Box position={[0, windowY + windowHeight * 0.27, windowZ + 0.105]}
              size={[glassWidth, 0.037, 0.027]} color="#d6dedb" />
            {(ground ? [-3, -2, -1, 1, 2, 3] : [-1, 1]).map(bar => (
              <Box key={bar} position={[bar * glassWidth / (ground ? 8 : 4), windowY, windowZ + 0.109]}
                size={[0.033, windowHeight, 0.030]} color="#d6dedb" />
            ))}
            {ground && index === 0 && <>
              <Box position={[0, level * 0.87, windowZ + 0.04]}
                size={[glassWidth, 0.32, 0.06]} color="#d5d0c5" />
              <Sign text="NET CENTER" width={glassWidth * 0.88} y={level * 0.87} z={windowZ + 0.074} ink="#7f3938" />
            </>}
          </>}
        </group>)}
      </group>
    })}
  </>
}

function RearExteriorStair({ level }) {
  const run = 3.6
  const width = 0.86
  return [0, 1].map(floor => {
    const direction = floor === 0 ? 1 : -1
    const suspended = floor === 0
    const flightRun = suspended ? run / 2 : run
    const rise = suspended ? level / 2 : level
    const treads = suspended ? 7 : 14
    const end = direction * (flightRun + 0.28)
    return <group key={floor} position={[suspended ? run / 2 : run, suspended ? level / 2 : level, 0]}>
      {Array.from({ length: treads }, (_, i) => (
        <Box key={i} position={[direction * (i + 0.5) * flightRun / treads, i * rise / treads, 0]}
          size={[flightRun / treads + 0.04, 0.055, width]} color="#a9aaa2" />
      ))}
      {[-1, 1].map(side => {
        const z = side * width / 2
        return <group key={side}>
          <Beam from={[0, 0, z]} to={[direction * flightRun, rise, z]} width={0.072} color="#929891" />
          <Beam from={[0, 0.86, z]} to={[direction * flightRun, rise + 0.84, z]} width={0.047} color="#ccd0c7" />
          {[0, 0.33, 0.67, 1].map(t => <Box key={t} position={[direction * flightRun * t, rise * t + 0.43, z]}
            size={[0.049, 0.86, 0.049]} color="#ccd0c7" />)}
        </group>
      })}
      <Box position={[end, rise, -0.34]} size={[0.90, 0.11, 1.47]} color="#a9aaa2" />
      <Beam from={[end, rise - 0.67, -1.03]} to={[end, rise - 0.07, -0.12]} width={0.085} color="#91988f" />
    </group>
  })
}

function RearCampusBuilding({ building, selected, lighting }) {
  const { points, height } = building
  const mainDepth = 1.78
  const returnDepth = 0.92
  const entranceDepth = 1.20
  return <>
    <AcademicShell building={building} selected={selected} setbacks={{ 0: mainDepth, 1: returnDepth, 12: entranceDepth }} />
    <Facade points={points} index={0}>{length => <>
      <RearCorridors building={building} length={length} depth={mainDepth} bays={Math.round(length / 3.35)} lighting={lighting} />
      <Box position={[0, height + 0.16, 0.16]} size={[length, 0.34, 0.52]} color="#c9cbc3" />
      <Box position={[0, height + 0.29, 0.37]} size={[length * 0.31, 0.56, 0.18]} color="#d9dbd3" />
      <Sign text={building.name.toUpperCase()} width={length * 0.28} height={0.43}
        y={height + 0.29} z={0.47} ink="#464c49" />
      <group position={[length * 0.16, 0, 6.25]}>
        <RearAnnex length={length * 0.57} roof="#3b6d5e" />
      </group>
    </>}</Facade>
    <Facade points={points} index={1}>{length =>
      <RearCorridors building={building} length={length} depth={returnDepth} bays={3} lighting={lighting} />
    }</Facade>
    <Facade points={points} index={12}>{length =>
      <RearEntranceFacade building={building} length={length} depth={entranceDepth} />
    }</Facade>
    {[4, 5, 6, 8, 11].map(index => <Facade key={index} points={points} index={index}>{length => {
      const level = height / building.floors
      const stairs = index === 11
      const stairBay = stairs ? 5.2 : 0
      const windowBays = Math.max(1, Math.round((length - stairBay) / 3.6))
      const bayWidth = (length - stairBay) / windowBays
      return <>
        {Array.from({ length: building.floors }, (_, floor) =>
          Array.from({ length: windowBays }, (_, i) => {
            const x = -length / 2 + stairBay + (i + 0.5) * bayWidth
            const y = (floor + 0.62) * level
            const width = bayWidth * 0.54
            return <group key={`${floor}-${i}`}>
              <Window x={x} y={y} z={0.04} width={width} height={1.03} tint="#789cae" frame="#d6dedb" />
              <Box position={[x, y + 0.24, 0.125]} size={[width, 0.038, 0.028]} color="#d6dedb" />
            </group>
          }))}
        {stairs && <group position={[-length / 2 + 0.95, 0, 1.04]}>
          <RearExteriorStair level={level} />
        </group>}
      </>
    }}</Facade>)}
  </>
}

const architecture = { louise: Louise, chapel: Chapel, catherine: Catherine, rear: RearCampusBuilding }

export default function CampusBuilding({ building, selected, lighting, onSelect }) {
  const Model = architecture[building.id]
  return (
    <group position={building.position} rotation={[0, building.rotation, 0]}
      onClick={event => { event.stopPropagation(); onSelect(building.id) }}>
      {Model ? <Model building={building} selected={selected} lighting={lighting} /> : <>
        <Slab points={building.points} height={building.height} color={selected ? '#f7ddab' : building.color} />
        <Slab points={building.points} y={building.height} height={0.28} color={building.roof} />
      </>}
    </group>
  )
}

