import { useEffect, useMemo } from 'react'
import { BoxGeometry, BufferGeometry, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, Quaternion, Shape, Vector2, Vector3 } from 'three'

const unitBox = new BoxGeometry()
const materials = new Map()

export function Box({ position, size, color, roughness = 0.83, metalness = 0, ...props }) {
  const key = `${color}/${roughness}/${metalness}`
  if (!materials.has(key)) materials.set(key, new MeshStandardMaterial({ color, roughness, metalness }))
  return <mesh position={position} scale={size} geometry={unitBox} material={materials.get(key)}
    castShadow receiveShadow {...props} />
}

export function Slab({ points, y = 0, height, color, metalness = 0, map }) {
  const shape = useMemo(() => new Shape(points.map(([x, z]) => new Vector2(x, -z))), [points])
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <extrudeGeometry args={[shape, { depth: height, bevelEnabled: false }]} />
      <meshStandardMaterial color={color} roughness={0.78} metalness={metalness} map={map} />
    </mesh>
  )
}

export function Panels({ triangles, color }) {
  const geometry = useMemo(() => {
    const mesh = new BufferGeometry()
    mesh.setAttribute('position', new Float32BufferAttribute(triangles.flat(2), 3))
    mesh.computeVertexNormals()
    return mesh
  }, [triangles])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.83} side={DoubleSide} />
  </mesh>
}

export function Beam({ from, to, width, depth = width, color }) {
  const a = new Vector3(...from)
  const b = new Vector3(...to)
  const direction = b.clone().sub(a)
  return <Box position={a.lerp(b, 0.5)} size={[width, direction.length(), depth]}
    quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())} color={color} />
}
