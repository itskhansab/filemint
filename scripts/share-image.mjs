// Draws public/images/share.png, the picture shown when a FileMint link is shared. Needs the site running: BASE=http://localhost:4173 node scripts/share-image.mjs
import { chromium } from 'playwright-core'

const BASE = process.env.BASE ?? 'http://localhost:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/chromium' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await page.goto(BASE)
await page.locator('[data-through-ring] svg').first().waitFor()
await page.evaluate(() => {
  const sheets = ['merge-pdf', 'compress-pdf', 'pdf-to-images', 'qr-code-generator', 'image-cropper']
    .map((slug, i) => {
      const art = document.querySelector(`[data-through-ring] a[href="/tools/${slug}"] svg`)?.closest('a')?.firstElementChild?.cloneNode(true)
      if (!art) throw new Error(`no sheet for ${slug}`)
      const box = document.createElement('div')
      box.style.cssText = `width:190px;rotate:${(i - 2) * 5}deg;translate:0 ${Math.abs(i - 2) * 16}px`
      box.append(art)
      return box.outerHTML
    })
    .join('')
  const logo = document.querySelector('header a').innerHTML
  document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:999;overflow:hidden;background:#b9e4cd;color:#12372a;text-align:center">
    <div style="display:inline-flex;align-items:center;gap:12px;margin-top:52px;zoom:1.5">${logo}</div>
    <div class="type-display" style="font-size:84px;margin-top:26px">Fresh files, made right here.</div>
    <div style="font-size:29px;font-weight:500;margin-top:20px">35 free tools. No account. No uploads.</div>
    <div style="display:flex;justify-content:center;gap:16px;margin-top:44px">${sheets}</div></div>`
})
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(400)
await page.screenshot({ path: 'public/images/share.png' })
await browser.close()
