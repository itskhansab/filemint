import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Report } from '../brand/Report'
import { clamp, mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { cn } from '../../lib/utils'

/** Facts are measures and format names, so they read the same in every language. */
const layers: { facts: string[]; tools: string[]; art: ReactNode }[] = [
  { facts: ['A4', '595 × 842 pt', '0°'], tools: ['rotate-pdf', 'split-pdf', 'merge-pdf'], art: <Paper /> },
  { facts: ['JPEG', '150 DPI', 'RGB'], tools: ['compress-pdf', 'pdf-to-images'], art: <Pictures /> },
  { facts: ['Unicode', '11 pt', 'UTF-8'], tools: ['pdf-to-word', 'text-extractor'], art: <Text /> },
  { facts: ['AES-256', '256 bit', 'PDF 2.0'], tools: ['protect-pdf', 'unlock-pdf'], art: <Lock /> },
]

/** A page under inspection: as you scroll, a scan line reads one part of it at a time. The section rises as a row of index tabs. */
export function Anatomy() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const [scrolled, setScrolled] = useState(0)
  const [pointed, setPointed] = useState<number | null>(null)
  const active = pointed ?? scrolled

  useScrub(section, ({ enter, pin }) => {
    if (!section.current || reducedMotion()) return
    const steps = [0.1, 0.34, 0, 0.22, 0.44].map((late) => mix(46 * (late + 0.4), 0, span(enter, 0.25 + late * 0.8, 0.98)))
    section.current.style.clipPath = enter < 1 ? `polygon(${steps.map((y, i) => `${i * 20}% ${y}vh, ${(i + 1) * 20}% ${y}vh`).join(', ')}, 100% 100%, 0 100%)` : ''
    setScrolled(Math.min(3, Math.floor(clamp(pin / 0.96) * 4)))
  })

  return (
    <section ref={section} className="relative z-10 -mt-[100vh] h-[430vh] bg-pine text-white motion-reduce:mt-0 motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh min-h-[600px] items-center overflow-hidden pt-20 pb-6 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-24">
        <div className="container-page grid items-center gap-x-[6%] gap-y-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="inspect" dir="ltr" aria-hidden="true" style={{ '--at': active } as CSSProperties}>
            <div className="inspect-page">
              {layers.map((layer, index) => (
                <div key={index} className={cn('inspect-layer', index <= active && 'is-read')}>
                  {layer.art}
                </div>
              ))}
              <span key={active} className="inspect-scan" />
            </div>
          </div>
          <div>
            <h2 className="section-title">{t('home.anatomyTitle')}</h2>
            <p className="mt-3 max-w-[30em] text-[17px] leading-7 text-white/85 max-md:hidden">{t('home.anatomyText')}</p>
            <ol onPointerLeave={() => setPointed(null)} className="mt-4 grid max-md:[&>*]:[grid-area:1/1] motion-reduce:max-md:[&>*]:[grid-area:auto] md:mt-7">
              {layers.map((layer, index) => {
                const on = active === index
                return (
                  <li key={index} aria-current={on ? 'step' : undefined} onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(index)} className={cn('border-t border-white/20 py-3.5 transition-opacity duration-300 md:py-4', !on && 'max-md:invisible max-md:opacity-0 motion-reduce:max-md:visible motion-reduce:max-md:opacity-100')}>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className={cn('font-display text-2xl font-medium tracking-[-0.035em] transition-colors', on && 'text-brand-300')}>{t(`home.layer${index + 1}`)}</h3>
                      <ul dir="ltr" className="flex gap-1.5 text-[13px] font-semibold tabular-nums">
                        {layer.facts.map((fact) => (
                          <li key={fact} className={cn('rounded-badge border px-2 py-0.5 whitespace-nowrap transition-colors', on ? 'border-brand-300 text-brand-300' : 'border-white/35 text-white/85')}>
                            {fact}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={cn('grid transition-[grid-template-rows] duration-500 motion-reduce:grid-rows-[1fr]', on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                      <div className={cn('overflow-hidden', !on && 'invisible motion-reduce:visible')}>
                        <p className="max-w-[34em] pt-2 text-[17px] leading-7">{t(`home.layer${index + 1}Text`)}</p>
                        <p className="flex flex-wrap gap-x-5 pt-1.5 pb-1 text-[15px] font-semibold">
                          {layer.tools.map((slug) => (
                            <Link key={slug} to={`/tools/${slug}`} className="underline decoration-brand-500 underline-offset-4 hover:text-brand-300">
                              {t(`tools.${slug}.name`)}
                            </Link>
                          ))}
                        </p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

const measure = '#2b8257'

function Paper() {
  return (
    <Report pictures={false} words={false}>
      <g stroke={measure} strokeWidth=".9" fill="none">
        <path d="M38 0v594M382 0v594M0 60h420M0 566h420" strokeDasharray="4 3" />
        {Array.from({ length: 43 }, (_, i) => (
          <path key={i} d={`M${i * 10} 0v${i % 5 ? 4 : 8}`} />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={`M0 ${i * 10}h${i % 5 ? 4 : 8}`} />
        ))}
        <path d="M38 330h344m-6-4 6 4-6 4M44 326l-6 4 6 4M210 60v506m-4-6 4 6 4-6M206 66l4-6 4 6" />
      </g>
      <Tag x={210} y={330} text="121 mm between margins" />
      <Tag x={210} y={210} text="A4, 210 × 297 mm" />
      <Tag x={210} y={450} text="Upright, 0°" />
    </Report>
  )
}

function Pictures() {
  return (
    <Report words={false}>
      <Frame x={38} y={132} w={344} h={165} />
      <Tag x={210} y={148} text="JPEG, 1240 × 595 px, 1.9 MB" />
      <Tag x={104} y={281} text="150 DPI" />
      <Frame x={218} y={400} w={168} h={108} />
      <Tag x={302} y={400} text="Drawing, 12 bars" />
    </Report>
  )
}

function Text() {
  return (
    <Report pictures={false}>
      <g fill="#e2a53a" fillOpacity=".38">
        <rect x="36" y="323" width="312" height="14.5" />
        <rect x="36" y="337.5" width="318" height="14.5" />
        <rect x="36" y="352" width="152" height="14.5" />
      </g>
      <g fill="#2b5cb8">
        <path d="M35 320h2v18h-2ZM187 351h2v18h-2Z" />
        <circle cx="36" cy="319" r="4" />
        <circle cx="188" cy="371" r="4" />
      </g>
      <rect x="35" y="70" width="190" height="37" fill="none" stroke="#2b5cb8" strokeWidth="1.2" />
      <Tag x={290} y={88} text="Heading, 30 pt" />
      <Tag x={210} y={214} text="1,912 letters you can copy" />
      <Tag x={318} y={392} text="Selected, 23 words" />
    </Report>
  )
}

/** Deterministic noise, so the page looks encrypted and never changes between renders. */
const cipher = Array.from({ length: 41 }, (_, row) => Array.from({ length: 14 }, (_, column) => (((row * 7919 + column * 104729 + 31) * 2654435761) % 65536).toString(16).padStart(4, '0')).join(' '))

function Lock() {
  return (
    <svg viewBox="0 0 420 594" aria-hidden="true">
      <rect width="420" height="594" fill="#0c281e" />
      <g fontFamily="var(--font-mono)" fontSize="9.4" fill="#8ccfad" fillOpacity=".55">
        {cipher.map((line, i) => (
          <text key={i} x="22" y={24 + i * 13.8} textLength="376" xmlSpace="preserve">
            {line}
          </text>
        ))}
      </g>
      <rect x="62" y="212" width="296" height="170" rx="6" fill="#fff" />
      <g fontFamily="var(--font-sans)" fill="#12372a">
        <text x="84" y="246" fontSize="17" fontWeight="600">This file is protected</text>
        <text x="84" y="266" fontSize="11" fill="#50675d">Annual report.pdf, AES-256</text>
        <rect x="84" y="282" width="252" height="34" rx="5" fill="#eaf5ef" stroke="#2b8257" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={102 + i * 12} cy="299" r="3.2" />
        ))}
        <path d="M252 291v16" stroke="#12372a" strokeWidth="1.2" />
        <rect x="84" y="328" width="252" height="34" rx="5" fill="#12372a" />
        <text x="210" y="350" fontSize="12" fontWeight="600" fill="#fff" textAnchor="middle">Open</text>
      </g>
    </svg>
  )
}

function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 5.7 + 16
  return (
    <g fontFamily="var(--font-sans)">
      <rect x={x - w / 2} y={y - 10} width={w} height="20" rx="4" fill="#12372a" />
      <text x={x} y={y + 3.9} fontSize="11" fontWeight="600" fill="#fff" textAnchor="middle">
        {text}
      </text>
    </g>
  )
}

function Frame({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g fill="#fff" stroke="#2b5cb8" strokeWidth="1.6">
      <rect x={x} y={y} width={w} height={h} fill="none" />
      {[[x, y], [x + w, y], [x, y + h], [x + w, y + h], [x + w / 2, y + h]].map(([cx, cy]) => (
        <rect key={`${cx}-${cy}`} x={cx - 4} y={cy - 4} width="8" height="8" />
      ))}
    </g>
  )
}
