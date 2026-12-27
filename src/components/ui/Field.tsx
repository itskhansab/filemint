import { useTranslation } from 'react-i18next'
import { createContext, useContext, useId, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { SegmentedControl, SegmentedControlItem } from '../glass/segmented-control'
import { Switch } from '../glass/switch'

const FieldLabel = createContext<string | undefined>(undefined)

/** Id of the label around a control, so custom controls are announced by name. */
export const useFieldLabel = () => useContext(FieldLabel)

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string
  hint?: string
  htmlFor?: string
  children: ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <div className={cn('min-w-0', className)}>
      <label id={id} className="label" htmlFor={htmlFor}>
        {label}
      </label>
      <FieldLabel value={id}>{children}</FieldLabel>
      {hint && <p className="hint mt-1.5">{hint}</p>}
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1.5">
      <Switch size="sm" checked={checked} onCheckedChange={onChange} aria-label={label} className="mt-0.5" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink dark:text-white/80">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed text-muted dark:text-muted">{hint}</span>}
      </span>
    </label>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  label: string
  className?: string
}) {
  return (
    <SegmentedControl
      value={value}
      onValueChange={(next) => onChange(next as T)}
      shape="rounded"
      aria-label={label}
      className={cn('h-auto! min-h-11 max-w-full flex-wrap', className)}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value} className="min-h-10 flex-none px-3.5">
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

export function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: ReactNode
  hint?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'border-t border-line py-3',
        className,
      )}
    >
      <p className="text-xs font-semibold text-muted dark:text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted dark:text-muted">{hint}</p>}
    </div>
  )
}

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          // Fallback for browsers without clipboard permissions.
          const area = document.createElement('textarea')
          area.value = text
          area.style.position = 'fixed'
          area.style.opacity = '0'
          document.body.appendChild(area)
          area.select()
          document.execCommand('copy')
          area.remove()
        }
      }}
      className="btn btn-secondary btn-sm"
    >
      {label ?? t('common.copy')}
    </button>
  )
}
