import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { jobs, toolsBySlug } from '../../data/tools'
import { Sheet } from '../brand/Sheet'

/** An index of everyday problems. Each line is ruled first, then its words are printed on it. */
export function Jobs() {
  const { t } = useTranslation()
  return (
    <section className="container-page relative z-10 pt-8 pb-24 sm:pb-36">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className="section-title">{t('home.jobsTitle')}</h2>
        <p className="max-w-[26em] text-[17px] leading-7 text-muted">{t('home.jobsText')}</p>
      </div>
      <ol className="mt-8 grid gap-x-[5%] sm:mt-12 lg:grid-cols-2">
        {jobs.map((slug, index) => {
          const tool = toolsBySlug.get(slug)!
          return (
            <li key={slug} className="job">
              <Link to={`/tools/${slug}`} className="ink-row group flex h-full items-center gap-4 py-4 sm:gap-5">
                <span className="w-6 shrink-0 text-sm font-semibold text-muted tabular-nums group-hover:text-pine group-focus-visible:text-pine max-sm:hidden" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Sheet slug={slug} className="w-11 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl leading-[1.2] font-medium tracking-[-0.03em] text-balance sm:text-2xl rtl:leading-[1.6]">{t(`home.job${index + 1}`)}</span>
                  <span className="mt-1 flex flex-wrap gap-x-3 text-[15px] text-muted group-hover:text-pine group-focus-visible:text-pine">
                    {t(tool.nameKey)}
                    <bdi>{tool.formats}</bdi>
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
