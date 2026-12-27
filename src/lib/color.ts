/** h in degrees, s and v from 0 to 1. */
export type Hsv = { h: number; s: number; v: number }

export const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value)

export function hexToHsv(hex: string): Hsv {
  if (!isHex(hex)) return { h: 0, s: 0, v: 0 }
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  if (range === 0) return { h: 0, s: 0, v }
  const sector = v === r ? (g - b) / range : v === g ? 2 + (b - r) / range : 4 + (r - g) / range
  return { h: (sector * 60 + 360) % 360, s: range / v, v }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    const level = v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(level * 255).toString(16).padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}
