import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowDownUp } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote, SettingsCard, PreviewFrame } from '../../components/ui/Workbench'
import { ColorField, Slider } from '../../components/ui/Controls'
import { ImagesSource, ImageRejected } from '../../components/tools/ImageSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { Field, Segmented } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ImageResults, type ResultFile } from '../../components/ui/ResultCard'
import {
  extensionForFormat,
  guessImageFormat,
  eachImage,
  renderImageToBlob,
  type ImageOutputFormat,
} from '../../lib/image'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'

export default function WebpConverter() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<File[]>([])
  const file = files[0] ?? null
  const [format, setFormat] = useState<ImageOutputFormat>('webp')
  const [quality, setQuality] = useState(0.85)
  const [background, setBackground] = useState('#ffffff')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [results, setResults] = useState<ResultFile[] | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      return
    }
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const { blob } = await renderImageToBlob(file, { format, quality, background })
        if (cancelled) return
        const url = URL.createObjectURL(blob)
        setPreviewUrl((current) => {
          if (current) URL.revokeObjectURL(current)
          return url
        })
      } catch {
        if (!cancelled) setPreviewUrl(null)
      }
    }, 280)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [file, format, quality, background])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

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
          const { blob } = await renderImageToBlob(each, { format, quality, background })
          return { blob, filename: `${stripExtension(each.name)}.${extensionForFormat(format)}` }
        }),
      )
    })
  }

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <WorkbenchSection title={t('common.chooseFile')} icon={<ArrowDownUp className="size-4 text-brand-500" aria-hidden="true" />}>
          <ImagesSource
            files={files}
            onFiles={(next) => {
              setFiles(next)
              setResults(null)
              setRejected([])
              if (next[0] && next[0] !== file) setFormat(guessImageFormat(next[0]) === 'webp' ? 'jpeg' : 'webp')
              process.reset()
            }}
            onRejected={setRejected}
          />
          <ImageRejected messages={rejected} />

          {file && (
            <PreviewFrame className="mt-4 min-h-64">
              {previewUrl ? (
                <img src={previewUrl} alt={t('common.preview')} className="max-h-80 rounded-lg object-contain" />
              ) : (
                <span className="size-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
              )}
            </PreviewFrame>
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
                    { value: 'webp', label: 'WebP' },
                    { value: 'jpeg', label: 'JPG' },
                    { value: 'png', label: 'PNG' },
                  ]}
                />
              </Field>
              <Field label={`${t('common.quality')} · ${Math.round(quality * 100)}%`} hint={t('toolUi.qualityHint')}>
                <Slider min={0.4} max={1} step={0.05} value={quality} onChange={(next) => {
                    setQuality(next)
                    setResults(null)
                  }} disabled={format === 'png'} />
              </Field>
              {format === 'jpeg' && (
                <ColorField label={t('toolUi.background')} value={background} onChange={setBackground} />
              )}
              <p className="border-t border-line pt-4 text-sm leading-relaxed text-muted ">
                WebP usually produces the smallest file while keeping transparency and good quality. All modern browsers can decode it.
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
                {t('toolUi.outputFormat')}: {format.toUpperCase()} · quality {Math.round(quality * 100)}%
              </p>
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
