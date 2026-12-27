import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Hash } from 'lucide-react'
import { PdfTool } from '../../components/tools/PdfTool'
import { Select } from '../../components/ui/Controls'
import { Field, Segmented } from '../../components/ui/Field'
import { PagePicture, usePdf } from '../../components/ui/PageGrid'
import { addPageNumbers, numberText, type NumberSpot, type NumberStyle } from '../../lib/stamp'
import { cn } from '../../lib/utils'

const spots: NumberSpot[] = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']

export default function AddPageNumbers() {
  const { t } = useTranslation()
  const [spot, setSpot] = useState<NumberSpot>('bottom-center')
  const [style, setStyle] = useState<NumberStyle>('plain')
  const [start, setStart] = useState(1)
  const [from, setFrom] = useState(1)
  const [size, setSize] = useState<'9' | '11' | '14'>('11')
  return (
    <PdfTool
      icon={Hash}
      suffix="numbered"
      make={(data, pages) => addPageNumbers(data, { spot, style, start, from: Math.min(from, pages), size: Number(size) })}
      settings={(file, pages, changed) => {
        const first = Math.min(from, pages)
        const number = (value: string, max: number) => Math.max(1, Math.min(max, Math.round(Number(value)) || 1))
        return (
          <div className="grid gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]" onChange={changed} onClick={changed}>
            <SpotPicker file={file} page={first} spot={spot} onSpot={setSpot} text={numberText(style, start, start + pages - first)} />
            <div className="space-y-5">
              <Field label={t('toolUi.numberStyle')}>
                <Segmented
                  value={style}
                  onChange={setStyle}
                  label={t('toolUi.numberStyle')}
                  options={(['plain', 'total', 'dash'] as const).map((value) => ({ value, label: numberText(value, 1, 9) }))}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t('toolUi.firstPage')} htmlFor="first-page">
                  <input id="first-page" type="number" min={1} max={pages} value={from} onChange={(event) => setFrom(number(event.target.value, pages))} className="input" />
                </Field>
                <Field label={t('toolUi.startAt')} htmlFor="start-at">
                  <input id="start-at" type="number" min={1} max={99999} value={start} onChange={(event) => setStart(number(event.target.value, 99999))} className="input" />
                </Field>
              </div>
              <Field label={t('toolUi.textSize')}>
                <Select value={size} onChange={setSize} options={(['9', '11', '14'] as const).map((value) => ({ value, label: `\u2066${value} pt\u2069` }))} />
              </Field>
            </div>
          </div>
        )
      }}
    />
  )
}

/** The page itself is the control: six places to press, with the number shown where it will be printed. */
function SpotPicker({ file, page, spot, onSpot, text }: { file: File; page: number; spot: NumberSpot; onSpot: (spot: NumberSpot) => void; text: string }) {
  const { t } = useTranslation()
  const pdf = usePdf(file)
  return (
    <Field label={t('toolUi.position')}>
      <div dir="ltr" className="relative aspect-[210/297] w-full overflow-hidden rounded-control bg-soft outline outline-line">
        <PagePicture pdf={pdf} page={page} width={520} />
        <div className="absolute inset-0 grid grid-cols-3 content-between p-2">
          {spots.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={spot === value}
              aria-label={t(`toolUi.spot.${value}`)}
              onClick={() => onSpot(value)}
              className={cn('m-1 h-11 min-w-0 truncate rounded-control border text-sm font-semibold tabular-nums transition-colors', spot === value ? 'border-primary bg-primary text-primary-foreground' : 'border-dashed border-ink/35 bg-canvas/80 hover:border-ink')}
            >
              {spot === value ? text : ''}
            </button>
          ))}
        </div>
      </div>
    </Field>
  )
}
