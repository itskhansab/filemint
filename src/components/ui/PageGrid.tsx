import { useEffect, useMemo, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useTranslation } from 'react-i18next'
import { Check, X } from 'lucide-react'
import { loadPdfJs, renderPdfPageToCanvas } from '../../lib/pdf'
import { cn } from '../../lib/utils'

/** Pages as pictures, to pick by looking. `turn` shows chosen pages rotated, `remove` shows them crossed out. */
export function PageGrid({
  file,
  turn = 0,
  remove = false,
  pageCount,
  selected,
  onChange,
  allowEmpty = true,
  className,
}: {
  file: File
  turn?: number
  remove?: boolean
  pageCount: number
  selected: Set<number>
  onChange: (selected: Set<number>) => void
  allowEmpty?: boolean
  className?: string
}) {
  const { t } = useTranslation()
  const pdf = usePdf(file)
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

      <div className="grid max-h-[32rem] grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-x-3 gap-y-4 overflow-y-auto p-1">
        {pages.map((page) => {
          const active = selected.has(page)
          return (
            <button
              key={page}
              type="button"
              onClick={() => toggle(page)}
              aria-pressed={active}
              aria-label={t('toolUi.pageNumber', { number: page })}
              className="group/page flex flex-col items-center gap-1.5 rounded-control text-sm font-semibold tabular-nums"
            >
              <span
                className={cn(
                  'relative grid aspect-square w-full grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden rounded-control border-2 bg-soft p-2 transition-colors',
                  active ? (remove ? 'border-file-pdf' : 'border-primary') : 'border-transparent group-hover/page:border-line',
                )}
              >
                <PagePicture pdf={pdf} page={page} className={cn('transition-[rotate,opacity] duration-300', active && remove && 'opacity-35')} turn={active ? turn : 0} />
                {active && (
                  <span className={cn('absolute end-1 top-1 grid size-5 place-items-center rounded-full', remove ? 'bg-file-pdf text-white' : 'bg-primary text-primary-foreground')}>
                    {remove ? <X className="size-3" aria-hidden="true" /> : <Check className="size-3" aria-hidden="true" />}
                  </span>
                )}
              </span>
              {page}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Opens a PDF for previews. Stays null when the file cannot be shown, so callers fall back to page numbers. */
export function usePdf(file: File | null) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  useEffect(() => {
    if (!file) return
    let gone = false
    let opened: PDFDocumentProxy | null = null
    const open = async () => {
      try {
        opened = await loadPdfJs(await file.arrayBuffer())
        if (gone) void opened.destroy()
        else setPdf(opened)
      } catch {
        // Protected or damaged: the tool itself explains why.
      }
    }
    void open()
    return () => {
      gone = true
      setPdf(null)
      void opened?.destroy()
    }
  }, [file])
  return pdf
}

/** Draws one page once it scrolls into view. */
export function PagePicture({ pdf, page, turn = 0, width = 160, className }: { pdf: PDFDocumentProxy | null; page: number; turn?: number; width?: number; className?: string }) {
  const host = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const element = host.current
    if (!pdf || !element) return
    let gone = false
    const draw = async () => {
      try {
        const base = (await pdf.getPage(page)).getViewport({ scale: 1 })
        const canvas = await renderPdfPageToCanvas(pdf, page, width / Math.max(base.width, base.height))
        if (gone) return
        canvas.className = 'block max-h-full max-w-full outline outline-ink/15'
        canvas.style.cssText = ''
        element.replaceChildren(canvas)
      } catch {
        // The number under the picture is enough when a page cannot be drawn.
      }
    }
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      void draw()
    })
    watch.observe(element)
    return () => {
      gone = true
      watch.disconnect()
    }
  }, [pdf, page, width])
  return <span ref={host} aria-hidden="true" className={cn('grid size-full min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center', className)} style={{ rotate: `${turn}deg` }} />
}
