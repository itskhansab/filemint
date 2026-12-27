import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Download } from 'lucide-react'
import { clamp, mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { cn } from '../../lib/utils'
import { Button } from '../glass/button'
import { Progress } from '../glass/progress'
import { SegmentedControl, SegmentedControlItem } from '../glass/segmented-control'
import { Sheet } from '../brand/Sheet'
import { Report } from '../brand/Report'

/** The last screen of this section is covered by the next one, so the story ends before it. */
const STORY = 0.76

export function HowItWorks() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const flying = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(() => (reducedMotion() ? 2 : 0))
  const [done, setDone] = useState(0)

  useScrub(section, ({ enter, pin }) => {
    if (reducedMotion()) return
    const story = clamp(pin / STORY)
    // A sheet lying in the page grows until it is the page.
    const grow = span(enter, 0.3, 1)
    if (panel.current) {
      const side = mix(34, 0, grow)
      panel.current.style.clipPath = `inset(${mix(4, 0, grow)}% ${side}% ${mix(34, 0, grow)}% ${side}% round ${mix(40, 0, grow)}px ${mix(12, 0, grow)}px)`
    }
    if (content.current) content.current.style.opacity = String(span(enter, 0.66, 0.9))
    if (flying.current) {
      const fall = span(story, 0.04, 0.24)
      flying.current.style.translate = `0 ${mix(-130, 0, fall)}%`
      flying.current.style.rotate = `${mix(-14, 0, fall)}deg`
    }
    setStep(story < 0.34 ? 0 : story < 0.7 ? 1 : 2)
    setDone(Math.round(clamp((story - 0.52) / 0.16) * 100))
  })

  const steps = [1, 2, 3].map((n) => ({ title: t(`home.step${n}`), text: t(`home.step${n}Desc`) }))

  return (
    <section ref={section} id="how-it-works" className="relative h-[480vh] scroll-mt-0 motion-reduce:h-auto">
      <div className="sticky top-0 h-svh min-h-[600px] short:min-h-[380px] motion-reduce:relative">
        <div ref={panel} className="absolute inset-0 bg-brand-300" />
        <div ref={content} className="relative flex h-full flex-col justify-center pt-18 text-pine">
          <div className="container-page grid items-center gap-x-[7%] gap-y-[clamp(1rem,3svh,1.75rem)] short:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <h2 className="section-title">{t('home.how')}</h2>
              <ol className="mt-[clamp(1rem,3.5svh,2.5rem)] grid max-lg:[&>*]:[grid-area:1/1]">
                {steps.map((item, index) => (
                  <li
                    key={item.title}
                    aria-current={step === index ? 'step' : undefined}
                    className={cn(
                      'transition-opacity duration-300 lg:border-t lg:border-pine/20 lg:py-5',
                      step !== index && 'max-lg:opacity-0 lg:opacity-70',
                    )}
                  >
                    <h3 className="text-2xl font-medium tracking-[-0.035em]">{item.title}</h3>
                    <p className="mt-1.5 max-w-[32em] text-[17px] leading-7">{item.text}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div inert aria-hidden="true" className="light-surface relative rounded-leaf-lg bg-white p-4 text-pine sm:p-[clamp(1rem,3svh,1.75rem)]">
              <div className="flex items-center gap-3 pb-4">
                <Sheet slug="compress-pdf" className="w-9" />
                <span className="font-display text-xl font-medium tracking-[-0.03em]">{t('tools.compress-pdf.name')}</span>
              </div>
              <div className="grid h-[clamp(232px,32svh,320px)] short:h-[200px] *:[grid-area:1/1]">
                <div className={cn('grid place-items-center overflow-visible rounded-leaf border border-dashed border-brand-600/50 bg-brand-100 transition-opacity duration-300', step !== 0 && 'opacity-0')}>
                  <div className="grid justify-items-center gap-2.5 py-3">
                    <div ref={flying} className="aspect-[210/297] h-[clamp(112px,18svh,190px)] outline outline-pine/20 short:h-20">
                      <Report />
                    </div>
                    <span className="font-medium">{t('home.demoFile')}</span>
                    <Facts items={['PDF', 'A4', '24', '8.4 MB / 100 MB']} />
                  </div>
                </div>
                <div className={cn('flex flex-col justify-between transition-opacity duration-300', step !== 1 && 'opacity-0')}>
                  <DemoFile name={t('home.demoFile')} size="8.4 MB" />
                  <div>
                    <span className="mb-2 block text-sm font-semibold">{t('common.quality')}</span>
                    <SegmentedControl value="balanced" shape="rounded" className="w-full">
                      {(['strong', 'balanced', 'light'] as const).map((value) => (
                        <SegmentedControlItem key={value} value={value}>
                          {t(`toolUi.${value}`)}
                        </SegmentedControlItem>
                      ))}
                    </SegmentedControl>
                    <p className="mt-3 text-sm leading-normal text-[#52695f] max-sm:hidden [@media(max-height:799px)]:hidden">{t('toolUi.compressionNote')}</p>
                  </div>
                  <div>
                    <Progress value={done} className={cn('mb-4 transition-opacity short:hidden', done === 0 && 'opacity-0')} />
                    <Button className="h-12 w-full">{t('common.process')}</Button>
                  </div>
                </div>
                <div className={cn('flex flex-col justify-between transition-opacity duration-300', step !== 2 && 'opacity-0')}>
                  <div className="flex items-center gap-2.5 font-medium">
                    <span className="grid size-7 place-items-center rounded-full bg-brand-600 text-white">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                    {t('toolUi.downloadReady')}
                  </div>
                  <p dir="ltr" className="type-display flex rtl:justify-end items-baseline gap-4 text-5xl sm:text-7xl">
                    2.6 MB <span className="text-xl tracking-[-0.03em] text-[#52695f] line-through sm:text-2xl">8.4 MB</span>
                  </p>
                  <Facts items={['PDF', 'A4', '24', '−69%', '0 KB ↑']} />
                  <Button className="h-12 w-full">
                    <Download />
                    {t('common.download')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** What the tool knows about the file, in the short form a person checks. */
function Facts({ items }: { items: string[] }) {
  return (
    <ul dir="ltr" className="flex flex-wrap gap-1.5 text-[13px] font-semibold tabular-nums rtl:justify-end">
      {items.map((item) => (
        <li key={item} className="rounded-badge border border-pine/25 bg-white px-2 py-0.5">
          {item}
        </li>
      ))}
    </ul>
  )
}

function DemoFile({ name, size }: { name: string; size: string }) {
  return (
    <div className="flex items-center gap-3 border-y border-pine/12 py-3">
      <span className="w-8 shrink-0 outline outline-pine/20"><Report /></span>
      <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
      <span dir="ltr" className="text-sm text-[#52695f]">{size}</span>
    </div>
  )
}
