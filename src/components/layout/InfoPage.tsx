import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type Section = { id: string; title: string; text: string; extra?: ReactNode }

export function InfoPage({ title, intro, updated, sections, children }: { title: string; intro: string; updated?: string; sections: Section[]; children?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="container-page pt-28 pb-10 sm:pt-36">
      <div className={children ? 'grid items-center gap-x-[6%] gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : undefined}>
        <PageHead title={title} intro={intro} note={updated} />
        {children}
      </div>
      <div className="mt-16 grid items-start gap-x-[7%] gap-y-10 sm:mt-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <nav aria-label={t('toolPage.toc')} className="hidden border-t border-line lg:sticky lg:top-28 lg:block">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="block border-b border-line py-3 font-medium text-muted transition-colors hover:text-ink">
              {section.title}
            </a>
          ))}
        </nav>
        <div className="prose-page">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28 border-t border-line pt-6 pb-10">
              <h2>{section.title}</h2>
              <p>{section.text}</p>
              {section.extra}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PageHead({ title, intro, note }: { title: string; intro: string; note?: string }) {
  return (
    <header>
      <h1 className="type-display max-w-[15ch] text-[2.75rem] sm:text-[clamp(3.5rem,6.4vw,6rem)]">{title}</h1>
      <p className="mt-6 max-w-[38em] text-lg leading-8 text-muted sm:text-xl">{intro}</p>
      {note && <p className="mt-4 text-sm text-muted">{note}</p>}
    </header>
  )
}
