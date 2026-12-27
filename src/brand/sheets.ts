/**
 * FileMint's one picture system: every tool is a sheet of paper that shows its own job.
 * Plain SVG strings, so the hero canvas, the pages and the brand kit all draw the same art.
 *
 * Parts with mv() start displaced and settle into place while a sheet is live (see .sheet in index.css).
 */
export const ink = {
  pine: '#12372a',
  leaf: '#2b8257',
  mint: '#b9e4cd',
  paper: '#ffffff',
  wash: '#eaf5ef',
  red: '#cf4a34',
  redWash: '#f3ded8',
  blue: '#2b5cb8',
  blueWash: '#dbe5f5',
  amber: '#e2a53a',
  amberWash: '#f6ead0',
} as const

const { pine, leaf, mint, paper, wash, red, redWash, blue, blueWash, amber, amberWash } = ink

type Move = { x?: number; y?: number; r?: number; s?: number; sx?: number; sy?: number }

const mv = ({ x = 0, y = 0, r = 0, s = 1, sx = s, sy = s }: Move, art: string) =>
  `<g class="mv" style="--x:${x}px;--y:${y}px;--r:${r}deg;--sx:${sx};--sy:${sy}">${art}</g>`

const box = (x: number, y: number, w: number, h: number, fill: string, r = 3, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`

const rows = (x: number, y: number, widths: number[], fill: string, gap = 11, h = 4) =>
  widths.map((w, i) => box(x, y + i * gap, w, h, fill, h / 2)).join('')

const word = (x: number, y: number, text: string, size: number, fill: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="${anchor}" letter-spacing="${-size * 0.04}">${text}</text>`

/** A small page with a folded corner. */
const page = (x: number, y: number, w: number, h: number, fill: string, fold: string, more = '') => {
  const c = w * 0.28
  return `<path d="M${x + 3} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - 3}a3 3 0 0 1-3 3H${x + 3}a3 3 0 0 1-3-3V${y + 3}a3 3 0 0 1 3-3Z" fill="${fill}" ${more}/><path d="M${x + w - c} ${y}c0 ${c * 0.7} ${c * 0.3} ${c} ${c} ${c}Z" fill="${fold}"/>`
}

/** A photo: flat sky, sun and two hills. */
const photo = (x: number, y: number, w: number, h: number, sky: string = blueWash, more = '') =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 80 60" preserveAspectRatio="xMidYMid slice" ${more}><rect width="80" height="60" fill="${sky}"/><circle cx="56" cy="19" r="8" fill="${amber}"/><path d="M-10 60 22 24l32 36Z" fill="${leaf}"/><path d="M26 60 54 34l36 26Z" fill="${pine}"/></svg>`

const checker = (x: number, y: number, cols: number, n: number, size: number) =>
  Array.from({ length: cols * n }, (_, i) => {
    const cx = i % cols
    const cy = Math.floor(i / cols)
    return (cx + cy) % 2 ? '' : box(x + cx * size, y + cy * size, size, size, '#c9d9d0', 0)
  }).join('')

const arrow = (x: number, y: number, fill: string, r = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${r})" d="M-9 0H7M1-6 7 0 1 6" fill="none" stroke="${fill}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`

const lock = (x: number, y: number, body: string, key: string, open: boolean) =>
  mv(
    { y: open ? 9 : -9 },
    `<path d="M${x - 11} ${y + 2}V${y - 9}a11 11 0 0 1 22 0${open ? 'v3' : `V${y + 2}`}" fill="none" stroke="${body}" stroke-width="5" stroke-linecap="round"/>`,
  ) +
  box(x - 18, y, 36, 29, body, 5) +
  `<circle cx="${x}" cy="${y + 12}" r="4" fill="${key}"/>` +
  box(x - 1.6, y + 13, 3.2, 8, key, 1.6)

const qr = () => {
  const n = 13
  const u = 6
  const eye = (cx: number, cy: number) =>
    box(21 + cx * u, 48 + cy * u, u * 4, u * 4, pine, 3) + box(21 + (cx + 1) * u, 48 + (cy + 1) * u, u * 2, u * 2, mint, 1)
  let bits = ''
  for (let i = 0; i < n * n; i += 1) {
    const cx = i % n
    const cy = Math.floor(i / n)
    const inEye = (cx < 5 && cy < 5) || (cx > 7 && cy < 5) || (cx < 5 && cy > 7)
    if (!inEye && (cx * 7 + cy * 11 + cx * cy * 3) % 5 < 2) bits += box(21 + cx * u, 48 + cy * u, u, u, pine, 0.8)
  }
  return bits + eye(0, 0) + eye(9, 0) + eye(0, 9)
}

type Sheet = { bg: string; fold: string; art: string }

export const sheets: Record<string, Sheet> = {
  'merge-pdf': {
    bg: red,
    fold: redWash,
    art:
      mv({ x: -16, y: 6, r: -14 }, page(20, 44, 54, 72, redWash, red)) +
      mv({ x: 18, y: 10, r: 12 }, page(44, 62, 54, 72, paper, redWash) + rows(52, 92, [36, 36, 22], redWash, 10)),
  },
  'split-pdf': {
    bg: redWash,
    fold: red,
    art:
      mv({ y: 12 }, page(26, 28, 68, 50, red, redWash) + rows(36, 50, [36, 46], redWash, 11)) +
      `<path d="M10 90H110" stroke="${pine}" stroke-width="2.6" stroke-dasharray="7 6" stroke-linecap="round"/>` +
      mv({ y: -12 }, box(26, 102, 68, 40, red) + rows(36, 113, [46, 28], redWash, 11)),
  },
  'compress-pdf': {
    bg: pine,
    fold: mint,
    art:
      mv({ sy: 1.75 }, box(28, 72, 64, 36, paper) + rows(38, 80, [44, 44, 26], red, 8, 3)) +
      mv({ y: -26 }, box(20, 56, 80, 10, mint, 2) + arrow(60, 42, mint, 90)) +
      mv({ y: 26 }, box(20, 114, 80, 10, mint, 2) + arrow(60, 138, mint, -90)),
  },
  'rotate-pdf': {
    bg: amber,
    fold: amberWash,
    art:
      mv({ r: -90 }, box(18, 58, 84, 60, paper) + rows(30, 74, [58, 58, 36], red, 12)) +
      `<path d="M32 42a40 40 0 0 1 52-6" fill="none" stroke="${pine}" stroke-width="3.4" stroke-linecap="round"/><path d="m74 26 11 10-13 7" fill="none" stroke="${pine}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  'delete-pdf-pages': {
    bg: paper,
    fold: red,
    art:
      [0, 1, 2, 3, 5].map((i) => box(16 + (i % 3) * 31, 48 + Math.floor(i / 3) * 42, 26, 35, redWash) + rows(21 + (i % 3) * 31, 58 + Math.floor(i / 3) * 42, [16, 10], red, 8, 3)).join('') +
      box(47, 90, 26, 35, 'none', 3, `stroke="${red}" stroke-width="1.6" stroke-dasharray="4 4"`) +
      mv({ x: -9, y: -26, r: -18 }, `<g transform="rotate(18 66 126)">${box(56, 114, 26, 35, red)}${rows(61, 124, [16, 10], redWash, 8, 3)}</g>`),
  },
  'extract-pdf-pages': {
    bg: red,
    fold: redWash,
    art:
      mv({ y: 44 }, page(36, 26, 48, 64, paper, redWash) + rows(44, 52, [32, 32, 18], red, 10)) +
      box(18, 88, 84, 58, '#a93a27', 4) +
      box(18, 100, 84, 46, redWash, 4) +
      rows(30, 114, [60, 40], red, 12),
  },
  'protect-pdf': { bg: pine, fold: mint, art: page(24, 34, 72, 98, paper, mint) + rows(34, 118, [52], mint) + lock(60, 74, pine, mint, false) },
  'unlock-pdf': { bg: mint, fold: pine, art: page(24, 34, 72, 98, paper, pine) + rows(34, 118, [52], mint) + lock(60, 74, leaf, paper, true) },
  'pdf-to-word': {
    bg: amberWash,
    fold: amber,
    art:
      mv({ x: 14, y: 16 }, page(16, 34, 46, 60, red, redWash) + word(39, 74, 'PDF', 15, paper, 'middle')) +
      mv({ x: -14, y: -16 }, page(56, 78, 50, 66, amber, amberWash) + rows(64, 106, [34, 34, 20], pine, 10)) +
      arrow(38, 116, pine, 45),
  },
  'pdf-to-images': {
    bg: blueWash,
    fold: blue,
    art:
      page(14, 30, 50, 66, red, redWash) +
      word(39, 74, 'PDF', 15, paper, 'middle') +
      mv({ x: -30, y: -22 }, `<g transform="rotate(-7 74 108)">${box(38, 86, 56, 44, paper)}${photo(42, 90, 48, 36)}</g>`) +
      mv({ x: -40, y: -34 }, `<g transform="rotate(6 80 122)">${box(50, 104, 56, 44, paper)}${photo(54, 108, 48, 36, amberWash)}</g>`),
  },
  'images-to-pdf': {
    bg: blue,
    fold: blueWash,
    art:
      page(22, 40, 76, 102, paper, blueWash) +
      mv({ x: -14, y: -24, r: -10 }, photo(31, 66, 58, 32)) +
      mv({ x: 14, y: 24, r: 10 }, photo(31, 103, 58, 30, amberWash)),
  },
  'word-to-pdf': {
    bg: amber,
    fold: amberWash,
    art:
      page(20, 36, 80, 106, paper, amberWash) +
      rows(30, 66, [44, 60, 60, 38], pine, 11) +
      mv({ y: -22, s: 1.5 }, `<g transform="rotate(-6 76 124)">${box(50, 112, 52, 24, red, 4)}${word(76, 129, 'PDF', 15, paper, 'middle')}</g>`),
  },
  'image-compressor': {
    bg: blueWash,
    fold: blue,
    art:
      box(14, 44, 92, 100, 'none', 4, `stroke="${blue}" stroke-width="1.8" stroke-dasharray="5 5"`) +
      mv({ s: 1.8 }, `<g>${box(34, 68, 52, 52, paper)}${photo(38, 72, 44, 44)}</g>`) +
      arrow(24, 54, blue, 45) +
      arrow(96, 134, blue, 225),
  },
  'image-resizer': {
    bg: blue,
    fold: blueWash,
    art: mv(
      { s: 0.55 },
      photo(18, 52, 84, 78) +
        box(18, 52, 84, 78, 'none', 0, `stroke="${paper}" stroke-width="2.4"`) +
        [[18, 52], [102, 52], [18, 130], [102, 130]].map(([x, y]) => box(x - 5, y - 5, 10, 10, paper, 2, `stroke="${pine}" stroke-width="1.6"`)).join(''),
    ),
  },
  'image-converter': {
    bg: pine,
    fold: amber,
    art:
      mv({ x: 20 }, photo(12, 44, 30, 96, redWash) + word(27, 58, 'JPG', 10, pine, 'middle')) +
      photo(45, 44, 30, 96, blueWash) +
      word(60, 58, 'PNG', 10, pine, 'middle') +
      mv({ x: -20 }, photo(78, 44, 30, 96, amberWash) + word(93, 58, 'WebP', 10, pine, 'middle')),
  },
  'jpg-to-png': {
    bg: blueWash,
    fold: blue,
    art:
      box(16, 44, 88, 88, paper) +
      checker(16, 44, 8, 8, 11) +
      `<path d="M28 132 58 78l30 54Z" fill="${leaf}"/><path d="M52 132 78 98l26 34Z" fill="${pine}"/>` +
      mv({ x: -34 }, `<circle cx="80" cy="68" r="11" fill="${amber}"/>`) +
      word(16, 150, 'PNG', 13, blue),
  },
  'png-to-jpg': { bg: amberWash, fold: blue, art: checker(16, 44, 8, 8, 11) + mv({ x: -40, sx: 0.1 }, photo(16, 44, 88, 88)) + word(16, 150, 'JPG', 13, blue) },
  'webp-converter': {
    bg: blue,
    fold: amber,
    art: mv({ y: 14, r: -8 }, photo(16, 42, 88, 66, amberWash)) + word(16, 142, 'WebP', 30, paper),
  },
  'image-cropper': {
    bg: pine,
    fold: blueWash,
    art:
      `<g opacity=".45">${photo(12, 44, 96, 100)}</g>` +
      mv(
        { x: -14, y: -12, s: 1.25 },
        photo(32, 62, 60, 60) +
          `<path d="M30 76V60H46M78 60H94V76M94 108V124H78M46 124H30V108" fill="none" stroke="${paper}" stroke-width="4" stroke-linecap="square"/>`,
      ),
  },
  'image-rotator': {
    bg: blueWash,
    fold: blue,
    art: mv({ r: 14 }, `<g transform="rotate(-14 60 92)">${box(22, 56, 76, 72, paper)}${photo(28, 62, 64, 50)}</g>`) + `<path d="M84 142a56 56 0 0 0 22-28" fill="none" stroke="${blue}" stroke-width="3.4" stroke-linecap="round"/><path d="m97 114 10-3 3 11" fill="none" stroke="${blue}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  'text-extractor': {
    bg: amber,
    fold: amberWash,
    art:
      word(16, 74, 'Aa', 46, pine) +
      mv({ x: -10 }, box(16, 92, 72, 14, paper, 2)) +
      rows(16, 97, [66], pine, 14) +
      mv({ x: -18 }, box(16, 110, 88, 14, paper, 2)) +
      rows(16, 115, [80], pine, 14) +
      rows(16, 133, [48], '#b57c1a'),
  },
  'page-counter': {
    bg: amberWash,
    fold: amber,
    art: mv({ x: -10, y: -8 }, box(36, 40, 66, 84, amber)) + mv({ x: -5, y: -4 }, box(27, 49, 66, 84, '#edc57c')) + box(18, 58, 66, 84, paper) + word(51, 113, '12', 38, pine, 'middle'),
  },
  'text-comparison': {
    bg: paper,
    fold: leaf,
    art:
      rows(14, 50, [40, 40], '#c9d9d0', 14, 6) +
      mv({ x: -12 }, box(12, 74, 44, 14, redWash, 2) + box(16, 78, 36, 6, red)) +
      rows(14, 98, [30, 40, 22], '#c9d9d0', 14, 6) +
      rows(66, 50, [40, 40], '#c9d9d0', 14, 6) +
      mv({ x: 12 }, box(64, 74, 44, 14, mint, 2) + box(68, 78, 36, 6, leaf)) +
      rows(66, 98, [30, 40, 22], '#c9d9d0', 14, 6),
  },
  'file-info': {
    bg: amber,
    fold: pine,
    art:
      page(18, 38, 66, 92, paper, amberWash) +
      rows(28, 66, [36, 46, 46, 30], amber, 12) +
      mv({ x: -26, y: -30 }, `<circle cx="76" cy="106" r="21" fill="${amberWash}" stroke="${pine}" stroke-width="6"/><path d="m92 122 14 15" stroke="${pine}" stroke-width="8" stroke-linecap="round"/>${word(76, 115, 'i', 25, pine, 'middle')}`),
  },
  'qr-code-generator': { bg: mint, fold: pine, art: mv({ s: 0.82 }, qr()) },
  'barcode-generator': {
    bg: paper,
    fold: pine,
    art:
      [3, 6, 2, 3, 8, 2, 5, 3, 2, 6, 3].reduce<[string, number]>(([s, x], w) => [s + box(x, 48, w, 74, pine, 0), x + w + 4], ['', 16])[0] +
      word(60, 140, '5 901234', 13, pine, 'middle') +
      mv({ y: -52 }, box(8, 108, 104, 4, red, 2)),
  },
  'word-counter': {
    bg: pine,
    fold: mint,
    art:
      word(16, 80, '248', 44, mint) +
      mv({ x: -14 }, box(16, 96, 34, 13, leaf, 3) + box(54, 96, 50, 13, leaf, 3)) +
      mv({ x: 14 }, box(16, 114, 52, 13, leaf, 3) + box(72, 114, 24, 13, leaf, 3)) +
      box(16, 132, 40, 13, leaf, 3),
  },
  'character-counter': {
    bg: mint,
    fold: leaf,
    art: 'filemint'
      .split('')
      .map((c, i) => {
        const x = 16 + (i % 2) * 46
        const y = 44 + Math.floor(i / 2) * 26
        const on = i === 5
        const cell = box(x, y, 42, 22, on ? pine : paper, 3) + word(x + 21, y + 16.5, c, 17, on ? mint : pine, 'middle')
        return on ? mv({ s: 0.5 }, cell) : cell
      })
      .join(''),
  },
  'text-case-converter': {
    bg: wash,
    fold: leaf,
    art: mv({ y: 14, s: 0.6 }, word(12, 122, 'A', 78, pine)) + mv({ s: 1.3 }, word(68, 122, 'a', 68, leaf)) + box(14, 134, 90, 4, pine, 2),
  },
  'json-formatter': {
    bg: pine,
    fold: amber,
    art: word(14, 64, '{', 28, mint) + mv({ x: -16 }, rows(34, 76, [28, 20, 34], mint, 14, 5)) + mv({ x: 14 }, rows(68, 76, [34, 22, 0], amber, 14, 5)) + word(14, 140, '}', 28, mint),
  },
  'csv-viewer': {
    bg: leaf,
    fold: mint,
    art:
      box(14, 46, 92, 94, paper, 4) +
      box(14, 46, 92, 18, mint, 4) +
      rows(20, 53, [20], pine) + rows(51, 53, [18], pine) + rows(81, 53, [18], pine) +
      mv({ y: -19 }, box(14, 83, 92, 19, wash, 0)) +
      [83, 102, 121].map((y) => box(14, y - 0.5, 92, 1, '#c9d9d0', 0)).join('') +
      [44.5, 75].map((x) => box(x, 46, 1, 94, '#c9d9d0', 0)).join('') +
      [71, 90, 109, 128].map((y, i) => rows(20, y, [16 - i], leaf) + rows(51, y, [12 + i * 2], leaf) + rows(81, y, [17 - i * 2], leaf)).join(''),
  },
}

export const SHEET_W = 120
export const SHEET_H = 160
const outline = 'M7 0H88L120 32V153a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7Z'

/** The whole sheet as an SVG string. `font` is an attribute, so page CSS can still replace it. */
export function sheetSvg(slug: string, attrs = '') {
  const { bg, fold, art } = sheets[slug] ?? sheets['file-info']
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" font-family="Arial, Helvetica, sans-serif" ${attrs}><path d="${outline}" fill="${bg}"/>${art}<path d="M88 0c0 22 10 32 32 32Z" fill="${fold}"/><path d="M7 .6H87.8L119.4 32.2V153a6.4 6.4 0 0 1-6.4 6.4H7A6.4 6.4 0 0 1 .6 153V7A6.4 6.4 0 0 1 7 .6Z" fill="none" stroke="${pine}" stroke-opacity=".14" stroke-width="1.2"/></svg>`
}

/** The mark, on a 64 grid: a solid page with a mint leaf cut out of it. One colour, the ground shows through. */
export const markPage = 'M15 4h20l19 19v31a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z'
export const markLeaf = 'M19 50c0-17 9-25 26-25 0 17-9 25-26 25Z'
export const markVein = 'm16 53 17-17'
export const mark = (fill = 'currentColor') =>
  `<path d="${markPage}${markLeaf}" fill="${fill}" fill-rule="evenodd"/><path d="${markVein}" stroke="${fill}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`
