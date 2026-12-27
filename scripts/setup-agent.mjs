// Installs agents/universal.md into the personal rules file of each coding agent on this computer: npm run setup:agent
// Only the part between the two markers is ever written. Everything else in those files stays as it is.
// npm run setup:agent -- --preview shows the plan, -- --remove takes the rules out again.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const START = '<!-- universal-rules:start (managed by setup-agent, edit agents/universal.md instead) -->'
const END = '<!-- universal-rules:end -->'
const preview = process.argv.includes('--preview')
const remove = process.argv.includes('--remove')
const home = os.homedir()
const project = path.resolve(import.meta.dirname, '..')

// An agent counts as installed when its settings folder exists.
const agents = [
  ['Claude Code', process.env.CLAUDE_CONFIG_DIR ?? path.join(home, '.claude'), 'CLAUDE.md'],
  ['Codex', process.env.CODEX_HOME ?? path.join(home, '.codex'), 'AGENTS.md'],
  ['OpenCode', path.join(home, '.config', 'opencode'), 'AGENTS.md'],
  ['Gemini CLI and Antigravity', path.join(home, '.gemini'), 'GEMINI.md'],
].filter(([, folder]) => fs.existsSync(folder))

const rules = `${START}\n${fs.readFileSync(path.join(project, 'agents/universal.md'), 'utf8').trim()}\n${END}`
const say = (name, message) => console.log(`${name}: ${message}`)

for (const [name, folder, file] of agents) {
  const target = path.join(folder, file)
  const found = fs.lstatSync(target, { throwIfNoEntry: false })
  if (found?.isSymbolicLink()) {
    say(name, `skipped, ${target} is a link to another file. Add agents/universal.md there by hand.`)
    continue
  }
  const before = found ? fs.readFileSync(target, 'utf8') : ''
  const from = before.indexOf(START)
  const to = before.indexOf(END)
  if ((from === -1) !== (to === -1) || to < from) {
    say(name, `skipped, one of the two markers in ${target} is missing. Repair it by hand.`)
    continue
  }
  const own = from === -1 ? before : before.slice(0, from) + before.slice(to + END.length)
  const after = remove ? `${own.trim()}\n` : from === -1 ? `${before.trim()}\n\n${rules}\n`.trimStart() : before.slice(0, from) + rules + before.slice(to + END.length)
  if (after === before || (remove && from === -1)) {
    say(name, 'already up to date')
    continue
  }
  if (preview) {
    say(name, `would change ${target}`)
    continue
  }
  if (found) fs.copyFileSync(target, `${target}.before-setup-${new Date().toISOString().replace(/[:.]/g, '-')}`)
  fs.writeFileSync(target, after)
  say(name, `${remove ? 'removed from' : 'installed in'} ${target}${found ? ', with a backup next to it' : ''}`)
}
if (!agents.length) console.log('No known agent found. Copy the text of agents/universal.md into the personal rules of your agent.')
console.log('Cursor and other apps keep personal rules in their settings: paste the text of agents/universal.md there.')

// Some agents look only for their own file name, so a small local pointer leads them to AGENTS.md. It is never committed.
if (!remove && !preview) {
  const exclude = path.resolve(project, execFileSync('git', ['rev-parse', '--git-path', 'info/exclude'], { cwd: project, encoding: 'utf8' }).trim())
  for (const file of ['CLAUDE.md', 'GEMINI.md']) {
    const target = path.join(project, file)
    if (!fs.existsSync(target)) fs.writeFileSync(target, '@AGENTS.md\n')
    const ignored = fs.existsSync(exclude) ? fs.readFileSync(exclude, 'utf8') : ''
    if (!ignored.split('\n').includes(file)) {
      fs.mkdirSync(path.dirname(exclude), { recursive: true })
      fs.writeFileSync(exclude, `${ignored.replace(/\n?$/, '\n')}${file}\n`.trimStart())
    }
  }
}
