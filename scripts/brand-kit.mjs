// Builds brand/brand-kit.html, one self-contained file, from the real sheets, ring and compiled CSS.
// Run after `npm run build`: npm run brand
import fs from 'node:fs'
import { sheets, sheetSvg, mark, ink } from '../src/brand/sheets.ts'
import { placeRing } from '../src/brand/ring.ts'

const assets = fs.readdirSync('dist/assets')
const b64 = (file) => fs.readFileSync(`dist/assets/${file}`).toString('base64')
const cssFile = assets.find((f) => /^index-.*\.css$/.test(f) && fs.readFileSync(`dist/assets/${f}`, 'utf8').includes('--color-brand-300'))
const font = (name) => b64(assets.find((f) => f.startsWith(name)))
const css = fs.readFileSync(`dist/assets/${cssFile}`, 'utf8').replace(/@font-face\s*{[^}]*}/g, '')
const fonts = [
  ['Funnel Display Variable', 'funnel-display-latin-wght'],
  ['Funnel Sans Variable', 'funnel-sans-latin-wght'],
  ['Noto Sans Arabic Variable', 'noto-sans-arabic-arabic-wght'],
]
  .map(([family, file]) => `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${font(file)}) format('woff2');font-weight:100 900}`)
  .join('')

const slugs = Object.keys(sheets)
const label = (slug) => JSON.parse(fs.readFileSync('src/i18n/locales/en.json', 'utf8')).tools[slug].name
const logo = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="FileMint mark">${mark(body)}</svg>`
const lockup = (size, body, _leaf, text = body) => `<span class="lockup" style="font-size:${size}px;color:${text}">${logo(size * 1.18, body)}FileMint</span>`
const sheet = (slug, style = '') => `<span class="sheet" style="${style}">${sheetSvg(slug)}</span>`
const symbols = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${slugs.map((s) => sheetSvg(s).replace('<svg ', `<symbol id="s-${s}" `).replace(/<\/svg>$/, '</symbol>')).join('')}</svg>`
const ring = (rise, radius, w, count = 93) =>
  placeRing(count, 0.4, rise, radius)
    .map((p) => `<use href="#s-${slugs[(p.index * 11) % slugs.length]}" width="${w}" height="${(w * 4) / 3}" x="${-w / 2}" y="${(-w * 4) / 3}" transform="matrix(${p.matrix.map((n) => n.toFixed(3)).join(' ')})" opacity="${p.fog.toFixed(2)}"/>`)
    .join('')

const colours = [
  ['Paper', '#ffffff', 'The page. Pure white, always.', 60, ink.pine],
  ['Wash', ink.wash, 'Quiet fields, drop areas.', 12, ink.pine],
  ['Mint', ink.mint, 'Whole bands. The primary button on dark.', 12, ink.pine],
  ['Pine', ink.pine, 'All text. The primary button on light.', 10, ink.paper],
  ['Leaf', ink.leaf, 'Links, focus, done.', 2, ink.paper],
  ['PDF red', ink.red, 'PDF sheets.', 1.4, ink.paper],
  ['Photo blue', ink.blue, 'Image sheets.', 1.3, ink.paper],
  ['Doc amber', ink.amber, 'Document sheets.', 1.3, ink.pine],
]

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FileMint brand kit</title>
<style>${fonts}${css}</style>
<style>
html{scroll-behavior:smooth}
.k{max-width:1240px;margin:0 auto;padding-inline:clamp(20px,3.85vw,56px)}
.k-s{padding-block:clamp(72px,10vw,136px)}
.k h2{font-size:clamp(2.1rem,5vw,4rem);font-weight:500;letter-spacing:-.045em;line-height:1;margin:0 0 20px}
.k h3{font-size:1.15rem;font-weight:600;letter-spacing:-.02em;margin:0 0 6px}
.lead{font-size:clamp(1.05rem,1.5vw,1.3rem);line-height:1.5;max-width:38em;color:var(--fm-muted)}
.on-pine{background:${ink.pine};color:#fff}.on-pine .lead,.on-pine .note{color:#b6cdc2}
.on-mint{background:${ink.mint}}.on-mint .lead,.on-mint .note{color:#214a39}
.on-wash{background:${ink.wash}}
.note{font-size:.95rem;line-height:1.55;color:var(--fm-muted);margin:0}
.lockup{display:inline-flex;align-items:center;gap:.28em;font-family:var(--font-display);font-weight:600;letter-spacing:-.05em;line-height:1}
.cover{min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.cover h1{font-size:clamp(3rem,10vw,9rem);font-weight:500;letter-spacing:-.06em;line-height:.9;margin:0}
.fan{display:flex;justify-content:center;margin-bottom:-7vw}
.fan .sheet{width:15%;margin-inline:-1.4%;flex:none;transform-origin:50% 130%;transition:translate .3s cubic-bezier(.22,1,.36,1)}
.fan .sheet:hover{translate:0 -6%}
.two{display:grid;gap:clamp(32px,6vw,88px);grid-template-columns:minmax(0,5fr) minmax(0,7fr);align-items:start}
.marks{display:grid;grid-template-columns:repeat(4,1fr)}.marks>div{aspect-ratio:1;display:grid;place-items:center}
.con{position:relative}.con svg{display:block;width:100%}
.bar{display:flex;height:340px;overflow:hidden}
.bar>div{padding:20px 16px;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;transition:flex-grow .35s cubic-bezier(.22,1,.36,1)}
.bar>div:hover{flex-grow:26!important}
.bar b{font-weight:600}.bar span{white-space:nowrap}
.hexes{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 24px;margin-top:40px}
.wall{display:grid;grid-template-columns:repeat(8,1fr);gap:32px 20px}
.wall a{color:inherit;text-decoration:none;font-size:.86rem;font-weight:500;line-height:1.25}.wall .sheet{margin-bottom:10px;transition:translate .25s cubic-bezier(.22,1,.36,1)}.wall a:hover .sheet{translate:0 -8px}
.spec{display:flex;align-items:baseline;gap:32px;padding-block:18px;border-top:1px solid var(--fm-line)}
.spec small{flex:0 0 210px;color:var(--fm-muted);font-size:.9rem}
.modes{display:grid;grid-template-columns:1fr 1fr}.mode{padding:clamp(24px,4vw,56px);display:grid;gap:24px;background:var(--fm-canvas);color:var(--fm-ink)}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.glassdemo{position:relative;height:250px;overflow:hidden;border-radius:2.5rem .75rem;background:var(--fm-soft)}
.glassdemo .sheets{position:absolute;inset:56px 0 auto;display:flex;gap:14px;justify-content:center}.glassdemo .sheets .sheet{width:120px;flex:none}
.glassbar{position:absolute;inset:18px 18px auto;height:62px;display:flex;align-items:center;justify-content:space-between;padding:0 10px 0 18px;border-radius:1.5rem .5rem}
.frames{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.frames svg{width:100%;display:block;background:#fff}
table{width:100%;border-collapse:collapse}td{padding:14px 16px 14px 0;border-top:1px solid var(--fm-line);vertical-align:top;line-height:1.5}td:first-child{font-weight:600;width:36%}
.say{display:grid;grid-template-columns:1fr 1fr;gap:0 56px}.say p{font-family:var(--font-display);font-size:clamp(1.2rem,2.2vw,1.8rem);letter-spacing:-.03em;line-height:1.2;margin:0;padding:18px 0;border-top:1px solid rgb(18 55 42/.2)}.say .no{text-decoration:line-through;text-decoration-thickness:1px;color:#52695f}
.dd{display:grid;grid-template-columns:1fr 1fr;gap:0 56px}.dd h3{font-size:1.6rem;padding-bottom:14px}.dd p{margin:0;padding:14px 0;border-top:1px solid var(--fm-line);line-height:1.5}
.applied{display:grid;grid-template-columns:7fr 5fr;gap:20px}
.applied>div{overflow:hidden;position:relative}
@media(max-width:820px){.two,.modes,.dd,.applied,.say,.frames{grid-template-columns:1fr}.wall{grid-template-columns:repeat(4,1fr);gap:24px 12px}.marks,.hexes{grid-template-columns:1fr 1fr}.bar{flex-direction:column;height:560px}.bar>div{padding:8px 16px}.spec{flex-direction:column;gap:6px}.spec small{flex:none}.fan .sheet{width:30%;margin-inline:-6%}}
</style></head><body>${symbols}

<header class="cover on-mint"><div class="k" style="width:100%;padding-top:28px;display:flex;justify-content:space-between;align-items:center">${lockup(28, ink.pine, ink.leaf)}<span style="font-weight:500">Brand kit, December 2026</span></div>
<div class="k" style="width:100%"><h1>Fresh files,<br>made right here.</h1></div>
<div class="fan">${['page-counter', 'compress-pdf', 'image-resizer', 'merge-pdf', 'qr-code-generator', 'csv-viewer', 'word-to-pdf', 'image-rotator'].map((s, i) => sheet(s, `rotate:${(i - 3.5) * 3.2}deg;margin-top:${Math.abs(i - 3.5) ** 2 * 0.35}vw`)).join('')}</div></header>

<section class="k k-s two"><h2>A mint makes fresh notes. This one makes fresh files.</h2><div><p class="lead" style="color:var(--fm-ink)">Everything in FileMint is paper. A tool is a sheet that shows its own job. The hero is a ring of those sheets. The logo is a page with a leaf cut out of it.</p><p class="lead">So nothing needs a stock icon, a plain card or a glowing background. If a block could sit on any other site, it gets redrawn as paper.</p></div></section>

<section><div class="marks"><div>${logo(150, ink.pine, ink.leaf)}</div><div class="on-pine">${logo(150, '#ffffff', ink.mint)}</div><div class="on-mint">${logo(150, ink.pine, ink.leaf)}</div><div style="background:${ink.leaf}">${logo(150, '#ffffff', ink.mint)}</div></div>
<div class="k k-s two"><div><h2>The mark</h2><p class="lead">A solid page with a leaf cut out of it. One colour only, so it works as a stamp, on a receipt and at 16 px.</p><p class="note" style="margin-top:20px">Clear space: the height of the cut corner on every side. Smallest size: 16 px for the mark, 80 px for mark and name. One logo per screen.</p></div>
<div><div style="padding:32px 0;display:flex;flex-wrap:wrap;gap:36px 56px;align-items:center">${lockup(72, ink.pine, ink.leaf)}<div class="row" style="gap:24px;align-items:flex-end">${[64, 40, 24, 16].map((s) => logo(s, ink.pine, ink.leaf)).join('')}</div></div>
<p class="note">Pine on light grounds, white on dark ones. The leaf is always a hole, so the ground shows through it. No second colour, gradient, outline, shadow or tilt.</p></div></div></section>

<section class="k" style="padding-bottom:clamp(72px,10vw,136px)"><h2>Colour is printed ink</h2><p class="lead" style="margin-bottom:36px">Flat, like a good risograph. Widths below are the real share of a page. No gradients, no glow, no tint behind text.</p>
<div class="bar" style="border:1px solid var(--fm-line)">${colours.map(([n, h, , w, t]) => `<div style="background:${h};color:${t};flex:${w} 1 0">${w > 9 ? `<b>${n}</b><span>${h}</span>` : ''}</div>`).join('')}</div>
<div class="hexes">${colours.map(([n, h, use]) => `<div><h3><span style="display:inline-block;width:.8em;height:1em;border-radius:.15em;background:${h};border:1px solid rgb(18 55 42/.18);margin-inline-end:.5em;vertical-align:-.1em"></span>${n}</h3><p class="note"><span style="font-family:var(--font-mono);font-size:.86em">${h}</span><br>${use}</p></div>`).join('')}</div>
<p class="note" style="margin-top:36px;max-width:46em">Contrast: pine on white 13.1, pine on mint 9.4, muted text #52695F on white 5.9, leaf on white 4.7, white on PDF red 4.5. Red, blue and amber mark file kinds inside sheets. They are never buttons or section backgrounds.</p></section>

<section class="on-wash"><div class="k k-s"><h2>Funnel, in two cuts</h2><p class="lead" style="margin-bottom:44px">Funnel Display was drawn around things in motion being sorted into place, which is what this product does. Funnel Sans carries everything you read.</p>
<div class="spec"><small>Display, 500<br>56 to 88 px, -5%</small><span style="font:500 clamp(2.6rem,7vw,5.5rem)/1 var(--font-display);letter-spacing:-.05em">Merge, shrink, sign off</span></div>
<div class="spec"><small>Heading, 600<br>24 to 28 px, -3%</small><span style="font:600 1.75rem/1.15 var(--font-display);letter-spacing:-.03em">Your file is ready</span></div>
<div class="spec"><small>Text, 400<br>17 px on 32</small><span style="font-size:17px;line-height:32px;max-width:40em">Pages become pictures, so the text can no longer be selected, but the file gets much smaller.</span></div>
<div class="spec"><small>Label, 600<br>14 px. Nothing below 12 px.</small><span style="font-size:14px;font-weight:600">Page size</span></div>
<div class="spec"><small>Noto Sans Arabic<br>Urdu and Arabic, no tracking</small><span dir="rtl" style="font:600 clamp(1.8rem,4vw,3rem)/1.5 'Noto Sans Arabic Variable'">تازہ فائلیں، یہیں تیار</span></div></div></section>

<section class="k k-s"><h2>35 sheets, 35 jobs</h2><p class="lead" style="margin-bottom:48px">The only pictures in the product. Each has one ground, one contrasting fold and the job drawn in three or four flat shapes. Point at one: the parts slide in from the before and settle in the after.</p><div class="wall">${slugs.map((s) => `<a href="#sheets" onclick="return false">${sheet(s)}${label(s)}</a>`).join('')}</div>
<p class="note" style="margin-top:40px;max-width:46em">New tool? Draw on 120 by 160 with 7 px corners. Keep the top right 32 px clear for the fold. Red ground for PDF, blue for photos, amber for documents, green for text and data. Use pine when two of the same ground would touch.</p></section>

<section class="on-pine"><div class="k k-s two"><div><h2>The leaf corner</h2><p class="lead">Two big corners, two small ones, always big at the top left. It turns up on buttons, panels and the header, and it is how you know a screen is ours.</p></div>
<div style="display:grid;gap:24px"><div style="height:190px;background:${ink.mint};color:${ink.pine};border-radius:2.5rem .75rem;padding:20px 24px;font-weight:500">Panel, 40 and 12 px<div style="margin-top:18px;height:92px;background:#fff;border-radius:1.25rem .375rem;padding:14px 18px">Inside it, 20 and 6 px</div></div><p class="note">Inner corner = outer corner minus the padding. Inputs and menu rows use an even 12 px. Sheets keep their own shape: three soft corners and a fold.</p></div></div></section>

<section class="k k-s"><h2>glasscn, in our clothes</h2><p class="lead" style="margin-bottom:44px">Every control is the real glasscn component. We change its variables and nothing else: pine shadow, leaf corners, all lit edges and bevels off. Glass is only for things that float over sheets, such as the header, menus and dialogs. Work areas are plain paper.</p>
<div class="modes">${['', 'dark'].map((m) => `<div class="mode ${m}" style="${m ? '' : 'border:1px solid var(--fm-line)'}"><div class="glassdemo"><div class="sheets">${['merge-pdf', 'image-resizer', 'page-counter', 'csv-viewer', 'word-to-pdf'].map((s) => sheet(s)).join('')}</div><div class="glassbar glass-thick">${lockup(20, m ? '#ffffff' : ink.pine, m ? ink.mint : ink.leaf)}<span class="btn btn-accent btn-md">Add a file</span></div></div>
<div class="row"><button class="btn btn-accent btn-md">Process file</button><button class="btn btn-secondary btn-md">Start over</button><button class="btn btn-ghost btn-md">Cancel</button><button class="btn btn-accent btn-md" disabled>Not yet</button></div>
<div><label class="label">Page range</label><input class="input" value="1-3, 8"></div>
<div class="dropzone" style="padding-block:28px"><b style="font:600 1.1rem var(--font-display)">Drop your PDF here</b><span class="hint">or browse from your device, up to 100 MB</span></div>
<div class="row"><span class="badge">PDF</span><span class="badge">842 KB</span><span class="kbd">Esc</span></div></div>`).join('')}</div>
<p class="note" style="margin-top:28px;max-width:46em">One filled button per view: pine on light, mint on dark. On hover it moves one shade. On press it shrinks 3%. The focus ring is 2 px leaf with a 3 px gap.</p></section>

<section class="on-wash"><div class="k k-s"><h2>The ring</h2><p class="lead" style="margin-bottom:40px">The one big move. Sheets circle the preview. As you scroll, the ring stands up until it faces you, and becomes the line your files never cross.</p>
<div class="frames">${[[0, 'Resting. Turns slowly, you can spin it by hand.'], [0.45, 'Rising. Driven only by the scroll.'], [1, 'Facing you. Holds still while you read.']].map(([r, t]) => `<div><svg viewBox="-260 -215 520 400" aria-hidden="true">${ring(r, r === 1 ? 150 : 190, 26)}</svg><p class="note" style="margin-top:12px">${t}</p></div>`).join('')}</div>
<table style="margin-top:56px"><tr><td>Hover and press</td><td>200 ms</td></tr><tr><td>A sheet settling</td><td>2.4 s, with the after held for more than half of it</td></tr><tr><td>Curve</td><td>Fast out, slow in: cubic-bezier(.22, 1, .36, 1). No bounce.</td></tr><tr><td>Sections</td><td>Every hand-off is driven by the scroll and no two match: the ring opens past you, a sheet grows into the page, a cut-corner page slides over, sheets drop into the folder.</td></tr><tr><td>Reduced motion</td><td>The ring stands still, and each section shows its finished state.</td></tr></table></div></section>

<section class="on-wash"><div class="k k-s"><h2>What makes it trusted</h2><p class="lead" style="margin-bottom:40px">Taken from 1,837 do and don't lines across 133 design systems, read with banks, payment companies and work tools first.</p><div class="dd"><div><h3>Do</h3>${[
  'Show the real tool working. A screen people can check beats any claim.',
  'Give proof the reader can run: switch off the Wi-Fi, the tools still work.',
  'Say the limit before the button, in the same size as the benefit.',
  'Keep one filled button per view, always pine on light.',
  'Leave space empty. One idea and one action per section.',
  'Set display type at 500, tight, in sentence case.',
  'Line up every number with tabular figures.',
  'Let whole bands of flat colour divide the page.',
  'Put a real person and a real address behind the product.',
].map((x) => `<p>${x}</p>`).join('')}</div><div><h3>Don't</h3>${[
  'No gradients, mesh, aurora, glow or neon. 59 of 78 gradient rules say no.',
  'No drop shadow on cards, buttons or type. 122 of 154 shadow rules say no.',
  'No second action colour. Red, blue and amber stay inside sheets.',
  'No heading heavier than 500, no all caps, no wide tracking.',
  'No badges, star ratings, user counts or logos we cannot prove.',
  'No stock icons in tinted squares, no stock photos, no emoji.',
  'No plain white cards in rows of three.',
  'No countdowns, exclamation marks or words like unlock and supercharge.',
  'No pure black. The darkest tone is pine.',
].map((x) => `<p>${x}</p>`).join('')}</div></div></div></section>

<section class="on-mint"><div class="k k-s"><h2>Plain words</h2><p class="lead" style="margin-bottom:36px">Short sentences that say what happens to the file. The limits are said before you press the button.</p><div class="say"><p>Your file is ready.</p><p class="no">Processing completed successfully!</p><p>The work happens in this tab.</p><p class="no">Privacy-first local architecture</p><p>Text can't be selected after this.</p><p class="no">Optimized output format</p><p>Free, with no account.</p><p class="no">Unlock powerful tools today</p></div></div></section>

<section class="k k-s"><h2>What we borrowed, and from whom</h2><p class="lead" style="margin-bottom:32px">67 design systems read. These are the rules that kept coming back among calm tools people use for work, and how each one lands here.</p><table>
${[
  ['Apple, Ramp, Vercel, Uber', 'One action colour and nothing decorative in it. Ours is pine.'],
  ['Dribbble, Pinterest, Airbnb', 'The thumbnail carries the colour and the frame stays silent. Sheets have no card around them.'],
  ['Figma, Webflow, Clay, PayPal', 'Colour arrives as whole flat bands, not as accents. Ours is mint, once or twice per page.'],
  ['Airtable, Cal.com, Wired', 'A white hero with no gradient, mesh or spotlight behind it.'],
  ['Linear, GitHub, Ghost, Sanity', 'Depth from surface steps and hairlines instead of card shadows.'],
  ['Notion, Miro, Todoist', 'File kinds and categories get their own colours, kept away from buttons.'],
  ['Revolut, Mercury, Coinbase, Stripe', 'Large headings with tight tracking and a medium weight. Ours stops at 500.'],
  ['Basecamp, PlanetScale', 'Plain sentences, and the limits written where you will see them.'],
  ['Mercury, Perplexity', 'Greys tinted with the brand ink. Our muted text is a grey pine.'],
  ['Starbucks, NerdWallet, Wise', 'A green brand works when each green has one job.'],
].map(([a, b]) => `<tr><td>${a}</td><td class="note">${b}</td></tr>`).join('')}</table></section>

<section class="k" style="padding-bottom:clamp(72px,10vw,136px)"><h2 style="margin-bottom:36px">In use</h2><div class="applied"><div style="border:1px solid var(--fm-line);aspect-ratio:16/10"><svg viewBox="-450 -300 900 562" style="width:100%;display:block" font-family="Funnel Display Variable"><text y="-200" text-anchor="middle" font-size="52" font-weight="600" letter-spacing="-2.4" fill="${ink.pine}">Fresh files, made right here.</text><g transform="translate(0 85)">${ring(0, 290, 40)}</g><use href="#s-merge-pdf" x="-57" y="-80" width="114" height="152"/></svg></div>
<div style="display:grid;gap:20px"><div class="on-pine" style="display:flex;align-items:center;justify-content:center;gap:28px;padding:36px"><span style="width:120px;height:120px;background:${ink.mint};border-radius:28px;display:grid;place-items:center">${logo(78, ink.pine, ink.leaf)}</span><span style="width:72px;height:72px;background:#fff;border-radius:17px;display:grid;place-items:center">${logo(46, ink.pine, ink.leaf)}</span></div>
<div class="on-mint" style="padding:32px;display:flex;flex-direction:column;justify-content:space-between;min-height:230px;overflow:hidden"><span style="font:600 2rem/1 var(--font-display);letter-spacing:-.04em">Merge two PDFs.<br>Keep both private.</span><div style="display:flex;justify-content:space-between;align-items:flex-end">${lockup(22, ink.pine, ink.leaf)}${sheet('merge-pdf', 'width:120px;rotate:8deg;margin-bottom:-70px')}</div></div></div></div></section>
</body></html>`

fs.mkdirSync('brand', { recursive: true })
fs.writeFileSync('brand/brand-kit.html', html)
console.log(`brand/brand-kit.html ${(html.length / 1024).toFixed(0)} KB`)
