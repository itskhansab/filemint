import type { ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

export function Workbench({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('tool-panel', className)}>{children}</div>
}

export function WorkbenchSection({
  title,
  description,
  icon,
  children,
  className,
  action,
}: {
  title?: string
  description?: string
  icon?: ReactNode
  children: ReactNode
  className?: string
  action?: ReactNode
}) {
  return (
    <section className={cn('min-w-0', className)}>
      {(title || description || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && (
              <h3 className="flex items-center gap-2 font-display text-lg font-medium tracking-[-0.03em] text-ink [&_svg]:hidden">
                {icon}
                {title}
              </h3>
            )}
            {description && <p className="mt-1 text-xs leading-relaxed text-muted dark:text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function SettingsCard({
  children,
  title,
  description,
}: {
  children: ReactNode
  title?: string
  description?: string
}) {
  const { t } = useTranslation()
  return (
    <div className="border-t border-line pt-5">
      <div className="mb-4 flex items-start gap-2">
        <div>
          <p className="text-sm font-semibold text-ink dark:text-white">{title ?? t('common.options')}</p>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-muted dark:text-muted">{description}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}

export function LocalNote({ children }: { children?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <p className="mt-4 flex items-center gap-1.5 text-sm text-muted">
      <Lock className="size-3.5" aria-hidden="true" />
      {children ?? t('common.localNote')}
    </p>
  )
}

export function PreviewFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'grid min-h-40 place-items-center overflow-hidden rounded-leaf bg-soft p-4',
        className,
      )}
    >
      {children}
    </div>
  )
}
