// Writes favicon and app icons from the one mark: npm run icons
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { mark, ink } from '../src/brand/sheets.ts'

const tile = (radius, scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="FileMint"><rect width="64" height="64" rx="${radius}" fill="${ink.mint}"/><g transform="translate(32 32) scale(${scale}) translate(-31.5 -32)">${mark(ink.pine)}</g></svg>`
fs.writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 0 60 64" role="img" aria-label="FileMint"><style>svg{color:${ink.pine}}@media(prefers-color-scheme:dark){svg{color:#fff}}</style>${mark()}</svg>\n`)
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/chromium' })
for (const [file, size, radius, scale] of [
  ['public/apple-touch-icon.png', 180, 0, 0.68],
  ['public/icons/icon-192.png', 192, 14, 0.68],
  ['public/icons/icon-512.png', 512, 14, 0.68],
  ['public/icons/icon-maskable-512.png', 512, 0, 0.54],
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<body style="margin:0">${tile(radius, scale).replace('<svg', '<svg style="display:block"')}</body>`)
  await page.screenshot({ path: file, omitBackground: true })
  await page.close()
}
await browser.close()
