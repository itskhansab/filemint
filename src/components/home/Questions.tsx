import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { tools } from '../../data/tools'
import { languages } from '../../i18n'
import { clamp, mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../glass/accordion'
import { Button } from '../glass/button'

const asked = [3, 1, 2, 4, 5, 6]

/** The page holds while scrolling opens one question after another. A click takes over until the next one is due. */
export function Questions() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const last = useRef(0)
  const [open, setOpen] = useState(`q${asked[0]}`)
  const [counted, setCounted] = useState(() => (reducedMotion() ? 1 : 0))

  useScrub(section, ({ enter, pin }) => {
    if (!section.current || reducedMotion()) return
    const cut = `${mix(34, 0, span(enter, 0.35, 1))}vw`
    section.current.style.clipPath = enter < 1 ? `polygon(0 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%)` : ''
    setCounted(Math.round(span(enter, 0.45, 1) * 40) / 40)
    if (bar.current) bar.current.style.scale = `1 ${pin}`
    const due = Math.min(asked.length - 1, Math.floor(clamp(pin / 0.97) * asked.length))
    if (due === last.current) return
    last.current = due
    setOpen(`q${asked[due]}`)
  })

  const facts = (
    <div className="max-w-sm">
      <dl>
        {[
          [t('home.factTools'), Math.round(tools.length * counted)],
          [t('home.factLanguages'), Math.round(languages.length * counted)],
          [t('home.factUploads'), 0],
          [t('home.factPrice'), t('home.free')],
        ].map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[17px]">
            <dt className="text-muted">{label}</dt>
            <dd className="font-display text-[1.75rem] leading-none font-medium tracking-[-0.03em] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Button asChild size="lg" className="mt-6">
        <Link to="/faq">{t('home.faqAll')}</Link>
      </Button>
    </div>
  )

  return (
    <section ref={section} className="relative z-10 bg-soft">
      <div className="h-[330vh] motion-reduce:h-auto">
        <div className="sticky top-0 flex h-svh min-h-[640px] items-center pt-20 pb-6 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-24">
          <div className="container-page grid gap-x-[7%] gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div>
              <h2 className="section-title">{t('home.faq')}</h2>
              <div className="mt-8 hidden lg:block">{facts}</div>
            </div>
            <div className="relative ps-5 lg:min-h-[34rem]">
              <span className="absolute inset-y-0 start-0 w-[3px] bg-line" aria-hidden="true">
                <span ref={bar} className="block size-full origin-top scale-y-0 bg-primary" />
              </span>
              <Faq numbers={asked} value={open} onValueChange={setOpen} still />
            </div>
          </div>
        </div>
      </div>
      <div className="container-page pb-20 lg:hidden">{facts}</div>
    </section>
  )
}

type FaqProps = { numbers: number[]; value?: string; onValueChange?: (value: string) => void; still?: boolean }

/** `still` leaves out the row-by-row reveal, for a list that is already held on screen. */
export function Faq({ numbers, value, onValueChange, still }: FaqProps) {
  const { t } = useTranslation()
  return (
    <Accordion type="single" collapsible {...(value === undefined ? { defaultValue: `q${numbers[0]}` } : { value, onValueChange })} className="faq">
      {numbers.map((n) => (
        <AccordionItem key={n} value={`q${n}`} className={still ? 'faq-held border-line' : 'faq-row border-0'}>
          <AccordionTrigger className={still ? 'py-3.5 font-display text-lg leading-6 font-medium tracking-[-0.03em] data-[state=open]:text-primary-ink sm:text-2xl lg:py-4 lg:leading-8' : 'py-5 font-display text-xl font-medium tracking-[-0.03em]'}>
            {t(`faqPage.q${n}`)}
          </AccordionTrigger>
          <AccordionContent forceMount className={still ? 'max-w-[42em] pb-4 text-base leading-6 text-ink-soft sm:text-lg sm:leading-8' : 'max-w-[42em] pb-6 text-[17px] leading-7'}>
            {t(`faqPage.a${n}`)}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
