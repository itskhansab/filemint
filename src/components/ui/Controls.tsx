import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox as CheckboxPrimitive, Select as SelectPrimitive, Slider as SliderPrimitive } from 'radix-ui'
import { Check, ChevronDown } from 'lucide-react'
import { hexToHsv, hsvToHex, isHex, type Hsv } from '../../lib/color'
import { cn } from '../../lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '../glass/popover'
import { Field, useFieldLabel } from './Field'

export function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
  const { i18n } = useTranslation()
  const labelId = useFieldLabel()
  return (
    <SelectPrimitive.Root value={value} onValueChange={(next) => onChange(next as T)} dir={i18n.dir()}>
      <SelectPrimitive.Trigger aria-labelledby={labelId} className="input group flex cursor-pointer items-center justify-between gap-3 text-start data-[state=open]:border-brand-600 data-[state=open]:bg-surface dark:data-[state=open]:border-brand-400">
        <span className="truncate">
          <SelectPrimitive.Value />
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="control-pop glass-liquid z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-surface-sm p-1.5 text-popover-foreground"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-control-sm px-2.5 text-sm font-medium outline-none select-none data-[highlighted]:bg-fill-strong data-[state=checked]:font-semibold pointer-coarse:min-h-11"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check className="size-4 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

const thumb = 'block size-5 cursor-grab rounded-tl-[9px] rounded-tr-[3px] rounded-br-[9px] rounded-bl-[3px] border-2 border-canvas outline-offset-2 transition-[scale] hover:scale-110 focus-visible:outline-2 focus-visible:outline-brand-600 active:cursor-grabbing dark:focus-visible:outline-brand-300'

type SliderProps = { value: number; onChange: (value: number) => void; min: number; max: number; step?: number; disabled?: boolean; label?: string; hue?: boolean }

export function Slider({ value, onChange, min, max, step = 1, disabled, label, hue }: SliderProps) {
  const { i18n } = useTranslation()
  const labelId = useFieldLabel()
  return (
    <SliderPrimitive.Root
      value={[value]}
      onValueChange={([next]) => next !== undefined && onChange(next)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      dir={hue ? 'ltr' : i18n.dir()}
      className="relative flex h-8 w-full cursor-pointer touch-none items-center select-none data-disabled:pointer-events-none data-disabled:opacity-45 pointer-coarse:h-11"
    >
      <SliderPrimitive.Track className={cn('relative h-1.5 grow overflow-hidden rounded-full', hue ? 'hue-track h-3' : 'bg-fill-strong')}>
        <SliderPrimitive.Range className={cn('absolute h-full', !hue && 'bg-brand-600 dark:bg-brand-400')} />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb aria-label={label} aria-labelledby={label ? undefined : labelId} className={cn(thumb, 'bg-primary')} />
    </SliderPrimitive.Root>
  )
}

export function Checkbox({ checked, onChange, className }: { checked: boolean; onChange: (checked: boolean) => void; className?: string }) {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      onCheckedChange={(next) => onChange(next === true)}
      className={cn(
        'grid size-5 shrink-0 cursor-pointer place-items-center rounded-tl-[7px] rounded-tr-[3px] rounded-br-[7px] rounded-bl-[3px] border-[1.5px] border-muted bg-canvas text-primary-foreground outline-offset-2 transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-brand-600 data-[state=checked]:border-primary data-[state=checked]:bg-primary dark:focus-visible:outline-brand-300',
        className,
      )}
    >
      <CheckboxPrimitive.Indicator>
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

const swatches = ['#12372a', '#000000', '#2b8257', '#2b5cb8', '#cf4a34', '#e2a53a', '#b9e4cd', '#ffffff']

export function ColorField({ label, value, onChange, hint }: { label: string; value: string; onChange: (value: string) => void; hint?: string }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" aria-label={`${label}: ${t('toolUi.pickColor')}`} className="size-11 shrink-0 cursor-pointer rounded-control border border-line bg-surface p-1.5 transition-colors hover:border-muted">
              <span className="block size-full rounded-[5px] border border-ink/15" style={{ backgroundColor: value }} />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" collisionPadding={12} className="w-64 gap-2">
            <ColorPicker value={value} onChange={onChange} />
          </PopoverContent>
        </Popover>
        {/* Only a complete code reaches the tool; anything half typed is dropped on leaving. */}
        <input
          value={draft ?? value}
          onChange={(event) => {
            const next = event.target.value
            setDraft(next)
            if (isHex(next)) onChange(next.toLowerCase())
          }}
          onBlur={() => setDraft(null)}
          maxLength={7}
          spellCheck={false}
          dir="ltr"
          className="input font-mono text-sm"
          aria-label={`${label} (hex)`}
          aria-invalid={draft !== null && !isHex(draft)}
        />
      </div>
    </Field>
  )
}

function ColorPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation()
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value))
  const area = useRef<HTMLDivElement>(null)

  // Greys carry no hue, so the picked hue lives here and not in the hex value.
  const commit = (next: Hsv) => {
    setHsv(next)
    onChange(hsvToHex(next))
  }
  const pick = (event: PointerEvent) => {
    const box = area.current?.getBoundingClientRect()
    if (!box) return
    const unit = (n: number) => Math.min(1, Math.max(0, n))
    commit({ ...hsv, s: unit((event.clientX - box.left) / box.width), v: unit(1 - (event.clientY - box.top) / box.height) })
  }
  const nudge = (event: KeyboardEvent) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
    if (!move) return
    event.preventDefault()
    const size = event.shiftKey ? 0.1 : 0.02
    const step = (from: number, by = 0) => Math.min(1, Math.max(0, from + by * size))
    commit({ ...hsv, s: step(hsv.s, move[0]), v: step(hsv.v, move[1]) })
  }

  return (
    <>
      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label={t('toolUi.shade')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.v * 100)}
        aria-valuetext={value}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => event.buttons > 0 && pick(event)}
        onKeyDown={nudge}
        className="shade-area relative h-36 cursor-crosshair touch-none rounded-control outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-600"
        style={{ backgroundColor: hsvToHex({ h: hsv.h, s: 1, v: 1 }) }}
      >
        <span className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white outline-1 outline-black/50" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value }} />
      </div>
      <Slider hue label={t('toolUi.hue')} min={0} max={359} value={Math.round(hsv.h)} onChange={(h) => commit({ ...hsv, h })} />
      <div className="grid grid-cols-8 gap-1.5">
        {swatches.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={color}
            aria-pressed={color === value}
            onClick={() => commit(hexToHsv(color))}
            className="aspect-square cursor-pointer rounded-[6px] border border-ink/20 outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-brand-600"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </>
  )
}
