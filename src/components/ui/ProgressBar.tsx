import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'
import { Progress } from '../glass/progress'

export function ProgressBar({
  value,
  label,
  className,
  indeterminate = false,
}: {
  value?: number
  label?: string
  className?: string
  indeterminate?: boolean
}) {
  const percent = Math.round(Math.min(100, Math.max(0, value ?? 0)))
  return (
    <div className={cn('w-full', className)} aria-live="polite">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-2 font-semibold text-ink-soft dark:text-white/70">
          <span className="truncate">{label}</span>
        </span>
        {!indeterminate && <span className="text-sm font-semibold text-muted">{percent}%</span>}
      </div>
      <Progress value={indeterminate ? null : percent} aria-label={label} className={cn(indeterminate && 'animate-pulse')} />
    </div>
  )
}
