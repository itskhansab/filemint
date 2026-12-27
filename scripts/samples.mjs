// Writes the small files the end-to-end run feeds to every tool.
import fs from 'node:fs'
import path from 'node:path'
import { PDFDocument } from '@cantoo/pdf-lib'
import JSZip from 'jszip'

async function pdf(name, pages) {
  const document = await PDFDocument.create()
  for (let i = 1; i <= pages; i += 1) {
    const page = document.addPage([595, 842])
    page.drawText(`${name} page ${i}`, { x: 60, y: 760, size: 24 })
    page.drawText('FileMint sample text', { x: 60, y: 720, size: 14 })
  }
  return document.save()
}

async function docx() {
  const zip = new JSZip()
  zip.file('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
  zip.file('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
  zip.file('word/document.xml', '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>FileMint sample document</w:t></w:r></w:p></w:body></w:document>')
  return zip.generateAsync({ type: 'nodebuffer' })
}

export async function writeSamples(folder, browser) {
  fs.mkdirSync(folder, { recursive: true })
  const write = (name, data) => fs.writeFileSync(path.join(folder, name), data)
  write('sample-a.pdf', await pdf('sample-a', 3))
  write('sample-b.pdf', await pdf('sample-b', 2))
  write('sample.docx', await docx())
  write('data.csv', 'city,country\nKarachi,Pakistan\nMadrid,Spain\nLyon,France\n')
  const page = await browser.newPage()
  for (const type of ['png', 'jpeg', 'webp']) {
    const url = await page.evaluate((mime) => {
      const canvas = document.createElement('canvas')
      canvas.width = 800
      canvas.height = 600
      const context = canvas.getContext('2d')
      for (let i = 0; i < 400; i += 1) {
        context.fillStyle = `hsl(${i * 7} 60% ${30 + (i % 50)}%)`
        context.fillRect((i * 97) % 800, (i * 53) % 600, 90, 70)
      }
      return canvas.toDataURL(mime, 0.95)
    }, `image/${type}`)
    write(`photo.${type === 'jpeg' ? 'jpg' : type}`, Buffer.from(url.split(',')[1], 'base64'))
  }
  await page.close()
}
