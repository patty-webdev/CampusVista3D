import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import layout from '../data/campus-layout.json'
import { toWorld } from '../data/layout'
import { Beam, Slab } from './Geometry'
import PassageAmenities from './PassageAmenities'

const foliage = ['#355c35', '#526c3c', '#3e673f', '#667847', '#426345']
const paved = new Set(['courtyard', 'chapel-walk', 'left-walk', 'sidewalk', 'street', 'rear-passage', 'rear-ground'])

function pavementTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  const pixels = context.createImageData(128, 128)
  let seed = 17
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const tone = 219 + (seed >>> 24) % 37
    pixels.data.set([tone, tone, tone, 255], i)
  }
  context.putImageData(pixels, 0, 0)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(0.54, 0.54)
  texture.anisotropy = 4
  return texture
}

function Tree({ point, index }) {
  const [x, z] = toWorld(point)
  const scale = 0.72 + (index * 7 % 13) / 16
  const tall = index === 24 || index === 25
  return <group position={[x, 0, z]} scale={[scale, scale * (tall ? 1.55 : 1), scale]} rotation={[0, index * 2.4, 0]}>
    <Beam from={[0, 0, 0]} to={[0.16, 3.15, 0.14]} width={0.18} color="#635547" />
    <Beam from={[0.1, 1.65, 0]} to={[-0.85, 2.95, 0.45]} width={0.11} color="#635547" />
    {[[0, 3.7, 0], [-0.92, 2.9, 0.27], [0.86, 3.12, 0.54], [0.35, 3.05, -0.91]].map((pos, i) =>
      <mesh key={i} position={pos} scale={[i ? 1.01 : 1.36, tall ? 1.52 : 0.97, i ? 0.95 : 1.17]}
        rotation={[0.14 * i, i * 0.8, 0.22]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial color={foliage[(index + i) % foliage.length]} roughness={0.93} />
      </mesh>)}
  </group>
}

export default function Ground() {
  const pavement = useMemo(() => pavementTexture(), [])
  useEffect(() => () => pavement.dispose(), [pavement])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.23, 0]} receiveShadow>
        <planeGeometry args={[680, 680]} />
        <meshStandardMaterial color="#8b9070" roughness={0.96} />
      </mesh>
      {layout.surfaces.map(({ id, color, footprint }, i) =>
        <Slab key={id} points={footprint.map(point => toWorld(point))} y={-0.20} height={0.045 + i * 0.012}
          color={color} map={paved.has(id) ? pavement : undefined} />)}
      {layout.trees.map((point, index) => <Tree key={index} point={point} index={index} />)}
      <PassageAmenities />
    </group>
  )
}

