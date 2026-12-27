// Proves the brand check catches drift: each case breaks a copy of the project in one way. Run: npm run test:brand
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'

const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'filemint-brand-'))
const at = (file) => path.join(copy, file)
const check = () => spawnSync('node', ['scripts/brand-check.mjs', copy], { encoding: 'utf8' })

before(() => {
  for (const item of ['src', 'brand/tokens.json', 'package.json', 'index.html', 'vite.config.ts', 'scripts/share-image.mjs']) fs.cpSync(item, at(item), { recursive: true })
})
after(() => fs.rmSync(copy, { recursive: true }))

test('the project itself passes', () => {
  const { status, stderr } = check()
  assert.equal(status, 0, stderr)
})

const page = 'src/pages/Terrible.tsx'
const inPage = (body) => ({ file: page, change: () => body })
const swap = (file, from, to) => ({
  file,
  change: (text) => {
    assert.ok(text.includes(from), `${from} is not in ${file}`)
    return text.replace(from, to)
  },
})
const cases = {
  'C1 foreign colour': inPage('<div style={{ color: "#7c3aed" }} />'),
  'C1 default palette': inPage('<div className="dark:bg-slate-900 p-4" />'),
  'C1 changed token': swap('src/styles/index.css', '--fm-canvas: #ffffff', '--fm-canvas: #fafafa'),
  'C3 red band': inPage('<div className="bg-red-500" />'),
  'C4 gradient': inPage('<div className="bg-gradient-to-r from-brand-300" />'),
  'C4 glass blur': inPage('<div className="backdrop-blur-xl" />'),
  'C5 card shadow': inPage('<div className="rounded-leaf shadow-lg" />'),
  'T2 bold heading': inPage('<h2 className="font-bold" />'),
  'T3 shouting label': inPage('<p className="uppercase tracking-widest" />'),
  'L2 round card': inPage('<div className="rounded-3xl" />'),
  'L2 old radius': inPage('<div className="rounded-xl" />'),
  'L4 left margin': inPage('<div className="sm:ml-4" />'),
  'K1 native select': inPage('<select />'),
  'K1 native checkbox': inPage('<input type="checkbox" />'),
  'K1 browser alert': inPage('alert("Saved")'),
  'K6 edited library': swap('src/components/glass/button.tsx', 'font-medium', 'font-bold'),
  'K7 new package': swap('package.json', '"clsx"', '"framer-motion": "1.0.0", "clsx"'),
  'I3 redrawn mark': swap('src/brand/sheets.ts', 'M19 50c0', 'M20 50c0'),
  'W1 long dash': swap('src/i18n/locales/en.json', 'Drop your images here', 'Drop your images \u2014 here'),
  'W1 exclamation mark': swap('src/i18n/locales/fr.json', 'Votre nom', 'Votre nom !'),
  'W2 hype': swap('src/data/guides.ts', 'Free, no account', 'Seamless, no account'),
  'W4 missing language': swap('src/i18n/locales/ur.json', '"yourName"', '"yourNam"'),
  'W4 text in a component': inPage('<p>Please choose your file</p>'),
  'P1 tool without a guide': swap('src/data/guides.ts', "  'sign-pdf': {", "  'sign-pdfs': {"),
  'P2 wrong count': swap('index.html', '35 free tools', '36 free tools'),
  'W5 long title': swap('src/data/guides.ts', "title: 'Sign a PDF", `title: 'Sign ${'very '.repeat(12)}long PDF`),
}
for (const [name, { file, change }] of Object.entries(cases))
  test(name, () => {
    const original = fs.existsSync(at(file)) ? fs.readFileSync(at(file), 'utf8') : null
    fs.writeFileSync(at(file), change(original ?? ''))
    const { status, stderr } = check()
    if (original === null) fs.rmSync(at(file))
    else fs.writeFileSync(at(file), original)
    assert.equal(status, 1, 'the check did not notice')
    assert.match(stderr, new RegExp(`^${name.split(' ')[0]} `, 'm'))
  })
