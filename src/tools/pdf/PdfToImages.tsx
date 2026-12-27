import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Images } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote } from '../../components/ui/Workbench'
import { Slider } from '../../components/ui/Controls'
import { PdfSource } from '../../components/tools/PdfSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { Field, Segmented } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { MultiResultCard, type ResultFile } from '../../components/ui/ResultCard'
import { pdfToImages } from '../../lib/pdf'
import { usePdfDocument } from '../../lib/usePdfDocument'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'

export default function PdfToImages() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [scale, setScale] = useState<'1' | '1.5' | '2' | '4.1667'>('1.5')
  const [quality, setQuality] = useState(0.9)
  const [results, setResults] = useState<ResultFile[]>([])
  const [rejected, setRejected] = useState<string[]>([])
  const { pageCount, loading, encrypted, error: readError } = usePdfDocument(file)
  const process = useProcess()

  const reset = () => {
    setFile(null)
    setResults([])
    setRejected([])
    process.reset()
  }

  const run = async () => {
    if (!file) return
    setResults([])
    await process.run(async (report) => {
      const buffer = await file.arrayBuffer()
      report(3, t('toolUi.rasterizing'))
      const outputs = await pdfToImages(
        buffer,
        { format, scale: Number(scale), quality },
        (fraction, message) => report(3 + fraction * 93, message),
      )
      setResults(outputs)
    })
  }

  return (
    <Workbench>
      <WorkbenchSection title={t('common.chooseFile')} icon={<Images className="size-4 text-brand-500" aria-hidden="true" />}>
        <PdfSource
          file={file}
          onFile={(next) => {
            setFile(next)
            setResults([])
            process.reset()
          }}
          pageCount={pageCount}
          loading={loading}
          error={readError || undefined}
          onRejected={setRejected}
        />
        {encrypted && <Alert variant="warning" className="mt-3">{t('toolUi.encryptedPdf')} Use Unlock PDF first.</Alert>}
        {rejected.length > 0 && <Alert variant="error" className="mt-3">{rejected.join(', ')}</Alert>}
      </WorkbenchSection>

      {file && (
        <div className="mt-5">
          <div className="border-t border-line pt-4 grid gap-4 sm:grid-cols-3">
            <Field label={t('toolUi.outputFormat')}>
              <Segmented
                value={format}
                onChange={setFormat}
                label={t('toolUi.outputFormat')}
                options={[
                  { value: 'png', label: 'PNG' },
                  { value: 'jpeg', label: 'JPG' },
                ]}
              />
            </Field>
            <Field label={t('toolUi.resolution')}>
              <Segmented
                value={scale}
                onChange={setScale}
                label={t('toolUi.resolution')}
                options={[
                  { value: '1', label: '72 DPI' },
                  { value: '1.5', label: '108 DPI' },
                  { value: '2', label: '144 DPI' },
                  { value: '4.1667', label: '300 DPI' },
                ]}
              />
            </Field>
            {format === 'jpeg' ? (
              <Field label={`${t('common.quality')} · ${Math.round(quality * 100)}%`}>
                <Slider min={0.5} max={1} step={0.05} value={quality} onChange={setQuality} />
              </Field>
            ) : (
              <div className="flex items-end pb-1 text-sm text-muted ">PNG is lossless · larger files</div>
            )}
          </div>
          <p className="mt-2 text-sm text-muted ">{t('toolUi.pdfToImagesNote')}</p>

          {process.error && <Alert variant="error" className="mt-4">{process.error}</Alert>}
          {process.status === 'working' && (
            <ProgressBar value={process.progress} label={process.message || t('toolUi.rasterizing')} className="mt-4" />
          )}

          {results.length ? (
            <MultiResultCard
              results={results}
              zipName={`${stripExtension(file.name)}-images.zip`}
              onReset={reset}
              preview={results.length === 1}
              className="mt-4"
            />
          ) : (
            <div className="border-t border-line pt-4 mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted ">
                {pageCount ? `${pageCount} ${t('common.pages').toLowerCase()}` : ''} · {format.toUpperCase()} · {Math.round(Number(scale) * 72)} DPI
              </p>
              <Button
                variant="accent"
                size="lg"
                onClick={() => void run()}
                loading={process.status === 'working'}
              >
                {t('common.process')}
              </Button>
            </div>
          )}
          <LocalNote />
        </div>
      )}
    </Workbench>
  )
}
