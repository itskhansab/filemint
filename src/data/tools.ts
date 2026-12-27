export type ToolCategory = 'pdf' | 'image' | 'document' | 'productivity'

export type Tool = {
  slug: string
  nameKey: string
  descKey: string
  categories: ToolCategory[]
  formats: string
  maxSize: string
  popular?: boolean
  localOnly?: boolean
  keywords: string[]
}

export type CategoryMeta = {
  id: ToolCategory
  nameKey: string
  descKey: string
}

export const categories: CategoryMeta[] = [
  {
    id: 'pdf',
    nameKey: 'categories.pdf',
    descKey: 'categories.pdfDesc',
  },
  {
    id: 'image',
    nameKey: 'categories.image',
    descKey: 'categories.imageDesc',
  },
  {
    id: 'document',
    nameKey: 'categories.document',
    descKey: 'categories.documentDesc',
  },
  {
    id: 'productivity',
    nameKey: 'categories.productivity',
    descKey: 'categories.productivityDesc',
  },
]

export const tools: Tool[] = [
  {
    slug: 'merge-pdf',
    nameKey: 'tools.merge-pdf.name',
    descKey: 'tools.merge-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    popular: true,
    keywords: ['join', 'combine', 'pdf'],
  },
  {
    slug: 'split-pdf',
    nameKey: 'tools.split-pdf.name',
    descKey: 'tools.split-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['separate', 'pages', 'zip'],
  },
  {
    slug: 'compress-pdf',
    nameKey: 'tools.compress-pdf.name',
    descKey: 'tools.compress-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    popular: true,
    keywords: ['reduce', 'size', 'optimize', '100kb', '200kb', '500kb', '1mb'],
  },
  {
    slug: 'rotate-pdf',
    nameKey: 'tools.rotate-pdf.name',
    descKey: 'tools.rotate-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['turn', 'orientation', 'landscape'],
  },
  {
    slug: 'delete-pdf-pages',
    nameKey: 'tools.delete-pdf-pages.name',
    descKey: 'tools.delete-pdf-pages.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['remove', 'pages'],
  },
  {
    slug: 'extract-pdf-pages',
    nameKey: 'tools.extract-pdf-pages.name',
    descKey: 'tools.extract-pdf-pages.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['select', 'pages', 'keep'],
  },
  {
    slug: 'protect-pdf',
    nameKey: 'tools.protect-pdf.name',
    descKey: 'tools.protect-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['password', 'encrypt', 'secure'],
  },
  {
    slug: 'unlock-pdf',
    nameKey: 'tools.unlock-pdf.name',
    descKey: 'tools.unlock-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['password', 'decrypt', 'remove'],
  },
  {
    slug: 'sign-pdf',
    nameKey: 'tools.sign-pdf.name',
    descKey: 'tools.sign-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['signature', 'esign', 'fill', 'draw'],
  },
  {
    slug: 'add-page-numbers',
    nameKey: 'tools.add-page-numbers.name',
    descKey: 'tools.add-page-numbers.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['number', 'footer', 'pagination'],
  },
  {
    slug: 'watermark-pdf',
    nameKey: 'tools.watermark-pdf.name',
    descKey: 'tools.watermark-pdf.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['stamp', 'draft', 'confidential', 'text'],
  },
  {
    slug: 'pdf-to-word',
    nameKey: 'tools.pdf-to-word.name',
    descKey: 'tools.pdf-to-word.desc',
    categories: ['pdf', 'document'],
    formats: 'PDF',
    maxSize: '50 MB',
    popular: true,
    keywords: ['docx', 'convert', 'word'],
  },
  {
    slug: 'pdf-to-images',
    nameKey: 'tools.pdf-to-images.name',
    descKey: 'tools.pdf-to-images.desc',
    categories: ['pdf'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['jpg', 'png', 'export'],
  },
  {
    slug: 'images-to-pdf',
    nameKey: 'tools.images-to-pdf.name',
    descKey: 'tools.images-to-pdf.desc',
    categories: ['pdf', 'image'],
    formats: 'JPG, PNG, WebP',
    maxSize: '50 MB each',
    keywords: ['convert', 'jpg', 'scan'],
  },
  {
    slug: 'word-to-pdf',
    nameKey: 'tools.word-to-pdf.name',
    descKey: 'tools.word-to-pdf.desc',
    categories: ['pdf', 'document'],
    formats: 'DOCX',
    maxSize: '30 MB',
    keywords: ['docx', 'convert', 'document'],
  },
  {
    slug: 'image-compressor',
    nameKey: 'tools.image-compressor.name',
    descKey: 'tools.image-compressor.desc',
    categories: ['image'],
    formats: 'JPG, PNG, WebP, HEIC',
    maxSize: '30 MB',
    popular: true,
    keywords: ['reduce', 'optimize', 'size', '50kb', '100kb', '200kb'],
  },
  {
    slug: 'image-resizer',
    nameKey: 'tools.image-resizer.name',
    descKey: 'tools.image-resizer.desc',
    categories: ['image'],
    formats: 'JPG, PNG, WebP, HEIC',
    maxSize: '30 MB',
    keywords: ['dimensions', 'scale', 'width'],
  },
  {
    slug: 'image-converter',
    nameKey: 'tools.image-converter.name',
    descKey: 'tools.image-converter.desc',
    categories: ['image'],
    formats: 'JPG, PNG, WebP, HEIC',
    maxSize: '30 MB',
    keywords: ['format', 'convert'],
  },
  {
    slug: 'heic-to-jpg',
    nameKey: 'tools.heic-to-jpg.name',
    descKey: 'tools.heic-to-jpg.desc',
    categories: ['image'],
    formats: 'HEIC, HEIF',
    maxSize: '30 MB',
    keywords: ['iphone', 'heif', 'apple', 'photo', 'png'],
  },
  {
    slug: 'jpg-to-png',
    nameKey: 'tools.jpg-to-png.name',
    descKey: 'tools.jpg-to-png.desc',
    categories: ['image'],
    formats: 'JPG, JPEG',
    maxSize: '30 MB',
    keywords: ['convert', 'transparent'],
  },
  {
    slug: 'png-to-jpg',
    nameKey: 'tools.png-to-jpg.name',
    descKey: 'tools.png-to-jpg.desc',
    categories: ['image'],
    formats: 'PNG',
    maxSize: '30 MB',
    keywords: ['convert', 'photo'],
  },
  {
    slug: 'webp-converter',
    nameKey: 'tools.webp-converter.name',
    descKey: 'tools.webp-converter.desc',
    categories: ['image'],
    formats: 'WebP, JPG, PNG, HEIC',
    maxSize: '30 MB',
    keywords: ['convert', 'webp'],
  },
  {
    slug: 'image-cropper',
    nameKey: 'tools.image-cropper.name',
    descKey: 'tools.image-cropper.desc',
    categories: ['image'],
    formats: 'JPG, PNG, WebP, HEIC',
    maxSize: '30 MB',
    keywords: ['crop', 'aspect', 'photo'],
  },
  {
    slug: 'image-rotator',
    nameKey: 'tools.image-rotator.name',
    descKey: 'tools.image-rotator.desc',
    categories: ['image'],
    formats: 'JPG, PNG, WebP, HEIC',
    maxSize: '30 MB',
    keywords: ['rotate', 'flip', 'turn'],
  },
  {
    slug: 'text-extractor',
    nameKey: 'tools.text-extractor.name',
    descKey: 'tools.text-extractor.desc',
    categories: ['document'],
    formats: 'PDF, DOCX, TXT, MD',
    maxSize: '50 MB',
    keywords: ['copy', 'text', 'ocr'],
  },
  {
    slug: 'page-counter',
    nameKey: 'tools.page-counter.name',
    descKey: 'tools.page-counter.desc',
    categories: ['document'],
    formats: 'PDF',
    maxSize: '100 MB',
    keywords: ['pages', 'count', 'document'],
  },
  {
    slug: 'text-comparison',
    nameKey: 'tools.text-comparison.name',
    descKey: 'tools.text-comparison.desc',
    categories: ['document'],
    formats: 'Paste text',
    maxSize: 'No limit',
    keywords: ['diff', 'compare', 'changes'],
  },
  {
    slug: 'file-info',
    nameKey: 'tools.file-info.name',
    descKey: 'tools.file-info.desc',
    categories: ['document'],
    formats: 'Any file',
    maxSize: '250 MB',
    keywords: ['metadata', 'mime', 'hash'],
  },
  {
    slug: 'qr-code-generator',
    nameKey: 'tools.qr-code-generator.name',
    descKey: 'tools.qr-code-generator.desc',
    categories: ['productivity'],
    formats: 'Text, URL',
    maxSize: 'No limit',
    popular: true,
    keywords: ['qr', 'link', 'scan'],
  },
  {
    slug: 'barcode-generator',
    nameKey: 'tools.barcode-generator.name',
    descKey: 'tools.barcode-generator.desc',
    categories: ['productivity'],
    formats: 'Text, numbers',
    maxSize: 'No limit',
    keywords: ['ean', 'code128', 'upc'],
  },
  {
    slug: 'word-counter',
    nameKey: 'tools.word-counter.name',
    descKey: 'tools.word-counter.desc',
    categories: ['productivity'],
    formats: 'Paste text',
    maxSize: 'No limit',
    popular: true,
    keywords: ['count', 'reading time', 'text'],
  },
  {
    slug: 'character-counter',
    nameKey: 'tools.character-counter.name',
    descKey: 'tools.character-counter.desc',
    categories: ['productivity'],
    formats: 'Paste text',
    maxSize: 'No limit',
    keywords: ['letters', 'count', 'unicode'],
  },
  {
    slug: 'text-case-converter',
    nameKey: 'tools.text-case-converter.name',
    descKey: 'tools.text-case-converter.desc',
    categories: ['productivity'],
    formats: 'Paste text',
    maxSize: 'No limit',
    keywords: ['uppercase', 'lowercase', 'title'],
  },
  {
    slug: 'json-formatter',
    nameKey: 'tools.json-formatter.name',
    descKey: 'tools.json-formatter.desc',
    categories: ['productivity'],
    formats: 'JSON',
    maxSize: '20 MB',
    keywords: ['pretty', 'validate', 'minify'],
  },
  {
    slug: 'csv-viewer',
    nameKey: 'tools.csv-viewer.name',
    descKey: 'tools.csv-viewer.desc',
    categories: ['productivity'],
    formats: 'CSV, TSV',
    maxSize: '25 MB',
    keywords: ['table', 'spreadsheet', 'data'],
  },
]

export const popularSlugs = [
  'merge-pdf',
  'compress-pdf',
  'pdf-to-word',
  'image-compressor',
  'qr-code-generator',
  'word-counter',
]

export const toolsBySlug = new Map(tools.map((tool) => [tool.slug, tool]))

export function getCategory(id: ToolCategory) {
  return categories.find((category) => category.id === id)!
}

export const toolCount = tools.length

/** The tool that answers each everyday job on the home page, in the order of home.job1 to home.job12. */
export const jobs = ['compress-pdf', 'extract-pdf-pages', 'rotate-pdf', 'merge-pdf', 'pdf-to-images', 'images-to-pdf', 'protect-pdf', 'pdf-to-word', 'image-compressor', 'image-resizer', 'qr-code-generator', 'text-comparison']
