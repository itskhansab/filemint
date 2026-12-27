import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Gauge, Minimize2 } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote } from '../../components/ui/Workbench'
import { PdfSource } from '../../components/tools/PdfSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { SizeLimit } from '../../components/tools/SizeLimit'
import { Field, Segmented, Toggle } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ResultCard } from '../../components/ui/ResultCard'
import { compressPdf, type CompressPreset } from '../../lib/pdf'
import { usePdfDocument } from '../../lib/usePdfDocument'
import { useProcess } from '../../lib/useProcess'
import { formatBytes, stripExtension } from '../../lib/utils'

export default function CompressPdf() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [preset, setPreset] = useState<CompressPreset>('balanced')
  const [keepText, setKeepText] = useState(true)
  /** Largest allowed file in bytes, or null to go by quality. */
  const [limit, setLimit] = useState<number | null>(null)
  const [result, setResult] = useState<{ blob: Blob; filename: string; smaller: boolean; fits: boolean } | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const { pageCount, loading, encrypted, error: readError } = usePdfDocument(file)
  const process = useProcess()

  const reset = () => {
    setFile(null)
    setResult(null)
    setRejected([])
    process.reset()
  }

  const run = async () => {
    if (!file) return
    setResult(null)
    await process.run(async (report) => {
      const buffer = await file.arrayBuffer()
      report(3, t('common.processing'))
      const made = await compressPdf(buffer, limit === null ? { keepText, preset } : { keepText, limit }, (fraction, message) => report(3 + fraction * 92, message))
      setResult({ ...made, filename: `${stripExtension(file.name)}-compressed.pdf` })
    })
  }

  return (
    <Workbench>
      <WorkbenchSection title={t('common.chooseFile')} icon={<Minimize2 className="size-4 text-brand-500" aria-hidden="true" />}>
        <PdfSource
          file={file}
          onFile={(next) => {
            setFile(next)
            setResult(null)
            process.reset()
          }}
          pageCount={pageCount}
          loading={loading}
          error={readError || undefined}
          onRejected={setRejected}
        />
        {encrypted && <Alert variant="warning" className="mt-3">{t('toolUi.encryptedPdf')} Use Unlock PDF first.</Alert>}
        {rejected.length > 0 && <Alert variant="error" className="mt-3">{rejected.join(' ')}</Alert>}
      </WorkbenchSection>

      {file && (
        <div className="mt-5">
          <div className="border-t border-line pt-4">
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div className="space-y-4">
                <SizeLimit
                  value={limit}
                  onChange={(next) => {
                    setLimit(next)
                    setResult(null)
                  }}
                />
                {limit === null && (
                  <Field label={t('toolUi.howSmall')} hint={t('toolUi.qualityHint')}>
                    <Segmented
                      value={preset}
                      onChange={(next) => {
                        setPreset(next)
                        setResult(null)
                      }}
                      label={t('toolUi.howSmall')}
                      options={[
                        { value: 'strong', label: t('toolUi.strong') },
                        { value: 'balanced', label: t('toolUi.balanced') },
                        { value: 'light', label: t('toolUi.light') },
                      ]}
                    />
                  </Field>
                )}
              </div>
              <Toggle
                checked={keepText}
                onChange={(next) => {
                  setKeepText(next)
                  setResult(null)
                }}
                label={t('toolUi.keepText')}
                hint={t(keepText ? 'toolUi.keepTextOn' : 'toolUi.keepTextOff')}
              />
            </div>
          </div>

          {process.error && <Alert variant="error" className="mt-4">{process.error}</Alert>}
          {process.status === 'working' && (
            <ProgressBar value={process.progress} label={process.message || t('common.processing')} className="mt-4" />
          )}

          {result ? (
            <>
              {(!result.fits || !result.smaller) && (
                <Alert variant="warning" className="mt-4">
                  {t(!result.fits ? 'toolUi.limitMissed' : limit === null ? 'toolUi.alreadySmall' : 'toolUi.alreadyFits')}{keepText && (!result.fits || limit === null) && ` ${t('toolUi.tryWithoutText')}`}
                </Alert>
              )}
              <ResultCard result={result} originalSize={file.size} onReset={reset} className="mt-4" />
            </>
          ) : (
            <div className="border-t border-line pt-4 mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-muted ">
                <Gauge className="size-3.5" aria-hidden="true" /> {t('common.originalSize')}: {formatBytes(file.size)}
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
