// Builds brand/logo-directions.html: every logo direction, shown the same way so they compare fairly.
import fs from 'node:fs'

const b64 = (p) => fs.readFileSync(p).toString('base64')
const display = b64('node_modules/@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2')
const sans = b64('node_modules/@fontsource-variable/funnel-sans/files/funnel-sans-latin-wght-normal.woff2')

// 64 grid. b = body, l = leaf, k = the ground showing through.
const leaf = (x, y, s, r = 0, fill = 'var(--l)') => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C0-13 9-22 24-22 24-8 14 0 0 0Z" fill="${fill}"/>`
const ring = Array.from({ length: 12 }, (_, i) => `<rect x="28" y="4" width="8" height="16" rx="1.800" transform="rotate(${i * 30} 32 32)" fill="${i === 1 ? 'var(--l)' : 'var(--b)'}"/>`).join('')

const marks = [
  ['Leaf fold', 'A page. Its folded corner has grown into a leaf.', 'Says file and mint in one look. The one in the kit now.',
    `<path d="M16 6h12.400c-2.800 15.200 3.200 26.800 19.600 26.800V52a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8Z" fill="var(--b)"/><path d="M34 26.800C34 12.800 42.800 3.200 58.800 3.200c0 14.800-9.600 23.600-24.800 23.600Z" fill="var(--l)"/>`],
  ['Leaf sheet', 'The page itself is the leaf. One vein, two sharp turns, two soft ones.', 'Simplest shape. Same corner as every button and panel in the product.',
    `<path d="M34 5h20a5 5 0 0 1 5 5v20c0 16-13 29-29 29H10a5 5 0 0 1-5-5V34C5 18 18 5 34 5Z" fill="var(--b)"/><path d="M5 59 40 24M22 42V28M22 42h14" stroke="var(--k)" stroke-width="4.500" stroke-linecap="round" fill="none"/>`],
  ['F sprig', 'A letter F. Stem on the left, two leaves for arms.', 'Owns the initial. Reads well alone as an app icon.',
    `<path d="M12 10a5 5 0 0 1 10 0v44a5 5 0 0 1-10 0Z" fill="var(--b)"/><path d="M26 27C26 13 36 5 56 5c0 14-10 22-30 22Z" fill="var(--b)"/><path d="M26 48c0-10.500 7.500-16.500 22-16.500C48 42 40.500 48 26 48Z" fill="var(--l)"/>`],
  ['Leaf pair', 'Two leaves opening from one stem.', 'Most botanical and very simple. Says mint, stays quiet about files.',
    `<path d="M30 58C12 58 4 44 4 12 22 12 30 26 30 58Z" fill="var(--b)"/><path d="M34 58c18 0 26-14 26-46-18 0-26 14-26 46Z" fill="var(--l)"/>`],
  ['The ring', 'The hero, shrunk. Twelve sheets, one of them fresh.', 'Moves beautifully as a loader. Gets busy at 16 px.', ring],
  ['Struck coin', 'A mint strikes coins. This one strikes pages.', 'Plays on the other meaning of mint. Strong round stamp.',
    `<circle cx="32" cy="32" r="28" fill="var(--b)"/><path d="M24 15h11l10 10v21a3.500 3.500 0 0 1-3.500 3.500h-17.500A3.500 3.500 0 0 1 20.500 46V18.500A3.500 3.500 0 0 1 24 15Z" fill="var(--k)"/><path d="M35 15c0 7 3 10 10 10Z" fill="var(--l)"/>`],
  ['Wrapped mint', 'A sweet in its wrapper. The twists are leaves.', 'Friendliest and most playful. Easy to remember.',
    `<circle cx="32" cy="32" r="15" fill="var(--b)"/><path d="M15 32C7 33 2 28 2 17c9 0 14 5 13 15ZM15 32C7 31 2 36 2 47c9 0 14-5 13-15Z" fill="var(--l)"/><path d="M49 32c8 1 13-4 13-15-9 0-14 5-13 15ZM49 32c8-1 13 4 13 15-9 0-14-5-13-15Z" fill="var(--l)"/><path d="M27 24h7l4 4v12H27Z" fill="var(--k)"/>`],
  ['Two sheets', 'Two leaf sheets, one behind the other.', 'Says merge, stack, many files. Layered and solid.',
    `<path d="M22 4h16a4 4 0 0 1 4 4v18c0 10-8 18-18 18H8a4 4 0 0 1-4-4V22C4 12 12 4 22 4Z" fill="var(--l)"/><path d="M40 20h16a4 4 0 0 1 4 4v18c0 10-8 18-18 18H26a4 4 0 0 1-4-4V38c0-10 8-18 18-18Z" fill="var(--b)" stroke="var(--k)" stroke-width="4"/>`],
  ['Leaf f', 'A lowercase f. Its crossbar is a leaf.', 'Pure letter, warm and calm. Sits well beside the name.',
    `<path d="M22 60V24C22 11 30 4 47 5" fill="none" stroke="var(--b)" stroke-width="11"/><path d="M8 38C8 26 18 20 50 20c-3 13-14 18-42 18Z" fill="var(--k)" stroke="var(--k)" stroke-width="7"/><path d="M8 38C8 26 18 20 50 20c-3 13-14 18-42 18Z" fill="var(--l)"/>`],
  ['Cut leaf', 'A solid page with a leaf cut out of it.', 'One colour only. Best for stamps, engraving and tiny sizes.',
    `<path d="M15 4h20l19 19v31a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z" fill="var(--b)"/><path d="M19 50c0-17 9-25 26-25 0 17-9 25-26 25Z" fill="var(--k)"/><path d="m16 53 17-17" stroke="var(--b)" stroke-width="3.500" stroke-linecap="round"/>`],
  ['Sprouting folder', 'A folder with a leaf for a tab.', 'Clearest about files. Closest to icons people know.',
    `<path d="M4 24a5 5 0 0 1 5-5h16l6 6h24a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" fill="var(--b)"/><path d="M34 21C34 9 42 3 58 3c0 12-8 18-24 18Z" fill="var(--l)"/>`],
  ['Fresh out', 'A download arrow. The head is two leaves.', 'About the moment you get your file back. Most active.',
    `<path d="M27 8a5 5 0 0 1 10 0v26H27Z" fill="var(--b)"/><path d="M30 46C16 46 9 38 9 23c14 0 21 8 21 23ZM34 46c14 0 21-8 21-23-14 0-21 8-21 23Z" fill="var(--l)"/><rect x="8" y="52" width="48" height="9" rx="4.500" fill="var(--b)"/>`],
]
const svg = (art, size) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${art}</svg>`
const dot = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M0 22C0 9 9 0 24 0c0 14-10 22-24 22Z" fill="var(--l)"/></svg>'
const word = `<span class="leafword">F<i>ı${dot}</i>leM<i>ı${dot}</i>nt</span>`
const name = '<span class="name">FileMint</span>'

const row = (n, title, idea, why, big, lock, tiny, tile) => `<section id="d${n}"><div class="big">${big}</div><div class="talk"><h2><span>${n}</span>${title}</h2><p>${idea}</p><p class="why">${why}</p></div>
<div class="use"><div class="light">${lock}</div><div class="pine">${lock}</div><div class="mint">${lock}</div></div>
<div class="small"><span class="tab">${tiny(16)}<b>FileMint</b></span>${tiny(24)}<span class="app pine">${tile}</span><span class="app mint">${tile}</span></div></section>`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FileMint logo directions</title><style>
@font-face{font-family:FD;src:url(data:font/woff2;base64,${display});font-weight:300 800}@font-face{font-family:FS;src:url(data:font/woff2;base64,${sans});font-weight:300 800}
*{box-sizing:border-box}body{margin:0;font:17px/1.5 FS,sans-serif;color:#12372a;background:#fff;--b:#12372a;--l:#2b8257;--k:#fff}
main{max-width:1240px;margin:auto;padding:clamp(28px,5vw,64px) clamp(20px,3.85vw,56px)}
h1{font:600 clamp(2.4rem,6vw,4.75rem)/.98 FD;letter-spacing:-.045em;margin:0 0 18px}h1+p{max-width:36em;color:#52695f;margin:0 0 20px}
.wall{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:44px 0 24px;border-top:1px solid #dbe7e0}.wall a{color:inherit;text-decoration:none;font-size:14px;font-weight:600;padding:24px 0;display:grid;gap:14px;border-bottom:1px solid #dbe7e0}.wall .leafword{font-size:27px;height:64px;display:flex;align-items:center}
section{display:grid;grid-template-columns:260px minmax(0,1fr);column-gap:clamp(24px,5vw,72px);row-gap:28px;padding:64px 0;border-top:1px solid #dbe7e0;align-items:center}
.big{display:grid;place-items:center;aspect-ratio:1;background:#eaf5ef;--k:#eaf5ef;border-radius:2.5rem .75rem}.big .leafword{font-size:54px}
h2{font:600 2.2rem/1 FD;letter-spacing:-.04em;margin:0 0 14px}h2 span{color:#2b8257;margin-inline-end:.45em}p{margin:0 0 6px;max-width:34em}.why{color:#52695f}
.use{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr)}.use>div{height:150px;display:flex;align-items:center;justify-content:center;gap:13px}.light{border:1px solid #dbe7e0}
.pine{background:#12372a;color:#fff;--b:#fff;--l:#b9e4cd;--k:#12372a}.mint{background:#b9e4cd;--k:#b9e4cd}
.name{font:600 38px/1 FD;letter-spacing:-.05em}.leafword{font:600 42px/1 FD;letter-spacing:-.05em}.leafword i{font-style:normal;position:relative}.leafword i svg{position:absolute;left:.055em;top:.02em;width:.25em;height:.23em}
.small{grid-column:1/-1;display:flex;align-items:center;gap:26px;flex-wrap:wrap}.tab{display:flex;align-items:center;gap:9px;font-size:13px;background:#eef1ef;--k:#eef1ef;padding:9px 60px 9px 13px;border-radius:9px 9px 0 0}.tab b{font-weight:500}.app{width:68px;height:68px;border-radius:16px;display:grid;place-items:center}.app .leafword{font-size:0}
@media(max-width:700px){section{grid-template-columns:1fr;padding:44px 0}.big{width:200px}.use{grid-template-columns:1fr}.use>div{height:110px}}
</style></head><body><main><h1>Thirteen ways to draw FileMint</h1><p>Same colours, same type, same sizes for each, so only the idea differs. Look at the small tab icon as hard as the big one. Pick a number, or mix two.</p>
<nav class="wall">${marks.map(([t, , , a], i) => `<a href="#d${i + 1}">${svg(a, 64)}${i + 1}. ${t}</a>`).join('')}<a href="#d13">${word}13. Leaf dots</a></nav>
${marks.map(([t, idea, why, a], i) => row(i + 1, t, idea, why, svg(a, 150), svg(a, 46) + name, (s) => svg(a, s), svg(a, 42))).join('')}
${row(13, 'Leaf dots', 'No symbol. The name has two i’s, so both dots become leaves.', 'Most confident. Needs one of the marks above, or a single leaf, for the app icon.', word, word, (s) => `<svg viewBox="-2 -2 28 26" width="${s}" height="${s}">${leaf(0, 22, 1)}</svg>`, `<svg viewBox="-2 -2 28 26" width="42" height="42">${leaf(0, 22, 1)}</svg>`)}
</main></body></html>`
fs.writeFileSync('brand/logo-directions.html', html)
