import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../glass/accordion'
import { Button } from '../glass/button'

/** A page with a cut corner, like the mark, slides over the section before it. The corner closes as it lands. */
export function Questions() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)

  useScrub(section, ({ enter }) => {
    if (!section.current || reducedMotion()) return
    const cut = `${mix(34, 0, span(enter, 0.35, 1))}vw`
    section.current.style.clipPath = enter < 1 ? `polygon(0 0, calc(100% - ${cut}) 0, 100% ${cut}, 100% 100%, 0 100%)` : ''
  })

  return (
    <section ref={section} className="relative z-10 -mt-[100vh] flex min-h-svh items-center bg-soft py-24 sm:py-28 motion-reduce:mt-0">
      <div className="container-page grid gap-x-[7%] gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]">
        <h2 className="section-title">{t('home.faq')}</h2>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Faq numbers={[3, 1, 4, 5, 8]} />
        </div>
        <Button asChild size="lg" className="justify-self-start">
          <Link to="/faq">{t('home.faqAll')}</Link>
        </Button>
      </div>
    </section>
  )
}

export function Faq({ numbers }: { numbers: number[] }) {
  const { t } = useTranslation()
  return (
    <Accordion type="single" collapsible defaultValue={`q${numbers[0]}`} className="faq">
      {numbers.map((n) => (
        <AccordionItem key={n} value={`q${n}`} className="faq-row border-0">
          <AccordionTrigger className="py-5 font-display text-xl font-medium tracking-[-0.03em]">{t(`faqPage.q${n}`)}</AccordionTrigger>
          <AccordionContent forceMount className="max-w-[42em] pb-6 text-[17px] leading-7">{t(`faqPage.a${n}`)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
