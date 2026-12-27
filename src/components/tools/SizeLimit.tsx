import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Field, Segmented } from '../ui/Field'

const sizes = [50, 100, 200, 500, 1000, 2000]
const label = (kb: number) => (kb < 1000 ? `${kb} KB` : `${kb / 1000} MB`)

/** Compress by quality, or until the file fits a limit. One KB counts as 1000 bytes, so the result passes forms that count either way. */
export function SizeLimit({ value, onChange }: { value: number | null; onChange: (bytes: number | null) => void }) {
  const { t } = useTranslation()
  const [kb, setKb] = useState('200')
  const set = (next: string) => {
    setKb(next)
    const number = Number(next)
    if (number >= 5) onChange(Math.round(number * 1000))
  }
  return (
    <>
      <Field label={t('toolUi.compressBy')}>
        <Segmented
          value={value === null ? 'quality' : 'size'}
          onChange={(mode) => (mode === 'size' ? set(Number(kb) >= 5 ? kb : '200') : onChange(null))}
          label={t('toolUi.compressBy')}
          options={[
            { value: 'quality', label: t('common.quality') },
            { value: 'size', label: t('toolUi.fileSize') },
          ]}
        />
      </Field>
      {value !== null && (
        <Field label={t('toolUi.maxKb')} htmlFor="size-limit" hint={t('toolUi.maxKbHint')}>
          <input id="size-limit" type="number" inputMode="numeric" min={5} value={kb} onChange={(event) => set(event.target.value)} className="input font-mono text-sm" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={Number(kb) === size}
                onClick={() => set(String(size))}
                className="min-h-10 rounded-control border border-line px-3 text-sm font-semibold tabular-nums transition-colors hover:border-ink aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                <bdi dir="ltr">{label(size)}</bdi>
              </button>
            ))}
          </div>
        </Field>
      )}
    </>
  )
}
