import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link2, Link2Off, Maximize2 } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote, SettingsCard, PreviewFrame } from '../../components/ui/Workbench'
import { Checkbox } from '../../components/ui/Controls'
import { ImagesSource, ImageRejected } from '../../components/tools/ImageSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { Field, Segmented, Stat } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ImageResults, type ResultFile } from '../../components/ui/ResultCard'
import {
  extensionForFormat,
  getImageDimensions,
  guessImageFormat,
  eachImage,
  renderImageToBlob,
} from '../../lib/image'
import { useProcess } from '../../lib/useProcess'
import { formatBytes, stripExtension } from '../../lib/utils'

export default function ImageResizer() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<File[]>([])
  const file = files[0] ?? null
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null)
  const [width, setWidth] = useState(1920)
  const [height, setHeight] = useState(1080)
  const [lockAspect, setLockAspect] = useState(true)
  const [results, setResults] = useState<ResultFile[] | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  useEffect(() => {
    if (!file) {
      setNatural(null)
      return
    }
    let cancelled = false
    void getImageDimensions(file)
      .then((dimensions) => {
        if (cancelled) return
        setNatural(dimensions)
        setWidth(dimensions.width)
        setHeight(dimensions.height)
      })
      .catch(() => setRejected([t('common.invalidFile')]))
    return () => {
      cancelled = true
    }
  }, [file, t])

  const ratio = natural ? natural.width / natural.height : 1

  const changeWidth = (next: number) => {
    const value = Math.max(1, Math.min(12000, Math.round(next) || 1))
    setWidth(value)
    if (lockAspect) setHeight(Math.max(1, Math.round(value / ratio)))
    setResults(null)
  }

  const changeHeight = (next: number) => {
    const value = Math.max(1, Math.min(12000, Math.round(next) || 1))
    setHeight(value)
    if (lockAspect) setWidth(Math.max(1, Math.round(value * ratio)))
    setResults(null)
  }

  const applyScale = (percent: number) => {
    if (!natural) return
    const nextWidth = Math.max(1, Math.round((natural.width * percent) / 100))
    setWidth(nextWidth)
    setHeight(Math.max(1, Math.round(nextWidth / ratio)))
    setResults(null)
  }

  const outputFormat = useMemo(() => (file ? guessImageFormat(file) : 'jpeg'), [file])
  const scalePercent = natural ? Math.round((width / natural.width) * 100) : 100

  const reset = () => {
    setFiles([])
    setResults(null)
    setRejected([])
    process.reset()
  }

  const run = async () => {
    if (!file) return
    setResults(null)
    await process.run(async (report) => {
      setResults(
        await eachImage(files, report, t('common.processing'), async (each) => {
          const size = files.length > 1 && lockAspect ? await getImageDimensions(each) : null
          // Every picture gets the same width. Its height follows its own shape.
          const tall = size ? Math.max(1, Math.round((width * size.height) / size.width)) : height
          const format = guessImageFormat(each)
          const { blob } = await renderImageToBlob(each, { width, height: tall, format, quality: 0.92 })
          return { blob, filename: `${stripExtension(each.name)}-${width}x${tall}.${extensionForFormat(format)}` }
        }),
      )
    })
  }

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
        <WorkbenchSection title={t('common.chooseFile')} icon={<Maximize2 className="size-4 text-brand-500" aria-hidden="true" />}>
          <ImagesSource
            files={files}
            onFiles={(next) => {
              setFiles(next)
              setResults(null)
              setRejected([])
              process.reset()
            }}
            onRejected={setRejected}
          />
          <ImageRejected messages={rejected} />

          {file && (
            <>
              <PreviewFrame className="mt-4 min-h-56">
                <div className="flex flex-col items-center gap-2 text-center">
                  <Maximize2 className="size-8 text-brand-400" aria-hidden="true" />
                  <p className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-white">
                    <bdi dir="ltr">{width} × {height} px</bdi>
                  </p>
                  <p className="text-sm text-muted ">
                    {natural ? `\u2066${natural.width} × ${natural.height} px\u2069 ${t('toolUi.original').toLowerCase()}` : t('common.loading')}
                  </p>
                </div>
              </PreviewFrame>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label={t('common.width')} value={`${width}px`} className="px-3 py-2.5" />
                <Stat label={t('common.height')} value={`${height}px`} className="px-3 py-2.5" />
                <Stat label={t('toolUi.estimate')} value={`${scalePercent}%`} className="px-3 py-2.5" />
                <Stat label={t('common.originalSize')} value={formatBytes(file.size)} className="px-3 py-2.5" />
              </div>
            </>
          )}
          <LocalNote />
        </WorkbenchSection>

        <div>
          <SettingsCard title={t('common.settings')}>
            <div className="space-y-4">
              <div className="flex items-end gap-2">
                <Field label={t('toolUi.targetWidth')} className="flex-1">
                  <input
                    type="number"
                    min={1}
                    max={12000}
                    value={width}
                    onChange={(event) => changeWidth(Number(event.target.value))}
                    className="input font-mono text-sm"
                    disabled={!file}
                    aria-label={t('toolUi.targetWidth')}
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => setLockAspect((value) => !value)}
                  aria-pressed={lockAspect}
                  className={`mb-0.5 grid size-11 shrink-0 place-items-center rounded-xl border transition-colors ${
                    lockAspect
                      ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-400/40 dark:bg-brand-500/10 dark:text-brand-300'
                      : 'border-line bg-white text-muted dark:border-white/10 dark:bg-white/[0.05] '
                  }`}
                  data-tip={t('toolUi.keepAspect')}
                  aria-label={t('toolUi.keepAspect')}
                >
                  {lockAspect ? <Link2 className="size-4" /> : <Link2Off className="size-4" />}
                </button>
                <Field label={t('toolUi.targetHeight')} className="flex-1">
                  <input
                    type="number"
                    min={1}
                    max={12000}
                    value={height}
                    onChange={(event) => changeHeight(Number(event.target.value))}
                    className="input font-mono text-sm"
                    disabled={!file}
                    aria-label={t('toolUi.targetHeight')}
                  />
                </Field>
              </div>

              <Field label="Quick scale">
                <Segmented
                  value={String(scalePercent)}
                  onChange={(value) => applyScale(Number(value))}
                  label="Quick scale"
                  options={[
                    { value: '25', label: '25%' },
                    { value: '50', label: '50%' },
                    { value: '75', label: '75%' },
                    { value: '100', label: '100%' },
                  ]}
                />
              </Field>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-soft dark:text-white/60">
                <Checkbox checked={lockAspect} onChange={setLockAspect} />
                {t('toolUi.keepAspect')}
              </label>

              <p className="border-t border-line pt-4 text-sm leading-relaxed text-muted ">
                Output stays {outputFormat.toUpperCase()}. Very large dimensions need more memory on mobile devices.
              </p>
            </div>
          </SettingsCard>
          {process.error && <Alert variant="error" className="mt-3">{process.error}</Alert>}
          {process.status === 'working' && <ProgressBar value={process.progress} label={process.message} className="mt-3" />}
        </div>
      </div>

      {file && (
        <div className="mt-5">
          {results ? (
            <ImageResults results={results} files={files} onReset={reset} />
          ) : (
            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted ">
                <bdi dir="ltr">{width} × {height} px</bdi> · {outputFormat.toUpperCase()}
              </p>
              <Button
                variant="accent"
                size="lg"
                onClick={() => void run()}
                loading={process.status === 'working'}
                disabled={!natural}
              >
                {t('common.process')}
              </Button>
            </div>
          )}
        </div>
      )}
    </Workbench>
  )
}
