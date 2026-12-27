// Runs the setup against a made-up home folder, never the real one. Run: npm run test:brand
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'filemint-setup-'))
const home = path.join(base, 'home')
const project = path.join(base, 'project')
const claude = path.join(home, '.claude/CLAUDE.md')
const codex = path.join(home, '.codex/AGENTS.md')
for (const folder of ['.claude', '.codex']) fs.mkdirSync(path.join(home, folder), { recursive: true })
for (const item of ['agents', 'scripts/setup-agent.mjs', 'AGENTS.md']) fs.cpSync(item, path.join(project, item), { recursive: true })
execFileSync('git', ['init', '-q'], { cwd: project })
fs.writeFileSync(claude, '# Mine\n\nKeep this line.\n')
after(() => fs.rmSync(base, { recursive: true }))

const env = { ...process.env, HOME: home, USERPROFILE: home }
delete env.CLAUDE_CONFIG_DIR
delete env.CODEX_HOME
const setup = (...args) => execFileSync('node', ['scripts/setup-agent.mjs', ...args], { cwd: project, env, encoding: 'utf8' })
const read = (file) => fs.readFileSync(file, 'utf8')
const backups = () => fs.readdirSync(path.join(home, '.claude')).filter((name) => name.includes('before-setup'))

test('preview changes nothing', () => {
  setup('--preview')
  assert.equal(read(claude), '# Mine\n\nKeep this line.\n')
  assert.ok(!fs.existsSync(codex))
})

test('installs beside personal rules, with a backup, only for agents that exist', () => {
  setup()
  assert.match(read(claude), /^# Mine\n\nKeep this line\.\n\n<!-- universal-rules:start/)
  assert.match(read(codex), /# How to work with me/)
  assert.equal(backups().length, 1)
  assert.ok(!fs.existsSync(path.join(home, '.gemini')))
})

test('leaves a local pointer that git does not see', () => {
  assert.equal(read(path.join(project, 'CLAUDE.md')), '@AGENTS.md\n')
  const status = execFileSync('git', ['status', '--short'], { cwd: project, encoding: 'utf8' })
  assert.doesNotMatch(status, /CLAUDE|GEMINI/)
})

test('a second run changes nothing, and a new version replaces the old one once', () => {
  const first = read(claude)
  assert.match(setup(), /already up to date/)
  assert.equal(read(claude), first)
  fs.appendFileSync(claude, '\nAdded later.\n')
  fs.writeFileSync(path.join(project, 'agents/universal.md'), '# New version\n')
  setup()
  assert.match(read(claude), /Keep this line[\s\S]*# New version[\s\S]*Added later/)
  assert.equal(read(claude).match(/universal-rules:start/g).length, 1)
  assert.doesNotMatch(read(claude), /How to work with me/)
})

test('remove gives the personal rules back', () => {
  setup('--remove')
  assert.match(read(claude), /^# Mine\n\nKeep this line\./)
  assert.match(read(claude), /Added later/)
  assert.doesNotMatch(read(claude), /universal-rules|New version/)
})

test('a file with a broken marker is left alone', () => {
  fs.writeFileSync(claude, 'Mine\n<!-- universal-rules:end -->\n')
  assert.match(setup(), /Claude Code: skipped/)
  assert.equal(read(claude), 'Mine\n<!-- universal-rules:end -->\n')
})
