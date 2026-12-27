import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageDown } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote, SettingsCard, PreviewFrame } from '../../components/ui/Workbench'
import { Slider } from '../../components/ui/Controls'
import { SizeLimit } from '../../components/tools/SizeLimit'
import { ImagesSource, ImageRejected } from '../../components/tools/ImageSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { Field, Segmented } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ImageResults, type ResultFile } from '../../components/ui/ResultCard'
import { eachImage, extensionForFormat, fitImageToSize, sourceSize, guessImageFormat, renderImageToBlob, type ImageOutputFormat } from '../../lib/image'
import { useProcess } from '../../lib/useProcess'
import { formatBytes, stripExtension } from '../../lib/utils'

export default function ImageCompressor() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<File[]>([])
  const file = files[0] ?? null
  const [quality, setQuality] = useState(0.72)
  /** Largest allowed file in bytes, or null to go by quality. */
  const [limit, setLimit] = useState<number | null>(null)
  const [missed, setMissed] = useState(0)
  const [format, setFormat] = useState<ImageOutputFormat>('jpeg')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewSize, setPreviewSize] = useState<number | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [results, setResults] = useState<ResultFile[] | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      setPreviewSize(null)
      return
    }
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setPreviewing(true)
      try {
        const { blob } = limit ? await fitImageToSize(file, format, limit) : await renderImageToBlob(file, { format, quality })
        if (cancelled) return
        const url = URL.createObjectURL(blob)
        setPreviewUrl((current) => {
          if (current) URL.revokeObjectURL(current)
          return url
        })
        setPreviewSize(blob.size)
      } catch {
        if (!cancelled) {
          setPreviewUrl(null)
          setPreviewSize(null)
        }
      } finally {
        if (!cancelled) setPreviewing(false)
      }
    }, 320)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [file, format, quality, limit])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const reset = () => {
    setFiles([])
    setResults(null)
    setRejected([])
    setQuality(0.72)
    setFormat('jpeg')
    process.reset()
  }

  const run = async () => {
    if (!file) return
    setResults(null)
    await process.run(async (report) => {
      let missed = 0
      const made = await eachImage(files, report, t('common.processing'), async (each) => {
        const { blob, fits } = limit ? await fitImageToSize(each, format, limit) : { ...(await renderImageToBlob(each, { format, quality })), fits: true }
        if (!fits) missed += 1
        // Saving again can make an already small file larger. Then the original is the better answer.
        const keep = guessImageFormat(each) === format && blob.size >= each.size && (!limit || each.size <= limit)
        return { blob: keep ? each : blob, filename: `${stripExtension(each.name)}-compressed.${extensionForFormat(format)}` }
      })
      setMissed(missed)
      setResults(made)
    })
  }

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <WorkbenchSection title={t('common.chooseFile')} icon={<ImageDown className="size-4 text-brand-500" aria-hidden="true" />}>
          <ImagesSource
            files={files}
            onFiles={(next) => {
              setFiles(next)
              setResults(null)
              setRejected([])
              if (next[0] && next[0] !== file) setFormat(guessImageFormat(next[0]))
              process.reset()
            }}
            onRejected={setRejected}
          />
          <ImageRejected messages={rejected} />

          {file && (
            <>
              <PreviewFrame className="mt-4 min-h-64">
                {previewUrl ? (
                  <img src={previewUrl} alt={t('common.preview')} className="max-h-80 rounded-lg object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-sm font-semibold text-muted ">
                    <span className="size-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                    {previewing ? t('common.processing') : t('common.preview')}
                  </div>
                )}
              </PreviewFrame>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="border-t border-line pt-4">
                  <p className="text-sm font-semibold text-muted ">{t('common.originalSize')}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink dark:text-white">{formatBytes(sourceSize(file))}</p>
                </div>
                <div className="border-t border-line pt-4">
                  <p className="text-sm font-semibold text-muted ">{t('common.newSize')}</p>
                  <p className="mt-0.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {previewSize ? formatBytes(previewSize) : previewing ? '…' : 'n/a'}
                  </p>
                </div>
              </div>
            </>
          )}
          <LocalNote />
        </WorkbenchSection>

        <div>
          <SettingsCard>
            <div className="space-y-4">
              <Field label={t('toolUi.outputFormat')}>
                <Segmented
                  value={format}
                  onChange={(value) => {
                    setFormat(value)
                    setResults(null)
                  }}
                  label={t('toolUi.outputFormat')}
                  options={[
                    { value: 'jpeg', label: 'JPG' },
                    { value: 'webp', label: 'WebP' },
                    { value: 'png', label: 'PNG' },
                  ]}
                />
              </Field>
              <SizeLimit
                value={limit}
                onChange={(next) => {
                  setLimit(next)
                  setResults(null)
                }}
              />
              {limit === null && (
                <Field label={`${t('common.quality')} · ${Math.round(quality * 100)}%`} hint={t('toolUi.qualityHint')}>
                  <Slider min={0.15} max={0.95} step={0.05} value={quality} onChange={(next) => {
                      setQuality(next)
                      setResults(null)
                    }} disabled={format === 'png'} />
                </Field>
              )}
              {format === 'png' && limit === null && (
                <p className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 text-sm leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/[0.06] dark:text-amber-200">
                  {t('toolUi.pngNote')}
                </p>
              )}
            </div>
          </SettingsCard>
          {process.error && <Alert variant="error" className="mt-3">{process.error}</Alert>}
          {process.status === 'working' && <ProgressBar value={process.progress} label={process.message} className="mt-3" />}
        </div>
      </div>

      {file && (
        <div className="mt-5">
          {results && missed > 0 && <Alert variant="warning" className="mb-4">{t('toolUi.limitMissedImage')}</Alert>}
          {results ? (
            <ImageResults results={results} files={files} onReset={reset} />
          ) : (
            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted ">{t('toolUi.imageNote')}</p>
              <Button variant="accent" size="lg" onClick={() => void run()} loading={process.status === 'working'}>
                {t('common.process')}
              </Button>
            </div>
          )}
        </div>
      )}
    </Workbench>
  )
}
