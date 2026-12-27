import { Component, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getCategory, tools, toolsBySlug } from '../data/tools'
import { toolRegistry } from '../tools/registry'
import { addRecentTool } from '../lib/recent'
import { Sheet } from '../components/brand/Sheet'
import { ToolGuide } from '../components/tools/ToolGuide'
import NotFound from './NotFound'

export default function ToolPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const tool = toolsBySlug.get(slug)
  const ToolComponent = toolRegistry[slug]

  useEffect(() => {
    if (!tool) return
    addRecentTool(tool.slug)
  }, [tool])

  if (!tool || !ToolComponent) return <NotFound />

  const category = getCategory(tool.categories[0])
  const related = [...tools]
    .filter((item) => item.slug !== tool.slug)
    .sort((a, b) => Number(b.categories[0] === tool.categories[0]) - Number(a.categories[0] === tool.categories[0]) || Number(Boolean(b.popular)) - Number(Boolean(a.popular)))
    .slice(0, 6)
  const facts = [
    [t('toolPage.formatsTitle'), tool.formats],
    [t('toolPage.maxSizeTitle'), tool.maxSize],
    [t('toolPage.privacy'), t('common.noUpload')],
  ]

  return (
    <>
    <div className="container-page pt-28 sm:pt-36">
      <div className="grid items-start gap-x-[6%] gap-y-9 lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]">
        <header className="lg:sticky lg:top-28">
          <Link to={`/?category=${category.id}#tools`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            {t(category.nameKey)}
          </Link>
          <div className="mt-5 flex items-center gap-5 lg:block">
            <Sheet key={slug} slug={slug} live className="w-24 shrink-0 lg:w-40" />
            <div className="min-w-0 lg:mt-7">
              <h1 className="type-display text-[2.1rem] sm:text-5xl">{t(tool.nameKey)}</h1>
              <p className="mt-3 text-[17px] leading-7 text-muted">{t(tool.descKey)}</p>
            </div>
          </div>
          <dl className="mt-7 hidden border-t border-line lg:block">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-line py-2.5 text-[15px]">
                <dt className="text-muted">{label}</dt>
                <dd className="text-end font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="min-w-0">
          <ToolErrorBoundary key={slug}>
            <Suspense fallback={<ToolSkeleton />}>
              <ToolComponent />
            </Suspense>
          </ToolErrorBoundary>
          <p className="mt-8 max-w-[44em] text-[15px] leading-7 text-muted">{t('toolPage.privacyText')}</p>
        </div>
      </div>

    </div>

    <ToolGuide tool={tool} name={t(tool.nameKey)} />

    <div className="container-page">
      <section className="mt-20 sm:mt-28">
        <h2 className="text-2xl font-medium tracking-[-0.035em]">{t('toolPage.related')}</h2>
        <ul className="mt-6 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <li key={item.slug}>
              <Link to={`/tools/${item.slug}`} className="ink-row group flex h-full items-center gap-4 border-t border-line py-4">
                <Sheet slug={item.slug} className="w-14 shrink-0 transition-[translate] duration-300 ease-out group-hover:-translate-y-1" />
                <span className="min-w-0">
                  <span className="block text-[17px] leading-tight font-semibold">{t(item.nameKey)}</span>
                  <span className="mt-1 line-clamp-2 block text-sm leading-5 text-muted group-hover:text-pine group-focus-visible:text-pine">{t(item.descKey)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </>
  )
}

function ToolSkeleton() {
  return (
    <div className="tool-panel" aria-busy="true" aria-live="polite">
      <div className="skeleton h-7 w-1/3" />
      <div className="skeleton mt-4 h-40 w-full" />
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
      </div>
      <div className="skeleton mt-4 h-11 w-40" />
    </div>
  )
}

class ToolErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FileMint tool error', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="tool-panel">
          <h2 className="mt-4 font-display text-xl font-semibold text-ink dark:text-white">This tool could not load</h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted dark:text-muted">
            The tool module failed to start. Check your connection for the first load, then try again. Your files were never uploaded.
          </p>
          <pre className="mt-3 max-h-32 overflow-auto rounded-xl bg-ink/[0.04] p-3 font-mono text-xs text-muted dark:bg-white/[0.04] dark:text-muted">
            {this.state.error.message}
          </pre>
          <button type="button" onClick={() => this.setState({ error: null })} className="btn btn-accent btn-md mt-5">
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
