import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Shape } from 'three'

const flock = [
  { trail: 0, radius: 0, altitude: 0 },
  { trail: 0.10, radius: 2, altitude: -0.4 },
  { trail: 0.12, radius: -2, altitude: 0.5 },
  { trail: 0.22, radius: 3.6, altitude: -0.2 },
  { trail: 0.24, radius: -3.6, altitude: 0.8 },
]

function Bird({ formation, wing }) {
  const bird = useRef(null)
  const rightWing = useRef(null)
  const leftWing = useRef(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const angle = time * 0.27 - formation.trail
    const horizontal = 43 + formation.radius
    const depth = 31 + formation.radius
    bird.current.position.set(-4 + horizontal * Math.cos(angle),
      20 + formation.altitude + 1.8 * Math.sin(angle * 2), -10 + depth * Math.sin(angle))
    bird.current.rotation.y = Math.atan2(-horizontal * Math.sin(angle), depth * Math.cos(angle))
    const flap = Math.sin(time * 11 + formation.trail * 30) * 0.55
    rightWing.current.rotation.z = flap
    leftWing.current.rotation.z = -flap
  })

  return <group ref={bird}>
    <mesh scale={[0.105, 0.10, 0.43]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#363b3c" />
    </mesh>
    <group ref={rightWing}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[wing]} />
        <meshStandardMaterial color="#50585a" side={DoubleSide} />
      </mesh>
    </group>
    <group ref={leftWing}>
      <mesh scale={[-1, 1, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[wing]} />
        <meshStandardMaterial color="#50585a" side={DoubleSide} />
      </mesh>
    </group>
  </group>
}

export default function FlyingBirds() {
  const wing = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(0.03, -0.22)
    shape.lineTo(0.48, -0.19)
    shape.lineTo(0.91, 0.16)
    shape.lineTo(0.55, 0.09)
    shape.lineTo(0.32, 0.23)
    shape.lineTo(0.03, 0.17)
    shape.closePath()
    return shape
  }, [])

  return flock.map(formation => <Bird key={formation.trail} formation={formation} wing={wing} />)
}
