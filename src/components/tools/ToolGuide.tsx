import { useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { ink, sheets } from '../../brand/sheets'
import { guides } from '../../data/guides'
import { mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { cn } from '../../lib/utils'
import { Sheet } from '../brand/Sheet'

/** The readable half of a tool page, told with the tool's own paper. English only until the guides are translated. */
export function ToolGuide({ slug, name, formats }: { slug: string; name: string; formats: string }) {
  const { i18n } = useTranslation()
  const guide = guides[slug]
  if (!guide || !i18n.language.startsWith('en')) return null

  return (
    <>
      <Answer slug={slug} name={name} answer={guide.answer} note={guide.note} />
      <Steps slug={slug} steps={guide.steps} formats={formats} />
      <Questions faqs={guide.faqs} />
    </>
  )
}

/** A page whose corner unfolds as it arrives. Mint, or cream when the tool's own sheet is mint. */
function Answer({ slug, name, answer, note }: { slug: string; name: string; answer: string; note: string }) {
  const section = useRef<HTMLElement>(null)
  const art = useRef<HTMLDivElement>(null)

  useScrub(section, ({ enter }) => {
    if (!section.current || !art.current || reducedMotion()) return
    const cut = `${mix(26, 0, span(enter, 0.1, 0.75))}vw`
    section.current.style.clipPath = enter < 0.75 ? `polygon(0 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%)` : ''
    // On phones the heading sits right under the art, so it only turns.
    const drop = window.innerWidth >= 768 ? 70 : 0
    art.current.style.transform = `translateY(${mix(drop, 0, span(enter, 0.15, 0.85))}px) rotate(${mix(-16, -5, span(enter, 0.15, 0.85))}deg)`
  })

  return (
    <section ref={section} className={cn('mt-24 text-pine sm:mt-32', sheets[slug]?.bg === ink.mint ? 'bg-amber-paper' : 'bg-brand-300')}>
      <div className="container-page grid items-center gap-x-[8%] gap-y-10 py-16 sm:py-24 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div ref={art} className="mx-auto w-40 -rotate-5 sm:w-56 md:w-full md:max-w-72">
          <Sheet slug={slug} />
        </div>
        <div>
          <h2 className="section-title">What {name} does</h2>
          <p className="mt-6 max-w-[34em] text-xl leading-8 sm:text-[1.4rem] sm:leading-9">{answer}</p>
          <div className="folded mt-9 max-w-[38em] bg-white p-6 pe-16 sm:p-7 sm:pe-20" style={{ '--fold': '2.75rem', '--fold-color': '#8ccfad' } as CSSProperties}>
            <p className="font-display text-lg font-medium tracking-[-0.03em]">Good to know</p>
            <p className="mt-1.5 leading-7">{note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Three sheets that start as one pile and deal themselves out. */
function Steps({ slug, steps, formats }: { slug: string; steps: readonly string[]; formats: string }) {
  const list = useRef<HTMLOListElement>(null)

  useScrub(list, ({ enter }) => {
    if (!list.current || reducedMotion()) return
    const dealt = span(enter, 0.12, 0.62)
    const wide = window.innerWidth >= 768
    Array.from(list.current.children).forEach((item, index) => {
      const side = index - 1
      ;(item as HTMLElement).style.transform = wide ? `translateX(${mix(-side * 92, 0, dealt)}%) rotate(${mix(side * 7, side * 1.4, dealt)}deg)` : ''
    })
  })

  const papers = [
    { className: 'bg-soft text-ink', fold: 'var(--color-brand-300)' },
    { className: 'bg-amber-paper text-pine', fold: '#e2a53a' },
    { className: 'bg-pine text-white dark:bg-brand-300 dark:text-pine', fold: '#4fa77d' },
  ]

  return (
    <section className="container-page py-20 sm:py-28">
      <h2 className="section-title text-center">Three steps, start to finish</h2>
      <ol ref={list} className="mx-auto mt-10 grid max-w-5xl gap-5 sm:mt-14 md:grid-cols-3 md:gap-7">
        {steps.map((step, index) => (
          <li
            key={step}
            className={cn('folded flex items-center gap-5 p-5 pe-14 md:aspect-3/4 md:flex-col md:items-stretch md:gap-0 md:p-7', papers[index]?.className)}
            style={{ '--fold-color': papers[index]?.fold, zIndex: 3 - index } as CSSProperties}
          >
            <div className="grid w-20 shrink-0 place-items-center md:w-auto md:flex-1">
              <StepArt index={index} slug={slug} formats={formats} />
            </div>
            <div className="md:mt-6">
              <span className="font-display text-4xl leading-none font-medium tabular-nums md:text-6xl" aria-hidden="true">
                {index + 1}
              </span>
              <p className="mt-2 text-[17px] leading-6 text-balance md:mt-3 md:min-h-18">{step}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function StepArt({ index, slug, formats }: { index: number; slug: string; formats: string }) {
  if (index === 1) return <Sheet slug={slug} className="w-16 md:w-24 lg:w-32" />
  const paper = '#ffffff'
  const label = formats.split(/[ ,]+/)[0]?.toUpperCase() ?? ''
  return (
    <svg viewBox="0 0 150 176" className="w-20 md:w-28 lg:w-38" aria-hidden="true">
      {index === 0 && <rect x="3" y="3" width="144" height="170" rx="16" fill="none" stroke="#2b8257" strokeWidth="2.5" strokeDasharray="7 7" />}
      <path d="M33 22h56l30 30v96a8 8 0 0 1-8 8H33a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8Z" fill={paper} stroke={index === 0 ? '#c9ddd2' : 'none'} />
      <path d="M89 22c0 20 10 30 30 30Z" fill="#8ccfad" />
      {index === 0 ? (
        <>
          <rect x="39" y="70" width="52" height="6" rx="3" fill="#d3eddf" />
          <rect x="39" y="84" width="66" height="6" rx="3" fill="#d3eddf" />
          <rect x="39" y="108" width={Math.max(44, label.length * 13 + 16)} height="30" rx="6" fill="#12372a" />
          <text x="47" y="129" fontSize="17" fontWeight="700" fill="#fff" fontFamily="var(--font-display)">
            {label}
          </text>
        </>
      ) : (
        <path d="m48 98 18 18 34-38" fill="none" stroke="#12372a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

/** Questions on the left, the answer on a sheet beside them. On phones the sheet opens under its question. */
function Questions({ faqs }: { faqs: [string, string][] }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="bg-pine text-white">
      <div className="container-page py-20 sm:py-28">
        <h2 className="section-title">People ask</h2>
        <div className="mt-8 lg:mt-12 lg:grid lg:grid-cols-2 lg:gap-x-[7%]">
          {faqs.map(([question, answer], index) => {
            const active = index === open
            return (
              <div key={question} className="lg:contents">
                <h3 className="lg:col-start-1" style={{ gridRow: index + 1 }}>
                  <button
                    type="button"
                    aria-expanded={active}
                    aria-controls={`answer-${index}`}
                    onClick={() => setOpen(index)}
                    className={cn(
                      'group flex w-full cursor-pointer items-center gap-4 rounded-leaf px-4 py-4 text-start font-display text-xl leading-7 font-medium tracking-[-0.03em] outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand-300 sm:text-2xl lg:-ms-4 lg:h-full lg:py-6',
                      active ? 'bg-brand-300 text-pine' : 'text-white/75 hover:text-white',
                    )}
                  >
                    <svg viewBox="0 0 20 24" className="w-4 shrink-0" aria-hidden="true">
                      <path d="M3 1h9l7 7v13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Z" fill={active ? '#12372a' : 'none'} stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                    {question}
                  </button>
                </h3>
                <div
                  id={`answer-${index}`}
                  className={cn('answer lg:col-start-2 lg:row-span-4 lg:row-start-1', active ? 'is-open' : 'max-lg:hidden lg:invisible')}
                >
                  <div className="folded mt-2 mb-4 bg-white p-6 pe-20 text-pine lg:my-0 lg:flex lg:h-full lg:min-h-80 lg:flex-col lg:justify-end lg:p-10" style={{ '--fold': '4rem', '--fold-color': '#8ccfad' } as CSSProperties}>
                    <p className="max-lg:hidden font-display text-[2rem] leading-9 font-medium tracking-[-0.04em] text-balance" aria-hidden="true">
                      {question}
                    </p>
                    <p className="text-[17px] leading-7 lg:mt-5 lg:text-xl lg:leading-8">{answer}</p>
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
