import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, PenLine } from 'lucide-react'
import { PdfTool } from '../../components/tools/PdfTool'
import { Slider } from '../../components/ui/Controls'
import { Field, Segmented, Toggle } from '../../components/ui/Field'
import { PageStage } from '../../components/ui/PageStage'
import { loadImageBitmap } from '../../lib/image'
import { addSignature, drawWords, trimInk, type SignSpot } from '../../lib/stamp'
import { clamp } from '../../lib/utils'

type Way = 'draw' | 'type' | 'image'
const INK = '#14213d'

export default function SignPdf() {
  const { t } = useTranslation()
  const [way, setWay] = useState<Way>('draw')
  const [ink, setInk] = useState<HTMLCanvasElement | null>(null)
  const [spot, setSpot] = useState<SignSpot>({ left: 0.56, top: 0.78, width: 0.3 })
  const [page, setPage] = useState(1)
  const [everyPage, setEveryPage] = useState(false)
  return (
    <PdfTool
      icon={PenLine}
      suffix="signed"
      ready={ink !== null}
      make={(data, pages) => {
        if (!ink) throw new Error(t('toolUi.signFirst'))
        return addSignature(data, { ink, spot, pages: everyPage ? Array.from({ length: pages }, (_, index) => index + 1) : [Math.min(page, pages)] })
      }}
      settings={(file, pages, changed) => {
        const shown = Math.min(page, pages)
        const update = <T,>(set: (value: T) => void) => (value: T) => {
          set(value)
          changed()
        }
        return (
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-5 md:order-2">
              <Field label={t('toolUi.signature')}>
                <Segmented
                  value={way}
                  onChange={(next) => {
                    setWay(next)
                    update(setInk)(null)
                  }}
                  label={t('toolUi.signature')}
                  options={(['draw', 'type', 'image'] as const).map((value) => ({ value, label: t(`toolUi.sign.${value}`) }))}
                />
              </Field>
              {way === 'draw' && <DrawPad onInk={update(setInk)} />}
              {way === 'type' && <TypedName onInk={update(setInk)} />}
              {way === 'image' && <PickedImage onInk={update(setInk)} />}
              <Field label={`${t('common.width')} · ${Math.round(spot.width * 100)}%`}>
                <Slider min={0.08} max={0.8} step={0.01} value={spot.width} onChange={(width) => update(setSpot)({ ...spot, width, left: Math.min(spot.left, 1 - width) })} />
              </Field>
              {pages > 1 && <Toggle checked={everyPage} onChange={update(setEveryPage)} label={t('toolUi.everyPageSign')} />}
              <p className="text-sm leading-relaxed text-muted">{t('toolUi.signNote')}</p>
            </div>
            <div>
              <SignStage file={file} page={shown} ink={ink} spot={spot} onSpot={update(setSpot)} />
              {pages > 1 && (
                <div className="mt-3 flex items-center justify-center gap-3 text-sm font-semibold tabular-nums" dir="ltr">
                  <button type="button" disabled={shown === 1} onClick={() => update(setPage)(shown - 1)} aria-label={t('common.previous')} className="grid size-11 place-items-center rounded-control hover:bg-ink/5 disabled:opacity-30">
                    <ChevronLeft className="size-5" />
                  </button>
                  {shown} / {pages}
                  <button type="button" disabled={shown === pages} onClick={() => update(setPage)(shown + 1)} aria-label={t('common.next')} className="grid size-11 place-items-center rounded-control hover:bg-ink/5 disabled:opacity-30">
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      }}
    />
  )
}

/** Drag the signature on the page, or move it with the arrow keys. */
function SignStage({ file, page, ink, spot, onSpot }: { file: File; page: number; ink: HTMLCanvasElement | null; spot: SignSpot; onSpot: (spot: SignSpot) => void }) {
  const { t } = useTranslation()
  const stage = useRef<HTMLDivElement>(null)
  const grip = useRef({ x: 0, y: 0 })
  const [url, setUrl] = useState('')
  useEffect(() => setUrl(ink?.toDataURL() ?? ''), [ink])

  const move = (left: number, top: number) => {
    const box = stage.current?.getBoundingClientRect()
    if (!box || !ink) return
    const tall = (spot.width * box.width * ink.height) / ink.width / box.height
    onSpot({ ...spot, left: clamp(left, 0, 1 - spot.width), top: clamp(top, 0, Math.max(0, 1 - tall)) })
  }
  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    const box = stage.current?.getBoundingClientRect()
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    move((event.clientX - box.left) / box.width - grip.current.x, (event.clientY - box.top) / box.height - grip.current.y)
  }
  const nudge = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[event.key]
    if (!step) return
    event.preventDefault()
    move(spot.left + step[0], spot.top + step[1])
  }
  return (
    <PageStage file={file} page={page} stageRef={stage}>
      {url && (
        <button
          type="button"
          aria-label={t('toolUi.moveSignature')}
          onPointerDown={(event) => {
            const box = stage.current?.getBoundingClientRect()
            if (!box) return
            event.currentTarget.setPointerCapture(event.pointerId)
            grip.current = { x: (event.clientX - box.left) / box.width - spot.left, y: (event.clientY - box.top) / box.height - spot.top }
          }}
          onPointerMove={drag}
          onKeyDown={nudge}
          className="absolute cursor-grab touch-none outline-2 outline-offset-4 outline-file-image outline-dashed active:cursor-grabbing"
          style={{ left: `${spot.left * 100}%`, top: `${spot.top * 100}%`, width: `${spot.width * 100}%` }}
        >
          <img src={url} alt="" draggable={false} className="block w-full" />
        </button>
      )}
    </PageStage>
  )
}

function DrawPad({ onInk }: { onInk: (ink: HTMLCanvasElement | null) => void }) {
  const { t } = useTranslation()
  const pad = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    return { x: ((event.clientX - box.left) / box.width) * 1200, y: ((event.clientY - box.top) / box.height) * 450 }
  }
  const line = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const context = pad.current?.getContext('2d')
    if (!context) return
    context.strokeStyle = INK
    context.lineWidth = 9
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.stroke()
  }
  const lift = () => {
    if (!last.current) return
    last.current = null
    if (pad.current) onInk(trimInk(pad.current))
  }
  return (
    <div>
      <canvas
        ref={pad}
        width={1200}
        height={450}
        role="img"
        aria-label={t('toolUi.drawHere')}
        data-pad
        className="block aspect-[8/3] w-full cursor-crosshair touch-none rounded-control border border-ink/35 bg-white"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          last.current = point(event)
          line(last.current, last.current)
        }}
        onPointerMove={(event) => {
          if (!last.current) return
          const next = point(event)
          line(last.current, next)
          last.current = next
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
      />
      <div className="mt-1.5 flex items-center justify-between gap-3 text-sm text-muted">
        {t('toolUi.drawHere')}
        <button
          type="button"
          className="min-h-10 font-semibold text-ink underline underline-offset-4"
          onClick={() => {
            pad.current?.getContext('2d')?.clearRect(0, 0, 1200, 450)
            onInk(null)
          }}
        >
          {t('common.clearAll')}
        </button>
      </div>
    </div>
  )
}

function TypedName({ onInk }: { onInk: (ink: HTMLCanvasElement | null) => void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  return (
    <Field label={t('toolUi.yourName')} htmlFor="sign-name">
      <input
        id="sign-name"
        value={name}
        maxLength={60}
        dir="auto"
        autoComplete="off"
        className="input"
        onChange={(event) => {
          setName(event.target.value)
          const text = event.target.value.trim()
          onInk(text ? trimInk(drawWords(text, { color: INK, font: 'italic 160px "Snell Roundhand", "Segoe Script", "Brush Script MT", "Noto Nastaliq Urdu", cursive' })) : null)
        }}
      />
    </Field>
  )
}

function PickedImage({ onInk }: { onInk: (ink: HTMLCanvasElement | null) => void }) {
  const { t } = useTranslation()
  const [error, setError] = useState('')
  const read = async (file: File | undefined) => {
    if (!file) return
    setError('')
    try {
      const bitmap = await loadImageBitmap(file)
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      onInk(canvas)
    } catch {
      setError(t('common.invalidFile'))
    }
  }
  return (
    <div>
      <label className="btn btn-secondary btn-md cursor-pointer focus-within:outline-2 focus-within:outline-offset-2">
        {t('toolUi.browseImage')}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => void read(event.target.files?.[0])} />
      </label>
      <p className="hint mt-1.5">{error || t('toolUi.signImageHint')}</p>
    </div>
  )
}
