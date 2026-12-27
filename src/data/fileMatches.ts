import { getExtension } from '../lib/utils'
import { toolsBySlug, type Tool } from './tools'

const byExtension: Record<string, string[]> = {
  pdf: ['compress-pdf', 'merge-pdf', 'split-pdf', 'pdf-to-word', 'pdf-to-images', 'sign-pdf', 'protect-pdf', 'rotate-pdf'],
  docx: ['word-to-pdf', 'text-extractor', 'page-counter'],
  jpg: ['image-compressor', 'image-resizer', 'images-to-pdf', 'image-converter', 'image-cropper'],
  png: ['image-compressor', 'png-to-jpg', 'image-converter', 'images-to-pdf', 'image-cropper'],
  webp: ['webp-converter', 'image-compressor', 'image-converter'],
  heic: ['heic-to-jpg', 'image-compressor', 'image-resizer', 'images-to-pdf'],
  csv: ['csv-viewer'],
  tsv: ['csv-viewer'],
  json: ['json-formatter'],
  txt: ['word-counter', 'text-case-converter', 'character-counter'],
  md: ['word-counter', 'text-case-converter'],
}
byExtension.jpeg = byExtension.jpg
byExtension.heif = byExtension.heic

export function toolsForFile(file: File): Tool[] {
  const slugs =
    byExtension[getExtension(file.name)] ??
    (file.type.startsWith('image/') ? ['image-compressor', 'image-resizer', 'image-converter'] : ['file-info'])
  return slugs.flatMap((slug) => toolsBySlug.get(slug) ?? [])
}
