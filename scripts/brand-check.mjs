// Fails when code drifts from the brand. Runs before every build: npm run check:brand
// Rule codes such as C1 are explained in brand/rules.md. Fix the code, never this file or brand/tokens.json.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.argv[2] ?? '.')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n')
const list = (folder) =>
  fs
    .readdirSync(path.join(root, folder), { withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? list(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`]))
    .sort()

const tokens = JSON.parse(read('brand/tokens.json'))
const problems = []
const fail = (rule, where, message) => problems.push(`${rule}  ${where}\n      ${message}`)

const library = (file) => file.startsWith('src/components/glass/') || file === 'src/styles/glass.css' || file.startsWith('src/lib/glass')
const files = list('src')
const code = files.filter((file) => /\.(tsx?|css)$/.test(file) && !library(file))

/** Reports every match of a pattern, with its line. */
function forbid(rule, pattern, message, { only = () => true, except = [] } = {}) {
  for (const file of code) {
    if (!only(file) || except.includes(file)) continue
    read(file)
      .split('\n')
      .forEach((line, index) => {
        for (const [found] of line.matchAll(pattern)) fail(rule, `${file}:${index + 1}`, `"${found.trim()}" ${message}`)
      })
  }
}
const tsx = (file) => /\.tsx?$/.test(file)
// A class name starts after a space, a quote or a variant such as dark: or sm:
const cls = (body) => new RegExp(`(?<=[\\s"'\`:!])(?:${body})(?=[\\s"'\`!/]|$)`, 'g')

// --- Colour -----------------------------------------------------------------
const allowed = new Set([...tokens.colors, ...tokens.drawing].map((color) => color.toLowerCase()))
for (const file of code) {
  read(file)
    .split('\n')
    .forEach((line, index) => {
      for (const [hex] of line.matchAll(/(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi)) {
        if (allowed.has(hex.toLowerCase()) || (line.includes('.hue-track') || /linear-gradient\(to (right|top), #/.test(line))) continue
        fail('C1', `${file}:${index + 1}`, `${hex} is not a FileMint colour. Use a token from brand/tokens.md.`)
      }
    })
}
const families = 'slate|gray|zinc|neutral|stone|orange|yellow|lime|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|green'
const uses = 'bg|text|border|ring|fill|stroke|outline|decoration|from|via|to|divide|accent|caret|placeholder|shadow'
forbid('C1', cls(`(?:${uses})-(?:${families})-\\d+(?:/[\\w.\\[\\]]+)?`), 'is a default Tailwind colour. Use a token from brand/tokens.md.')
forbid('C3', cls('(?:bg|text|border|fill|stroke)-(?:red|amber)-\\d+(?:/[\\w.\\[\\]]+)?'), 'is only for errors and warnings. Use <Alert variant="error"> or <Alert variant="warning">.', { except: tokens.statusColorFiles })
forbid('C4', cls('bg-(?:gradient|linear|radial|conic)-[\\w\\[\\]().,#%-]+|(?:backdrop-)?blur(?:-[\\w\\[\\]]+)?|mix-blend-[\\w-]+'), 'makes a gradient, glow or blur. FileMint is flat print on paper.')
forbid('C4', /(?:linear|radial|conic)-gradient\(/g, 'is a gradient. FileMint is flat print on paper.', { only: tsx, except: ['src/components/home/RingHero.tsx'] })
forbid('C5', cls('(?:drop-|inset-|text-)?shadow(?:-(?!none|glass-accent)[\\w\\[\\]().,/%#-]+)?'), 'is a shadow. Separate things with space and hairlines.', { only: (file) => file.endsWith('.tsx') })
forbid('C5', /boxShadow|textShadow|drop-shadow\(/g, 'is a shadow. Separate things with space and hairlines.', { only: tsx })
const css = read('src/styles/index.css')
for (const line of tokens.css) if (!css.includes(`${line};`)) fail('C1', 'src/styles/index.css', `The locked token "${line}" was changed or removed. Put it back.`)
if ((css.match(/gradient\(/g) ?? []).length > 4) fail('C4', 'src/styles/index.css', 'A new gradient was added. The only ones allowed are the colour picker and the link underline.')

// --- Type, shape, layout ----------------------------------------------------
forbid('T2', cls('font-(?:bold|extrabold|black)'), 'is too heavy. Headings use font-medium, labels use font-semibold.')
forbid('T3', cls('uppercase|tracking-(?:wide|wider|widest)'), 'makes shouting labels. Use sentence case.', { only: (file) => file.endsWith('.tsx') })
forbid('T1', /fonts\.googleapis|@import url|@font-face|from ['"]@fontsource[^'"]*(?<!funnel-display|funnel-sans|noto-sans-arabic)['"]/g, 'loads another font. Only Funnel Display, Funnel Sans and Noto Sans Arabic.')
forbid('L2', cls('rounded-(?:2xl|3xl|4xl)'), 'is not a FileMint shape. Use rounded-leaf, rounded-leaf-lg or rounded-control.')
forbid('L4', cls('-?(?:ml|mr|pl|pr|(?:left|right)(?=-(?:\\d|\\[|full|px|auto|1\\/))|border-l|border-r|rounded-l|rounded-r|scroll-ml|scroll-mr)-[\\w\\[\\].%/-]+|(?<!rtl:)text-left|(?<!rtl:)text-right|float-left|float-right'), 'breaks Arabic and Urdu. Use ms, me, ps, pe, start, end, text-start, text-end.', { only: (file) => file.endsWith('.tsx') })

// --- Controls and library ---------------------------------------------------
forbid('K1', /<select\b|<dialog\b|<marquee\b|type=["'](?:range|color|checkbox|radio|date|time|month|week|datetime-local)["']/g, 'is a browser control. Use the FileMint control listed in brand/components.md.')
forbid('K1', /(?:\bwindow\.|(?<![.\w]))(?:alert|confirm|prompt)\(/g, 'is a browser popup. Use <Alert> or the glass dialog.', { only: tsx })
forbid('K1', /<(?:a|button|span|div|p|li|img|input|label|svg)\b[^>]*\stitle=/g, 'is a browser tooltip. Use data-tip.')
forbid('K5', cls('animate-(?:bounce|ping)'), 'is a stock animation. See brand/motion.md.')
const digest = createHash('sha256')
for (const file of files.filter(library)) digest.update(file).update(read(file))
if (digest.digest('hex') !== tokens.libraryLock) fail('K6', 'src/components/glass, src/styles/glass.css, src/lib/glass*', 'A locked library file changed. Undo it: git checkout origin/main -- src/components/glass src/styles/glass.css "src/lib/glass*"')
const manifest = JSON.parse(read('package.json'))
for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }))
  if (!tokens.packages.includes(name)) fail('K7', 'package.json', `"${name}" is not an approved package. Remove it, or ask the owner first.`)
const icons = /from ['"](?:react-icons|@heroicons|@tabler|@phosphor|phosphor|@fortawesome|@mui|antd|@chakra|framer-motion|motion|gsap|animejs)/g
forbid('K7', icons, 'is not an approved package. Icons come from lucide-react, motion from CSS and src/lib/scroll.ts.')

// --- Mark -------------------------------------------------------------------
const sheets = read('src/brand/sheets.ts')
for (const shape of tokens.mark) if (!sheets.includes(shape)) fail('I3', 'src/brand/sheets.ts', 'The mark was redrawn. Put the original path back.')

// --- Words ------------------------------------------------------------------
const walk = (value, key = '') => (typeof value === 'object' && value ? Object.entries(value).flatMap(([name, item]) => walk(item, key ? `${key}.${name}` : name)) : [[key, String(value)]])
const languages = ['en', 'ur', 'ar', 'es', 'fr']
const text = Object.fromEntries(languages.map((code) => [code, new Map(walk(JSON.parse(read(`src/i18n/locales/${code}.json`))))]))
const hype = new RegExp(`\\b(?:${tokens.bannedWords.join('|')})\\b`, 'i')
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u
function words(where, value) {
  if (/[\u2013\u2014]/.test(value)) fail('W1', where, `Long dash in "${value.slice(0, 60)}". Use a comma, a full stop or "to".`)
  if (/[!\u00a1]/.test(value)) fail('W1', where, `Exclamation mark in "${value.slice(0, 60)}".`)
  if (emoji.test(value)) fail('W1', where, `Emoji in "${value.slice(0, 60)}".`)
  const found = value.match(hype)
  if (found) fail('W2', where, `"${found[0]}" is a hype word. Say what the tool really does.`)
}
for (const code of languages) for (const [key, value] of text[code]) words(`src/i18n/locales/${code}.json ${key}`, value)
for (const file of ['src/data/guides.ts', 'src/data/specs.ts', 'src/data/seo.ts']) read(file).split('\n').forEach((line, index) => /^\s*(\/\/|\/?\*)/.test(line) || words(`${file}:${index + 1}`, line.replace(/!==|!\w|\w!/g, '')))
for (const code of languages.slice(1)) {
  for (const key of text.en.keys()) if (!text[code].has(key)) fail('W4', `src/i18n/locales/${code}.json`, `"${key}" is missing. Every text needs all five languages.`)
  for (const key of text[code].keys()) if (!text.en.has(key)) fail('W4', `src/i18n/locales/${code}.json`, `"${key}" is not in en.json.`)
}

// --- Every tool is complete -------------------------------------------------
const slugs = [...read('src/data/tools.ts').matchAll(/^\s+slug: '([a-z0-9-]+)'/gm)].map((match) => match[1])
const keysOf = (file) => new Set([...read(file).matchAll(/^ {2}'?([a-z0-9-]+)'?: /gm)].map((match) => match[1]))
for (const [file, what] of [['src/tools/registry.ts', 'component'], ['src/brand/sheets.ts', 'sheet drawing'], ['src/data/guides.ts', 'guide'], ['src/data/specs.ts', 'data sheet']]) {
  const keys = keysOf(file)
  for (const slug of slugs) if (!keys.has(slug)) fail('P1', file, `The tool "${slug}" has no ${what}. See "Add a tool" in brand/pages.md.`)
}
for (const slug of slugs) for (const part of ['name', 'desc']) if (!text.en.has(`tools.${slug}.${part}`)) fail('P1', 'src/i18n/locales/en.json', `"tools.${slug}.${part}" is missing.`)
const guides = read('src/data/guides.ts')
for (const [, name, quote, value] of guides.matchAll(/^ {4}(title|description): (['"])(.*)\2,$/gm)) {
  const limit = name === 'title' ? 62 : 162
  if (value.length > limit) fail('W5', 'src/data/guides.ts', `This ${name} has ${value.length} characters, the limit is ${limit}: "${value.slice(0, 50)}"`)
}
for (const [file, pattern] of [['index.html', /(\d+) free tools/g], ['vite.config.ts', /(\d+) free tools/g], ['src/data/seo.ts', /(\d+) free tools/g], ['src/i18n/locales/en.json', /(\d+) free tools/g], ['scripts/share-image.mjs', /(\d+) free tools/g]])
  for (const [found, count] of read(file).matchAll(pattern)) if (Number(count) !== slugs.length) fail('P2', file, `"${found}" is wrong. There are ${slugs.length} tools.`)
const step = Number(read('src/components/home/RingHero.tsx').match(/\+ COUNT\) \* (\d+)\) % tools/)?.[1])
const divisor = (a, b) => (b ? divisor(b, a % b) : a)
if (!step || divisor(step, slugs.length) !== 1) fail('P2', 'src/components/home/RingHero.tsx', `The step in toolAt must share no factor with ${slugs.length} tools, or the ring repeats itself.`)

// --- Old habits may shrink, never grow --------------------------------------
const count = (pattern) => code.filter((file) => file.endsWith('.tsx')).reduce((sum, file) => sum + (read(file).match(pattern) ?? []).length, 0)
const habits = {
  hardCodedText: [count(/>\s*[A-Z][a-z]+(?: [a-z]+)+[^<>{}=]*</g), 'W4', 'Text was written straight into a component. Put it in all five files in src/i18n/locales.'],
  oldRadius: [count(cls('rounded-(?:md|lg|xl)')), 'L2', 'rounded-md, rounded-lg and rounded-xl are old. Use rounded-leaf, rounded-leaf-lg or rounded-control.'],
}
for (const [name, [now, rule, message]] of Object.entries(habits)) if (now > tokens.oldHabits[name]) fail(rule, 'src', `${message} (${now} found, ${tokens.oldHabits[name]} allowed)`)
if (process.argv.includes('--counts')) console.log(Object.fromEntries(Object.entries(habits).map(([name, [now]]) => [name, now])))

if (problems.length) {
  console.error(`Brand check failed: ${problems.length} problem${problems.length > 1 ? 's' : ''}\n\n${problems.join('\n')}\n\nRules: brand/rules.md. Fix the code. Do not edit brand/ or this check to make it pass.`)
  process.exit(1)
}
console.log(`Brand check passed: ${code.length} files, ${slugs.length} tools, ${languages.length} languages`)
