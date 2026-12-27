import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, RotateCcw } from 'lucide-react'
import { cn } from '../../lib/utils'

export function PageGrid({
  pageCount,
  selected,
  onChange,
  allowEmpty = true,
  className,
}: {
  pageCount: number
  selected: Set<number>
  onChange: (selected: Set<number>) => void
  allowEmpty?: boolean
  className?: string
}) {
  const { t } = useTranslation()
  const [range, setRange] = useState('')
  const [rangeError, setRangeError] = useState('')
  const pages = useMemo(() => Array.from({ length: pageCount }, (_, index) => index + 1), [pageCount])

  const toggle = (page: number) => {
    const next = new Set(selected)
    if (next.has(page)) next.delete(page)
    else next.add(page)
    if (!allowEmpty && next.size === 0) return
    onChange(next)
  }

  const applyRange = () => {
    setRangeError('')
    const trimmed = range.trim()
    if (!trimmed) return
    const next = new Set(selected)
    try {
      for (const chunk of trimmed.split(',')) {
        const part = chunk.trim()
        if (!part) continue
        const match = part.match(/^(\d+)\s*-\s*(\d+)$/)
        if (match) {
          const start = Number(match[1])
          const end = Number(match[2])
          if (start < 1 || end > pageCount || start > end) throw new Error()
          for (let page = start; page <= end; page += 1) next.add(page)
        } else if (/^\d+$/.test(part)) {
          const page = Number(part)
          if (page < 1 || page > pageCount) throw new Error()
          next.add(page)
        } else {
          throw new Error()
        }
      }
      onChange(next)
      setRange('')
    } catch {
      setRangeError(t('common.pageRangeHint'))
    }
  }

  return (
    <div className={cn('border-t border-line pt-4', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink dark:text-white">
          {t('toolUi.selectedPages')}{' '}
          <span className="ms-1 rounded-md bg-brand-50 px-1.5 py-0.5 text-sm text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
            {selected.size}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(new Set(pages))}
            className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            {t('common.selectAll')}
          </button>
          <span className="text-muted/40" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onChange(new Set())}
            disabled={!allowEmpty && selected.size <= 1}
            className="text-sm font-semibold text-muted hover:text-ink disabled:opacity-40 dark:hover:text-white"
          >
            {t('toolUi.clearSelection')}
          </button>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <input
          value={range}
          onChange={(event) => setRange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              applyRange()
            }
          }}
          placeholder={t('common.pageRangeHint')}
          className="input h-9 text-sm"
          aria-label={t('common.pageRangeHint')}
        />
        <button type="button" onClick={applyRange} className="btn btn-secondary btn-sm shrink-0">
          {t('common.apply')}
        </button>
      </div>
      {rangeError && <p className="mb-2 text-sm font-semibold text-red-600 dark:text-red-300">{rangeError}</p>}

      <div className="grid max-h-56 grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-1.5 overflow-y-auto pe-1">
        {pages.map((page) => {
          const active = selected.has(page)
          return (
            <button
              key={page}
              type="button"
              onClick={() => toggle(page)}
              aria-pressed={active}
              aria-label={t('toolUi.pageNumber', { number: page })}
              className={cn(
                'relative grid h-9 place-items-center rounded-lg border text-sm font-semibold transition-all',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-line bg-white text-muted hover:border-brand-300 hover:text-ink dark:border-white/10 dark:bg-white/[0.04]  dark:hover:border-brand-400/40 dark:hover:text-white',
              )}
            >
              {page}
              {active && <Check className="absolute end-0.5 top-0.5 size-2.5" aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 flex items-center gap-1 text-sm text-muted ">
        <RotateCcw className="size-2.5" aria-hidden="true" />
        {t('common.pageRangeHint')}
      </p>
    </div>
  )
}
