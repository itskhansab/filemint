import { photos } from './photos.ts'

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

/** Printed lines. Each one is set as words of uneven length, with a second, finer line under it when there is room. */
const rows = (x: number, y: number, widths: number[], fill: string, gap = 11, h = 4) =>
  widths
    .map((w, i) => {
      const line = (top: number, width: number, height: number, seed: number) => {
        let art = ''
        for (let at = 0, n = seed; at < width - 1; n += 1) {
          const size = Math.min(width - at, 3.5 + ((n * 37) % 8))
          art += box(x + at, top, Math.round(size * 10) / 10, height, fill, height / 2.4)
          at += size + 1.5
        }
        return art
      }
      const fine = gap >= 10 && h <= 4
      return line(y + i * gap, w, fine ? 2.6 : h * 0.8, i * 5 + x) + (fine && w > 14 ? `<g opacity=".62">${line(y + i * gap + 4.6, w * (0.72 + ((i * 29) % 25) / 100), 1.7, i * 3 + y)}</g>` : '')
    })
    .join('')

const word = (x: number, y: number, text: string, size: number, fill: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="${anchor}" letter-spacing="${-size * 0.04}">${text}</text>`

/** A small page with a folded corner, a letterhead and a page number. */
const page = (x: number, y: number, w: number, h: number, fill: string, fold: string, more = '') => {
  const c = w * 0.28
  const m = w * 0.13
  return (
    `<path d="M${x + 2} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - 2}a2 2 0 0 1-2 2H${x + 2}a2 2 0 0 1-2-2V${y + 2}a2 2 0 0 1 2-2Z" fill="${fill}" stroke="${pine}" stroke-opacity=".2" stroke-width=".6" ${more}/>` +
    `<path d="M${x + w - c} ${y}c0 ${c * 0.7} ${c * 0.3} ${c} ${c} ${c}Z" fill="${fold}"/>` +
    `<g fill="${fold}"><circle cx="${x + m + 1.6}" cy="${y + 8}" r="2.3"/>${box(x + m + 6, y + 6, w * 0.26, 1.7, fold, 0.8)}${box(x + m + 6, y + 9, w * 0.17, 1.2, fold, 0.6)}${box(x + m, y + 14.5, w - c - m, 0.7, fold, 0)}` +
    `${box(x + m, y + h - 8, w - m * 2, 0.6, fold, 0)}${box(x + w - m - 4, y + h - 5.4, 4, 1.4, fold, 0.6)}${box(x + m, y + h - 5.4, w * 0.2, 1.4, fold, 0.6)}</g>`
  )
}

/** A real photograph, printed with a thin edge. The colour asked for picks the picture. */
const photo = (x: number, y: number, w: number, h: number, sky: string = blueWash) => {
  const picture = sky === amberWash ? photos.flowers : sky === redWash ? photos.road : photos.fjord
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${picture}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/><rect x=".3" y=".3" width="${w - 0.6}" height="${h - 0.6}" fill="none" stroke="${pine}" stroke-opacity=".28" stroke-width=".6"/></svg>`
}

/** Words, each in its own counted box. */
const tally = (x: number, y: number, words: [string, number][]) =>
  words.reduce<[string, number]>(([art, at], [text, w]) => [art + box(at, y, w, 13, leaf, 2.4) + word(at + w / 2, y + 9.3, text, 8, paper, 'middle'), at + w + 3], ['', x])[0]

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
    `<path d="M${x - 11} ${y + 2}V${y - 9}a11 11 0 0 1 22 0${open ? 'v3' : `V${y + 2}`}" fill="none" stroke="${body}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x - 12.4} ${y}V${y - 9}a12.4 12.4 0 0 1 9-11.9" fill="none" stroke="${key}" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"/>`,
  ) +
  box(x - 19, y, 38, 31, body, 4) +
  `<g fill="none" stroke="${key}" stroke-opacity=".5" stroke-width=".7"><rect x="${x - 16.5}" y="${y + 2.5}" width="33" height="26" rx="2.4"/><path d="M${x - 13} ${y + 24.5}h9M${x + 4} ${y + 24.5}h9"/></g>` +
  [-13.6, 13.6].map((d) => `<circle cx="${x + d}" cy="${y + 5.6}" r="1" fill="${key}" fill-opacity=".7"/>`).join('') +
  `<circle cx="${x}" cy="${y + 12}" r="6.2" fill="none" stroke="${key}" stroke-width=".9"/><circle cx="${x}" cy="${y + 11}" r="2.7" fill="${key}"/>` +
  box(x - 1.2, y + 12, 2.4, 5, key, 1)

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
  'sign-pdf': {
    bg: blueWash,
    fold: blue,
    art:
      page(20, 34, 80, 108, paper, blueWash) +
      rows(31, 62, [58, 58, 40], pine, 11) +
      box(31, 122, 58, 1, pine, 0) +
      `<path d="M35 117c6-19 13-21 12-10s-7 11-2 2 9-9 8-2 4 4 7-3 5 7 10 1 6-2 14-5" fill="none" stroke="${blue}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      mv({ x: -44, y: 6 }, `<path d="m84 111 17-29 8 5-17 29-9 5Z" fill="${amber}"/><path d="m84 111 8 5-9 5Z" fill="${pine}"/>`),
  },
  'add-page-numbers': {
    bg: leaf,
    fold: mint,
    art: [0, 1, 2]
      .map((n) => mv({ x: (1 - n) * 16, y: (1 - n) * 12 }, page(14 + n * 16, 34 + n * 13, 58, 78, paper, mint) + rows(22 + n * 16, 58 + n * 13, [42, 42, 28], mint) + `<circle cx="${43 + n * 16}" cy="${98 + n * 13}" r="8.5" fill="${amber}"/>` + word(43 + n * 16, 101.6 + n * 13, String(n + 1), 10, pine, 'middle')))
      .join(''),
  },
  'watermark-pdf': {
    bg: redWash,
    fold: red,
    art:
      page(20, 34, 80, 108, paper, redWash) +
      rows(31, 62, [58, 58, 46, 58, 58, 34], pine, 12) +
      mv({ s: 1.5, r: 14 }, `<g transform="rotate(-34 60 92)">${box(17, 80, 86, 24, 'none', 3, `stroke="${red}" stroke-width="2.6"`)}${word(60, 98, 'DRAFT', 18, red, 'middle')}</g>`),
  },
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
      mv({ x: 20 }, photo(12, 44, 30, 96, redWash) + box(12, 44, 30, 15, paper, 0) + word(27, 55, 'JPG', 10, pine, 'middle')) +
      photo(45, 44, 30, 96, blueWash) +
      box(45, 44, 30, 15, paper, 0) +
      word(60, 55, 'PNG', 10, pine, 'middle') +
      mv({ x: -20 }, photo(78, 44, 30, 96, amberWash) + box(78, 44, 30, 15, paper, 0) + word(93, 55, 'WebP', 10, pine, 'middle')),
  },
  'jpg-to-png': {
    bg: blueWash,
    fold: blue,
    art:
      box(16, 44, 88, 88, paper) +
      checker(16, 44, 8, 8, 11) +
      mv({ x: 40, sx: 0.1 }, `<svg x="16" y="44" width="88" height="88" viewBox="0 0 88 88"><path d="M88 0V88H0Z" fill="none"/><clipPath id="cut"><path d="M88 8V88H8C22 74 30 66 44 58 60 48 74 34 88 8Z"/></clipPath><g clip-path="url(#cut)">${photo(0, 0, 88, 88)}</g></svg>`) +
      word(16, 145, 'PNG', 12, blue),
  },
  'heic-to-jpg': {
    bg: mint,
    fold: leaf,
    art:
      box(30, 30, 60, 102, pine, 9) +
      mv({ y: 10 }, photo(34, 40, 52, 78, amberWash)) +
      box(52, 34, 16, 2.4, mint, 1.2) +
      box(50, 124, 20, 1.8, mint, 0.9) +
      mv({ x: -18 }, box(62, 98, 46, 22, amber, 3) + word(85, 114, 'JPG', 15, pine, 'middle')),
  },
  'png-to-jpg': { bg: amberWash, fold: blue, art: checker(16, 44, 8, 8, 11) + mv({ x: -40, sx: 0.1 }, photo(16, 44, 88, 88)) + word(16, 145, 'JPG', 12, blue) },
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
    art: mv({ x: -10, y: -8 }, box(36, 40, 66, 84, amber)) + mv({ x: -5, y: -4 }, box(27, 49, 66, 84, '#edc57c')) + box(18, 58, 66, 84, paper) + rows(25, 68, [50, 34], '#e6cf9d', 10) + word(51, 120, '12', 36, pine, 'middle') + box(25, 129, 52, 0.8, '#e6cf9d', 0) + rows(25, 133, [22], '#e6cf9d', 8, 3),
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
      mv({ x: -14 }, tally(16, 93, [['Every', 31], ['word', 27], ['here', 25]])) +
      mv({ x: 14 }, tally(16, 109, [['is', 14], ['counted', 41], ['once', 27]])) +
      tally(16, 125, [['as', 15], ['you', 23], ['type', 25]]),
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
    art: word(14, 64, '{', 28, mint) + mv({ x: -10 }, [['"name"', '"mint"'], ['"pages"', '24'], ['"size"', '8.4'], ['"tags"', '[ "a" ]'], ['"local"', 'true']].map(([k, v], i) => word(24, 77 + i * 11.5, k, 8.4, mint) + word(62, 77 + i * 11.5, v, 8.4, amber) + word(8, 77 + i * 11.5, String(i + 2), 5.4, '#6f9484')).join('')) + word(14, 140, '}', 28, mint),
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
  const number = String(Object.keys(sheets).indexOf(slug) + 1).padStart(2, '0')
  // Printer's details: a margin, a sheet number and a crease. They read as texture when small and as print when large.
  const print = `<g fill="${fold}" font-size="4.6" font-weight="600" letter-spacing=".25"><path d="M9 11.5V9H11.5M9 148.5V151H11.5M111 148.5V151H108.5" fill="none" stroke="${fold}" stroke-width=".7"/><text x="14" y="12.6">FILEMINT</text><text x="14" y="151.4">NO. ${number}</text><text x="106" y="151.4" text-anchor="end">ON DEVICE</text></g>`
  const crease = `<path d="M91.5 7c1.4 14.5 8 20.6 21.5 21.6" fill="none" stroke="${pine}" stroke-opacity=".22" stroke-width=".7"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" font-family="Arial, Helvetica, sans-serif" ${attrs}><path d="${outline}" fill="${bg}"/>${print}${art}<g class="peel"><path d="M88 0c0 22 10 32 32 32Z" fill="${fold}"/>${crease}</g><path d="M7 .6H87.8L119.4 32.2V153a6.4 6.4 0 0 1-6.4 6.4H7A6.4 6.4 0 0 1 .6 153V7A6.4 6.4 0 0 1 7 .6Z" fill="none" stroke="${pine}" stroke-opacity=".14" stroke-width="1.2"/></svg>`
}

/** The mark, on a 64 grid: a solid page with a mint leaf cut out of it. One colour, the ground shows through. */
export const markPage = 'M15 4h20l19 19v31a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z'
export const markLeaf = 'M19 50c0-17 9-25 26-25 0 17-9 25-26 25Z'
export const markVein = 'm16 53 17-17'
export const mark = (fill = 'currentColor') =>
  `<path d="${markPage}${markLeaf}" fill="${fill}" fill-rule="evenodd"/><path d="${markVein}" stroke="${fill}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`
