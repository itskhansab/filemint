import { SHEET_H, SHEET_W, sheetSvg, sheets } from './sheets'

const SCALE = 1.6

async function rasterise(slug: string): Promise<HTMLCanvasElement> {
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sheetSvg(slug, `width="${SHEET_W * SCALE}" height="${SHEET_H * SCALE}"`))}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = SHEET_W * SCALE
  canvas.height = SHEET_H * SCALE
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

let cache: Promise<Map<string, HTMLCanvasElement>> | null = null

/** Every sheet as a bitmap, drawn once and shared by the ring and the preloader's progress. */
export function sheetBitmaps(onOne?: (done: number, total: number) => void) {
  cache ??= (async () => {
    const slugs = Object.keys(sheets)
    const map = new Map<string, HTMLCanvasElement>()
    await Promise.all(
      slugs.map(async (slug) => {
        try {
          map.set(slug, await rasterise(slug))
        } catch (error) {
          console.error(`Sheet ${slug} could not be drawn`, error)
        }
        onOne?.(map.size, slugs.length)
      }),
    )
    return map
  })()
  return cache
}
