import { useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { categories, tools, type ToolCategory } from '../../data/tools'
import { reducedMotion } from '../../lib/scroll'
import { SegmentedControl, SegmentedControlItem } from '../glass/segmented-control'
import { Sheet } from '../brand/Sheet'

type Filter = ToolCategory | 'all'

export function Toolkit() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const wanted = params.get('category')
  const [picked, setPicked] = useState<{ from: string | null; filter: Filter }>({ from: null, filter: 'all' })
  // A link such as /?category=pdf wins until the visitor picks something else.
  const linked = categories.find((category) => category.id === wanted)?.id
  const filter = linked && picked.from !== wanted ? linked : picked.filter

  const choose = (next: string) => {
    const apply = () => setPicked({ from: wanted, filter: next as Filter })
    if (!document.startViewTransition || reducedMotion()) apply()
    else document.startViewTransition(() => flushSync(apply))
  }
  const shown = tools.filter((tool) => filter === 'all' || tool.categories.includes(filter))

  return (
    // The section waits at the top of the window, behind the hero's ring, until the ring has opened around it.
    <div className="pointer-events-none relative -mt-[228vh] motion-reduce:mt-0">
    <span id="tools" className="absolute top-[128vh] motion-reduce:top-0" />
    <section data-through-ring className="pointer-events-auto sticky top-0 overflow-x-clip pt-26 pb-16 sm:min-h-svh sm:pt-28 sm:pb-32 motion-reduce:relative">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <h2 className="section-title">{t('home.toolkit')}</h2>
          <SegmentedControl value={filter} onValueChange={choose} shape="rounded" size="lg" aria-label={t('nav.tools')} className="max-w-full max-sm:w-full">
            {[{ id: 'all', nameKey: 'categories.all' }, ...categories].map((category) => (
              <SegmentedControlItem key={category.id} value={category.id} aria-label={t(category.nameKey)} className="max-sm:min-w-0 max-sm:px-1 max-sm:text-sm! sm:flex-none">
                <span className="sm:hidden">{t(`categories.short.${category.id}`)}</span>
                <span className="max-sm:hidden">{t(category.nameKey)}</span>
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-line pb-4 text-[17px] leading-7 text-muted">
          <p>{t(filter === 'all' ? 'home.toolkitText' : `categories.${filter}Desc`)}</p>
          <p className="font-semibold text-ink tabular-nums" aria-live="polite">{t('home.factTools')} {shown.length}</p>
        </div>
        <ul className="mt-8 grid grid-cols-4 gap-x-3 gap-y-5 sm:gap-y-7 sm:grid-cols-6 sm:gap-x-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-11 xl:gap-x-[1.35rem]">
          {shown.map((tool) => (
            <li key={tool.slug} style={{ viewTransitionName: `tool-${tool.slug}` } as CSSProperties}>
              <Link to={`/tools/${tool.slug}`} className="group block" data-tip={t(tool.descKey)}>
                <Sheet slug={tool.slug} className="transition-[translate] duration-300 ease-out group-hover:-translate-y-2" />
                <span className="mt-2 block text-[12.5px] leading-[1.25] sm:mt-2.5 sm:text-sm font-medium text-balance hyphens-auto wrap-break-word">{t(tool.nameKey)}</span>
                <span className="mt-1 block text-xs leading-4 text-muted max-sm:hidden">{tool.formats}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
    <div className="h-[128vh] motion-reduce:hidden" />
    </div>
  )
}
