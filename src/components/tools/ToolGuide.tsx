import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, ChevronRight, File, Lock } from 'lucide-react'
import { guides } from '../../data/guides'
import { specs } from '../../data/specs'
import { tools, type Tool } from '../../data/tools'
import { mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { cn } from '../../lib/utils'
import { Sheet } from '../brand/Sheet'

/** The readable half of a tool page. English only until the guides are translated. */
export function ToolGuide({ tool, name }: { tool: Tool; name: string }) {
  const { i18n } = useTranslation()
  const guide = guides[tool.slug]
  const spec = specs[tool.slug]
  if (!guide || !spec || !i18n.language.startsWith('en')) return null
  const typed = tool.maxSize === 'No limit' || tool.formats === 'JSON'

  return (
    <>
      <Answer tool={tool} name={name} />
      <Steps tool={tool} typed={typed} />
      <Questions tool={tool} />
    </>
  )
}

/** The tool's data sheet, printed on paper, beside the plain answer. The page corner unfolds as it arrives. */
function Answer({ tool, name }: { tool: Tool; name: string }) {
  const section = useRef<HTMLElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const { answer, note } = guides[tool.slug]
  const spec = specs[tool.slug]
  const rows = [
    ['Accepts', tool.formats],
    ['Largest input', tool.maxSize],
    ['You get', spec.gives],
    ['Kept', spec.keeps],
    ['Changed', spec.changes],
    ['Runs on', 'Your device, in this tab'],
    ['Uploaded', '0 bytes'],
    ['Watermark', 'None'],
    ['Account', 'Not needed'],
    ['Price', 'Free'],
  ]

  useScrub(section, ({ enter }) => {
    if (!section.current || !sheet.current || reducedMotion()) return
    const cut = `${mix(26, 0, span(enter, 0.1, 0.75))}vw`
    section.current.style.clipPath = enter < 0.75 ? `polygon(0 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%)` : ''
    // The rows are printed one after another.
    sheet.current.querySelectorAll<HTMLElement>('[data-row]').forEach((row, index) => {
      const at = 0.3 + index * 0.035
      row.style.clipPath = `inset(0 ${mix(100, 0, span(enter, at, at + 0.16))}% 0 0)`
    })
  })

  return (
    <section ref={section} className="mt-24 bg-brand-300 text-pine sm:mt-32">
      <div className="container-page grid items-start gap-x-[7%] gap-y-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
        <div>
          <h2 className="section-title">What {name} does</h2>
          <p className="mt-6 text-xl leading-8 sm:text-[1.4rem] sm:leading-9">{answer}</p>
          <h3 className="mt-10 font-display text-xl font-medium tracking-[-0.03em]">Reach for it to</h3>
          <ul className="mt-3">
            {spec.uses.map((use) => (
              <li key={use} className="flex items-center gap-3.5 border-t border-pine/20 py-3 text-[17px] leading-7">
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                {use}
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-display text-xl font-medium tracking-[-0.03em]">Good to know</h3>
          <p className="mt-2 max-w-[38em] text-[17px] leading-7">{note}</p>
        </div>
        <div>
          <div ref={sheet} className="folded bg-white p-6 sm:p-8" style={{ '--fold': '3.5rem', '--fold-color': '#8ccfad' } as CSSProperties}>
            <div className="flex items-center gap-4 pe-12">
              <Sheet slug={tool.slug} className="w-12 shrink-0" />
              <div>
                <p className="font-display text-xl leading-tight font-medium tracking-[-0.03em]">{name}</p>
                <p className="mt-0.5 text-sm text-[#50675d]">
                  Data sheet {tools.indexOf(tool) + 1} of {tools.length}
                </p>
              </div>
            </div>
            <dl className="mt-6">
              {rows.map(([label, value]) => (
                <div key={label} data-row className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 border-t border-pine/14 py-2.5 text-[15px] leading-6">
                  <dt className="text-[#50675d]">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

/** One run through the tool, shown with the same parts the tool uses. A line draws from step to step. */
function Steps({ tool, typed }: { tool: Tool; typed: boolean }) {
  const list = useRef<HTMLOListElement>(null)
  const { steps } = guides[tool.slug]
  const spec = specs[tool.slug]
  const extension = tool.formats.split(/[ ,]+/)[0].toLowerCase()

  useScrub(list, ({ enter }) => {
    if (!list.current || reducedMotion()) return
    list.current.style.setProperty('--drawn', String(span(enter, 0.2, 0.75)))
    Array.from(list.current.children).forEach((item, index) => {
      const at = 0.12 + index * 0.13
      const seen = span(enter, at, at + 0.28)
      ;(item as HTMLElement).style.opacity = String(mix(0.15, 1, seen))
      ;(item as HTMLElement).style.translate = `0 ${mix(48, 0, seen)}px`
    })
  })

  const parts: { title: string; show: ReactNode; facts: string[] }[] = [
    {
      title: typed ? 'Put it in' : 'Add it',
      show: typed ? (
        <div className="rounded-control border border-brand-600 bg-canvas p-3.5 font-mono text-[13px] leading-6 dark:border-brand-400">
          {tool.formats === 'JSON' ? '{ "status": "ready" }' : tool.slug === 'qr-code-generator' ? 'https://example.com' : tool.slug === 'barcode-generator' ? 'FILEMINT-2026' : 'Paste or type here'}
          <span className="ms-0.5 inline-block h-4 w-px translate-y-0.5 bg-current" />
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-control border border-dashed border-brand-600/70 bg-canvas p-3.5 dark:border-brand-400/70">
          <File className="size-5 shrink-0" />
          <span className="min-w-0 flex-1 truncate font-medium">{extension === 'any' ? 'download.zip' : `${tool.categories[0] === 'image' || tool.slug === 'images-to-pdf' ? 'photo' : 'document'}.${extension}`}</span>
          <Check className="size-4 shrink-0 text-brand-600 dark:text-brand-300" strokeWidth={3} />
        </div>
      ),
      facts: typed ? ['Type, paste or clear', 'Nothing is saved', 'Works in right-to-left text'] : [`Accepts ${tool.formats}`, `Up to ${tool.maxSize}`, 'Drag it in or browse'],
    },
    {
      title: 'Set it',
      show: (
        <div className="flex flex-wrap gap-2">
          {spec.settings.map((setting, index) => (
            <span key={setting} className={cn('rounded-badge border px-3 py-1.5 text-sm font-medium', index === 0 ? 'border-pine bg-pine text-white dark:border-brand-300 dark:bg-brand-300 dark:text-pine' : 'border-pine/25 bg-canvas dark:border-white/25')}>
              {setting}
            </span>
          ))}
        </div>
      ),
      facts: ['Only settings that matter', 'Change them as often as you like', 'The original stays as it was'],
    },
    {
      title: 'Take it',
      show: (
        <div className="flex items-center gap-3 rounded-control bg-brand-300 p-3.5 text-pine">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pine text-white">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          <span className="min-w-0 flex-1 font-semibold">{spec.gives}</span>
        </div>
      ),
      facts: ['Ready in the same tab', 'No email, no waiting list', 'Closing the tab clears it'],
    },
  ]

  return (
    <section className="container-page py-20 sm:py-28">
      <h2 className="section-title">Three steps, start to finish</h2>
      <ol ref={list} className="step-line relative mt-10 grid gap-x-8 gap-y-12 sm:mt-14 md:grid-cols-3 md:gap-y-0 lg:gap-x-12">
        {steps.map((step, index) => (
          <li key={step} className="relative grid content-start md:grid-rows-subgrid md:row-span-4">
            <span className="grid size-11 place-items-center rounded-leaf bg-pine font-display text-lg font-medium text-white tabular-nums dark:bg-brand-300 dark:text-pine" aria-hidden="true">
              {index + 1}
            </span>
            <div className="mt-5">
              <h3 className="font-display text-3xl font-medium tracking-[-0.04em]">{parts[index].title}</h3>
              <p className="mt-2 text-[17px] leading-7 text-ink-soft">{step}</p>
            </div>
            <div aria-hidden="true" className="mt-5 flex min-h-28 flex-col justify-center rounded-leaf bg-brand-100 p-4 dark:bg-surface">
              {parts[index].show}
            </div>
            <ul className="mt-4 text-[15px] leading-6">
              {parts[index].facts.map((fact) => (
                <li key={fact} className="flex gap-2.5 border-b border-line py-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                  {fact}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Questions on the left, the answer on a sheet beside them. On phones the sheet opens under its question. */
function Questions({ tool }: { tool: Tool }) {
  const { faqs } = guides[tool.slug]
  const [open, setOpen] = useState(0)
  const turn = (by: number) => setOpen((open + by + faqs.length) % faqs.length)
  const facts = [
    ['Accepts', tool.formats],
    ['Largest input', tool.maxSize],
    ['Uploaded', '0 bytes'],
  ]
  return (
    <section className="bg-pine text-white">
      <div className="container-page py-20 sm:py-24">
        <h2 className="section-title">People ask</h2>
        <div className="mt-8 lg:mt-10 lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:gap-x-[5%]">
          {faqs.map(([question, answer], index) => {
            const active = index === open
            return (
              <div key={question} className="lg:contents">
                <h3 className="border-t border-white/20 lg:col-start-1" style={{ gridRow: index + 1 }}>
                  <button
                    type="button"
                    aria-expanded={active}
                    aria-controls={`answer-${index}`}
                    onClick={() => setOpen(index)}
                    className="group flex w-full cursor-pointer items-center gap-4 py-4 text-start font-display text-xl leading-7 font-medium tracking-[-0.03em] outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-300 sm:text-[1.4rem] lg:h-full lg:py-5"
                  >
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-badge text-base tabular-nums transition-colors', active ? 'bg-brand-300 text-pine' : 'bg-white/12 text-white group-hover:bg-white/22')} aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className={cn('flex-1 text-balance', active && 'text-brand-300')}>{question}</span>
                    <ChevronRight className={cn('size-5 shrink-0 transition-transform max-lg:rotate-90', active && 'text-brand-300 max-lg:-rotate-90')} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`answer-${index}`} className={cn('answer lg:col-start-2 lg:row-span-4 lg:row-start-1', active ? 'is-open' : 'max-lg:hidden lg:invisible')}>
                  <div className="folded mt-1 mb-5 flex flex-col bg-white p-6 text-pine lg:my-0 lg:h-full lg:p-8" style={{ '--fold': '3.25rem', '--fold-color': '#8ccfad' } as CSSProperties}>
                    <p className="hidden pe-14 font-display text-[1.75rem] leading-8 font-medium tracking-[-0.04em] text-balance lg:block" aria-hidden="true">
                      {question}
                    </p>
                    <p className="text-[17px] leading-7 max-lg:pe-10 lg:mt-3 lg:mb-7 lg:text-lg lg:leading-8">{answer}</p>
                    <dl className="mt-auto hidden grid-cols-3 gap-4 border-t border-pine/14 pt-4 text-sm leading-5 lg:grid">
                      {facts.map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-[#50675d]">{label}</dt>
                          <dd className="mt-0.5 font-semibold">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 hidden items-center justify-between border-t border-pine/14 pt-4 text-sm font-semibold lg:flex">
                      <Link to="/security" className="inline-flex items-center gap-2 underline decoration-brand-500 underline-offset-4">
                        <Lock className="size-4" aria-hidden="true" />
                        How files stay private
                      </Link>
                      <span className="flex items-center gap-1 tabular-nums">
                        <button type="button" onClick={() => turn(-1)} aria-label="Previous question" className="grid size-9 cursor-pointer place-items-center rounded-control hover:bg-brand-100">
                          <ChevronLeft className="size-5" />
                        </button>
                        {index + 1} of {faqs.length}
                        <button type="button" onClick={() => turn(1)} aria-label="Next question" className="grid size-9 cursor-pointer place-items-center rounded-control hover:bg-brand-100">
                          <ChevronRight className="size-5" />
                        </button>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
