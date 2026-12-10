import layout from './campus-layout.json'

export function toWorld([u, v], reference = layout.reference) {
  const [vx, vy] = reference.vanishingPoint
  const perspective = (1 - vy) / (v - vy)
  return [
    (vx + (u - vx) * perspective - 0.5) * reference.widthEstimate,
    ((1 - perspective) * -vy + 0.5) * reference.depthEstimate,
  ]
}

export function toImage([x, z], reference = layout.reference) {
  const [vx, vy] = reference.vanishingPoint
  const perspective = 1 + (z / reference.depthEstimate - 0.5) / vy
  return [vx + (x / reference.widthEstimate + 0.5 - vx) / perspective, vy + (1 - vy) / perspective]
}

export function resolve(entry, reference = layout.reference) {
  const points = entry.footprint.map(point => toWorld(point, reference))
  const horizontal = points.map(([x]) => x)
  const vertical = points.map(([, z]) => z)
  const w = Math.max(...horizontal) - Math.min(...horizontal)
  const d = Math.max(...vertical) - Math.min(...vertical)
  const x = Math.min(...horizontal) + w / 2
  const z = Math.min(...vertical) + d / 2
  const [dx, dz] = entry.offset
  return {
    ...entry,
    position: [x + dx, 0, z + dz],
    size: [w, entry.height, d],
    points: points.map(([px, pz]) => [px - x, pz - z]),
  }
}

export function worldFootprint(entry, reference) {
  const { points, position, rotation } = resolve(entry, reference)
  const c = Math.cos(rotation)
  const s = Math.sin(rotation)
  return points.map(([x, z]) => [position[0] + x * c + z * s, position[2] - x * s + z * c])
}

