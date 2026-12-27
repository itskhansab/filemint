import { PDFDocument, StandardFonts, degrees, rgb, type PDFImage, type PDFPage } from '@cantoo/pdf-lib'
import { canvasToBlob } from './image'

/** Size of a page the way a reader shows it, with its saved rotation applied. */
function shown(page: PDFPage) {
  const { width, height } = page.getCropBox()
  return page.getRotation().angle % 180 ? { width: height, height: width } : { width, height }
}

/** Turns a point measured from the bottom left of the page as shown into the page's own coordinates. */
function place(page: PDFPage, x: number, y: number) {
  const box = page.getCropBox()
  const turn = ((page.getRotation().angle % 360) + 360) % 360
  const [px, py] = turn === 90 ? [box.width - y, x] : turn === 180 ? [box.width - x, box.height - y] : turn === 270 ? [y, box.height - x] : [x, y]
  return { x: box.x + px, y: box.y + py, turn }
}

function drawPicture(page: PDFPage, image: PDFImage, x: number, y: number, width: number, height: number, opacity = 1) {
  const spot = place(page, x, y)
  page.drawImage(image, { x: spot.x, y: spot.y, width, height, opacity, rotate: degrees(spot.turn) })
}

async function finish(document: PDFDocument) {
  document.setProducer('FileMint')
  return new Blob([new Uint8Array(await document.save())], { type: 'application/pdf' })
}

export type NumberSpot = 'bottom-left' | 'bottom-center' | 'bottom-right' | 'top-left' | 'top-center' | 'top-right'
export type NumberStyle = 'plain' | 'total' | 'dash'

export const numberText = (style: NumberStyle, value: number, last: number) => (style === 'total' ? `${value} / ${last}` : style === 'dash' ? `- ${value} -` : String(value))

/** `from` is the first page that gets a number and `start` is the number it gets. */
export async function addPageNumbers(data: ArrayBuffer, options: { spot: NumberSpot; style: NumberStyle; start: number; from: number; size: number }) {
  const document = await PDFDocument.load(data, { updateMetadata: false })
  const font = await document.embedFont(StandardFonts.Helvetica)
  const pages = document.getPages().slice(options.from - 1)
  const last = options.start + pages.length - 1
  const margin = 28
  pages.forEach((page, index) => {
    const text = numberText(options.style, options.start + index, last)
    const width = font.widthOfTextAtSize(text, options.size)
    const view = shown(page)
    const x = options.spot.endsWith('left') ? margin : options.spot.endsWith('right') ? view.width - margin - width : (view.width - width) / 2
    const y = options.spot.startsWith('top') ? view.height - margin - options.size * 0.72 : margin
    const spot = place(page, x, y)
    page.drawText(text, { x: spot.x, y: spot.y, size: options.size, font, color: rgb(0.1, 0.1, 0.1), rotate: degrees(spot.turn) })
  })
  return finish(document)
}

/** Text as a picture, so every script works, including Arabic and Urdu. */
export function drawWords(text: string, options: { color: string; slant?: number; font?: string; size?: number }) {
  const size = options.size ?? 160
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Your browser could not create a canvas.')
  const font = options.font ?? `600 ${size}px "Funnel Sans Variable", "Noto Sans Arabic Variable", Arial, sans-serif`
  context.font = font
  const width = context.measureText(text).width + size * 0.4
  const height = size * 1.7
  const angle = ((options.slant ?? 0) * Math.PI) / 180
  // Browsers refuse very large canvases, so long text is drawn smaller.
  const scale = Math.min(1, 3000 / width)
  canvas.width = Math.ceil((Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle))) * scale)
  canvas.height = Math.ceil((Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle))) * scale)
  context.scale(scale, scale)
  context.translate(canvas.width / scale / 2, canvas.height / scale / 2)
  context.rotate(-angle)
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = options.color
  context.fillText(text, 0, 0)
  return canvas
}

export async function addWatermark(data: ArrayBuffer, options: { text: string; color: string; opacity: number; slant: number; size: number }) {
  const document = await PDFDocument.load(data, { updateMetadata: false })
  const canvas = drawWords(options.text, { color: options.color, slant: options.slant })
  const image = await document.embedPng(await (await canvasToBlob(canvas, 'image/png')).arrayBuffer())
  for (const page of document.getPages()) {
    const view = shown(page)
    const fit = Math.min((view.width * options.size) / canvas.width, (view.height * 0.94) / canvas.height)
    const width = canvas.width * fit
    const height = canvas.height * fit
    drawPicture(page, image, (view.width - width) / 2, (view.height - height) / 2, width, height, options.opacity)
  }
  return finish(document)
}

/** `left`, `top` and `width` are shares of the page as shown, so they hold on any page size. */
export type SignSpot = { left: number; top: number; width: number }

export async function addSignature(data: ArrayBuffer, options: { ink: HTMLCanvasElement; spot: SignSpot; pages: number[] }) {
  const document = await PDFDocument.load(data, { updateMetadata: false })
  const image = await document.embedPng(await (await canvasToBlob(options.ink, 'image/png')).arrayBuffer())
  for (const number of options.pages) {
    const page = document.getPage(number - 1)
    const view = shown(page)
    const width = view.width * options.spot.width
    const height = (width * options.ink.height) / options.ink.width
    drawPicture(page, image, view.width * options.spot.left, view.height * (1 - options.spot.top) - height, width, height)
  }
  return finish(document)
}

/** Cuts empty space around drawn ink. Returns null when nothing was drawn. */
export function trimInk(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context || !canvas.width || !canvas.height) return null
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  let [left, top, right, bottom] = [canvas.width, canvas.height, -1, -1]
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] < 8) continue
    const x = ((index - 3) / 4) % canvas.width
    const y = Math.floor((index - 3) / 4 / canvas.width)
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  if (right < 0) return null
  const cut = document.createElement('canvas')
  cut.width = right - left + 1
  cut.height = bottom - top + 1
  cut.getContext('2d')?.drawImage(canvas, -left, -top)
  return cut
}
