/** The ring: sheets stand in a circle around the preview, then rise until the circle faces you. */
export type Place = {
  index: number
  /** Canvas / SVG matrix. The sheet's own origin is the middle of its bottom edge. */
  matrix: [number, number, number, number, number, number]
  scale: number
  z: number
  /** How much of the sheet shows through the haze: 0.3 at the far side, 1 at the front. */
  fog: number
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const TILT = (17 * Math.PI) / 180

/** `rise` 0: standing ring seen from just above. `rise` 1: flat circle facing the viewer. */
export function placeRing(count: number, spin: number, rise: number, radius: number, rest = TILT): Place[] {
  const tilt = mix(rest, Math.PI / 2, rise)
  const lean = (rise * Math.PI) / 2
  const sinT = Math.sin(tilt)
  const cosT = Math.cos(tilt)
  const places: Place[] = []
  for (let index = 0; index < count; index += 1) {
    const a = (index / count) * Math.PI * 2 + spin
    const c = Math.cos(a)
    const s = Math.sin(a)
    const z = s * cosT
    const scale = 4 / (4 - z)
    const upX = Math.sin(lean) * -c
    const upY = Math.cos(lean) * -cosT + Math.sin(lean) * -s * sinT
    places.push({
      index,
      matrix: [s * scale, -c * sinT * scale, -upX * scale, -upY * scale, c * radius * scale, s * sinT * radius * scale],
      scale,
      z,
      fog: mix(0.3 + 0.7 * Math.min(1, (z + 1) / 1.3), 1, rise),
    })
  }
  return places.sort((p, q) => p.z - q.z)
}
