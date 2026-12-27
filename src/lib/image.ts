import { getExtension, stripExtension } from './utils'

export type ImageInfo = {
  width: number
  height: number
  bitmap: ImageBitmap
}

export async function loadImageBitmap(file: File | Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return createImageBitmap(file)
  }
}

export async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  const bitmap = await loadImageBitmap(file)
  const result = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return result
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Your browser could not encode this image.'))),
      type,
      quality,
    )
  })
}

export type ImageOutputFormat = 'jpeg' | 'png' | 'webp'

export function mimeForFormat(format: ImageOutputFormat): string {
  return format === 'jpeg' ? 'image/jpeg' : format === 'png' ? 'image/png' : 'image/webp'
}

export function extensionForFormat(format: ImageOutputFormat): string {
  return format === 'jpeg' ? 'jpg' : format
}

type DrawOptions = {
  width?: number
  height?: number
  format: ImageOutputFormat
  background?: string
  rotate?: number
  flipH?: boolean
  flipV?: boolean
}

async function drawImage(file: File, options: DrawOptions): Promise<HTMLCanvasElement> {
  const bitmap = await loadImageBitmap(file)
  const rotation = ((options.rotate ?? 0) % 360 + 360) % 360
  const swap = rotation === 90 || rotation === 270
  const width = Math.max(1, Math.round(options.width ?? bitmap.width))
  const height = Math.max(1, Math.round(options.height ?? bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = swap ? height : width
  canvas.height = swap ? width : height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Your browser could not create a canvas.')
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  // JPG has no transparency. Without a fill, clear areas would turn black.
  if (options.format === 'jpeg') {
    context.fillStyle = options.background ?? '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.save()
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((rotation * Math.PI) / 180)
  context.scale(options.flipH ? -1 : 1, options.flipV ? -1 : 1)
  context.drawImage(bitmap, -width / 2, -height / 2, width, height)
  context.restore()
  bitmap.close()
  return canvas
}

export async function renderImageToBlob(file: File, options: DrawOptions & { quality?: number }): Promise<{ blob: Blob; width: number; height: number }> {
  const canvas = await drawImage(file, options)
  const blob = await canvasToBlob(canvas, mimeForFormat(options.format), options.quality)
  return { blob, width: canvas.width, height: canvas.height }
}

/** Finds the best quality that fits under `limit` bytes. When quality alone is not enough, the picture gets smaller too. */
export async function fitImageToSize(file: File, format: ImageOutputFormat, limit: number): Promise<{ blob: Blob; width: number; height: number; fits: boolean }> {
  let canvas = await drawImage(file, { format })
  const { width, height } = canvas
  let scale = 1
  for (let round = 0; ; round += 1) {
    const encode = (quality: number) => canvasToBlob(canvas, mimeForFormat(format), quality)
    let low = 0.45
    let best = await encode(low)
    if (best.size <= limit && format !== 'png') {
      let high = 0.95
      for (let step = 0; step < 6; step += 1) {
        const middle = (low + high) / 2
        const blob = await encode(middle)
        if (blob.size <= limit) [low, best] = [middle, blob]
        else high = middle
      }
    }
    const fits = best.size <= limit
    if (fits || round === 9 || Math.min(canvas.width, canvas.height) <= 16) return { blob: best, width: canvas.width, height: canvas.height, fits }
    scale *= Math.max(0.3, Math.min(0.92, Math.sqrt(limit / best.size) * 0.98))
    canvas = await drawImage(file, { format, width: width * scale, height: height * scale })
  }
}

const sourceSizes = new WeakMap<File, number>()
/** Size of the file the person added. It differs from `file.size` when an iPhone photo was opened as JPG first. */
export const sourceSize = (file: File) => sourceSizes.get(file) ?? file.size

/** iPhone photos (HEIC) become JPG so every tool can use them. Safari opens them by itself; other browsers load a decoder once. */
export async function openPhoto(file: File): Promise<File> {
  if (!/^hei[cf]$/.test(getExtension(file.name)) && !/^image\/hei[cf]/.test(file.type)) return file
  let blob: Blob
  try {
    const bitmap = await createImageBitmap(file)
    bitmap.close()
    blob = (await renderImageToBlob(file, { format: 'jpeg', quality: 0.95 })).blob
  } catch {
    const { heicTo } = await import('heic-to')
    blob = await heicTo({ blob: file, type: 'image/jpeg', quality: 0.95 })
  }
  const photo = new File([blob], `${stripExtension(file.name)}.jpg`, { type: 'image/jpeg' })
  sourceSizes.set(photo, file.size)
  return photo
}

/** Runs one job on every image. Two files with the same name both survive. */
export async function eachImage(files: File[], report: (progress: number, message: string) => void, message: string, job: (file: File) => Promise<{ blob: Blob; filename: string }>) {
  const results: { blob: Blob; filename: string }[] = []
  const used = new Set<string>()
  for (const [index, file] of files.entries()) {
    report(5 + (index / files.length) * 90, files.length > 1 ? `${message} ${index + 1} / ${files.length}` : message)
    const { blob, filename } = await job(file)
    let name = filename
    for (let copy = 2; used.has(name); copy += 1) name = `${stripExtension(filename)}-${copy}.${getExtension(filename)}`
    used.add(name)
    results.push({ blob, filename: name })
  }
  return results
}

export async function cropImage(
  file: File,
  crop: { x: number; y: number; width: number; height: number },
  format: ImageOutputFormat,
  quality = 0.92,
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await loadImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(crop.width))
  canvas.height = Math.max(1, Math.round(crop.height))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Your browser could not create a canvas.')
  if (format === 'jpeg') {
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    bitmap,
    Math.round(crop.x),
    Math.round(crop.y),
    Math.round(crop.width),
    Math.round(crop.height),
    0,
    0,
    canvas.width,
    canvas.height,
  )
  bitmap.close()
  const blob = await canvasToBlob(canvas, mimeForFormat(format), quality)
  return { blob, width: canvas.width, height: canvas.height }
}

export function guessImageFormat(file: File): ImageOutputFormat {
  const ext = getExtension(file.name)
  if (ext === 'png') return 'png'
  if (ext === 'webp') return 'webp'
  return 'jpeg'
}

export function imageDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the image preview.'))
    reader.readAsDataURL(blob)
  })
}
