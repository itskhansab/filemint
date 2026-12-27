import { mark, sheetSvg } from '../../brand/sheets'
import { cn } from '../../lib/utils'

/** A tool drawn as a sheet of paper doing its own job. `live` plays the job once. */
export function Sheet({ slug, live, className }: { slug: string; live?: boolean; className?: string }) {
  return (
    <span
      className={cn('sheet', className)}
      data-live={live || undefined}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: sheetSvg(slug) }}
    />
  )
}

export function Mark({ className }: { className?: string }) {
  return <svg viewBox="8 3 47 58" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark() }} />
}
