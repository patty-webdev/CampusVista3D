import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Vector3 } from 'three'
import { Box } from './Geometry'

const routes = [
  { points: [[19.8, 8], [26, 5.6], [33.3, 9.8], [32, 19.8], [22.3, 22.4], [19.6, 16]], count: 4 },
  { points: [[-17, -12], [-11, -14], [0, -12.6], [-3.8, -8.8], [-14.4, -8.3]], count: 3 },
  { points: [[-19, 41.1], [-1, 41.05], [16, 40.4], [17, 41.6], [0, 42.45], [-18.5, 42.8]], count: 3 },
]

const clothing = [
  { top: '#e4e7e5', bottom: '#34475c', bag: '#856654', skin: '#b77c60' },
  { top: '#e2ecec', bottom: '#405774', bag: '#587061', skin: '#8f5a43' },
  { top: '#a7786d', bottom: '#414845', skin: '#c48f72' },
  { top: '#e4e8de', bottom: '#293a50', bag: '#6f535e', skin: '#a36b4f' },
  { top: '#697f90', bottom: '#51473e', skin: '#d09875' },
]

function Pedestrian({ path, phase, outfit, pace, stature }) {
  const body = useRef(null)
  const arms = useRef([])
  const legs = useRef([])
  const vectors = useMemo(() => ({ here: new Vector3(), ahead: new Vector3() }), [])
  const pathLength = useMemo(() => path.getLength(), [path])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const progress = (phase + time * pace / pathLength) % 1
    path.getPointAt(progress, vectors.here)
    path.getPointAt((progress + 0.003) % 1, vectors.ahead)
    const step = time * pace * 8.6 + phase * 11
    body.current.position.copy(vectors.here)
    body.current.position.y += 0.018 * (1 - Math.cos(step * 2))
    body.current.rotation.y = Math.atan2(vectors.ahead.x - vectors.here.x, vectors.ahead.z - vectors.here.z)
    const stride = Math.sin(step) * 0.45
    arms.current[0].rotation.x = -stride
    arms.current[1].rotation.x = stride
    legs.current[0].rotation.x = stride
    legs.current[1].rotation.x = -stride
  })

  return <group ref={body} scale={stature}>
    <mesh position={[0, 1.03, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.112, 0.44, 8]} />
      <meshStandardMaterial color={outfit.top} />
    </mesh>
    {outfit.bag && <Box position={[0, 1.03, -0.14]} size={[0.20, 0.30, 0.12]} color={outfit.bag} />}
    <mesh position={[0, 1.42, 0.012]} scale={[0.107, 0.13, 0.104]} castShadow>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color={outfit.skin} />
    </mesh>
    <mesh position={[0, 1.48, -0.011]} scale={[0.106, 0.072, 0.10]}>
      <sphereGeometry args={[1, 10, 6]} />
      <meshStandardMaterial color="#34302d" />
    </mesh>
    {[-1, 1].map((side, i) => <group key={side}>
      <group position={[side * 0.16, 1.19, 0]} ref={node => { arms.current[i] = node }}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.039, 0.17, 3, 6]} />
          <meshStandardMaterial color={outfit.top} />
        </mesh>
        <mesh position={[0, -0.26, 0.016]}>
          <capsuleGeometry args={[0.032, 0.11, 3, 6]} />
          <meshStandardMaterial color={outfit.skin} />
        </mesh>
      </group>
      <group position={[side * 0.066, 0.82, 0]} ref={node => { legs.current[i] = node }}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.052, 0.64, 3, 6]} />
          <meshStandardMaterial color={outfit.bottom} />
        </mesh>
        <Box position={[0, -0.77, 0.046]} size={[0.105, 0.09, 0.20]} color="#333739" />
      </group>
    </group>)}
  </group>
}

export default function CampusPedestrians() {
  const paths = useMemo(() => routes.map(route => ({
    ...route,
    path: new CatmullRomCurve3(route.points.map(([x, z]) => new Vector3(x, 0, z)), true),
  })), [])

  return paths.flatMap(({ path, count }, route) => (
    Array.from({ length: count }, (_, i) => {
      const person = i + route * 3
      return <Pedestrian key={`${route}-${i}`} path={path} phase={(i + 0.2 + route * 0.13) / count}
        outfit={clothing[person % clothing.length]} pace={1.2 + (person % 3) * 0.09}
        stature={1 + (person % 4) * 0.035} />
    })
  ))
}
