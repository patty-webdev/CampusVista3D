import { Beam, Box, Panels } from './Geometry'

const posts = '#898778'
const trim = '#455c50'
const corners = [[-1.45, -1.02], [1.45, -1.02], [1.45, 1.02], [-1.45, 1.02]]
const eaves = corners.map(([x, z]) => [x * 1.16, 2.2, z * 1.13])
const ridgeEnds = [-0.60, 0.60].map(x => [x, 2.86, 0])
const hipRoof = eaves.flatMap((a, i) => {
  const b = eaves[(i + 1) % eaves.length]
  const [left, right] = ridgeEnds
  if (i === 0) return [[a, b, right], [a, right, left]]
  if (i === 2) return [[a, b, left], [a, left, right]]
  return [[a, b, i === 1 ? right : left]]
})

function Shelter({ x, z }) {
  return <group position={[x, 0, z]}>
    <Panels triangles={hipRoof} color="#477566" />
    <Beam from={ridgeEnds[0]} to={ridgeEnds[1]} width={0.058} color={trim} />
    {corners.map(([x, z], i) => {
      const [nextX, nextZ] = corners[(i + 1) % corners.length]
      return <group key={i}>
        <Box position={[x, 1.08, z]} size={[0.08, 2.16, 0.08]} color={posts} />
        <Beam from={eaves[i]} to={eaves[(i + 1) % eaves.length]} width={0.075} color={trim} />
        <Beam from={[x, 2.05, z]} to={[nextX, 2.05, nextZ]} width={0.07} color={posts} />
        <Beam from={[x, 1.78, z]} to={[x + (nextX - x) * 0.23, 2.05, z + (nextZ - z) * 0.23]} width={0.047} color={posts} />
      </group>
    })}
    {[-1, 1].map(side => (
      <group key={side}>
        {Array.from({ length: 10 }, (_, i) => {
          const x = (i - 4.5) * 0.31
          return <Beam key={i} from={[x, 2.215, side * 1.15]}
            to={[x * 0.39, 2.872, 0]} width={0.027} color="#557f73" />
        })}
        <Box position={[0, 0.38, side * 0.46]} size={[1.60, 0.10, 0.25]} color="#58605b" />
        {[-0.52, 0.52].map(x => <Box key={x} position={[x, 0.16, side * 0.46]}
          size={[0.11, 0.32, 0.20]} color="#707572" />)}
      </group>
    ))}
    <Box position={[0, 0.69, 0]} size={[1.56, 0.10, 0.46]} color="#5d6561" />
    <Box position={[0, 0.32, 0]} size={[0.19, 0.64, 0.26]} color="#707572" />
  </group>
}

function Playground({ x, z }) {
  return <group position={[x, 0, z]}>
    <Box position={[0, 0.012, 0]} size={[3.8, 0.05, 1.94]} color="#789180" />
    {[-0.33, 0.33].map(side => <group key={side}>
      <Box position={[-0.71, 0.58, side - 0.13]} size={[0.065, 1.16, 0.065]} color="#537788" />
      <Box position={[-1.13, 0.58, side - 0.13]} size={[0.065, 1.16, 0.065]} color="#537788" />
      <Beam from={[-1.44, 0.08, side - 0.13]} to={[-1.13, 0.98, side - 0.13]} width={0.043} color="#537788" />
    </group>)}
    {[0.20, 0.39, 0.58, 0.77].map((y, i) => <Beam key={y}
      from={[-1.40 + i * 0.064, y, -0.46]} to={[-1.40 + i * 0.064, y, 0.20]} width={0.042} color="#e0af50" />)}
    <Box position={[-0.92, 0.94, -0.13]} size={[0.49, 0.08, 0.72]} color="#d4a252" />
    <Box position={[0.08, 0.53, -0.13]} rotation={[0, 0, -0.47]} size={[1.72, 0.085, 0.55]} color="#c97746" />
    {[-0.39, 0.13].map(z => <Beam key={z} from={[-0.69, 0.97, z]} to={[0.84, 0.18, z]}
      width={0.058} color="#dda556" />)}
    <Box position={[1.27, 0.21, 0.41]} size={[0.63, 0.080, 0.26]} color="#c79a4b" />
    <Box position={[1.27, 0.09, 0.41]} size={[0.09, 0.18, 0.14]} color="#537788" />
  </group>
}

export default function PassageAmenities() {
  return <>
    {[23, 29, 35].map(x => <Shelter key={x} x={x} z={-7.45} />)}
    <Playground x={39.4} z={-7.45} />
  </>
}
