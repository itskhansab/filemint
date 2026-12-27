import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { LucideIcon } from 'lucide-react'
import { usePdfDocument } from '../../lib/usePdfDocument'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { ProgressBar } from '../ui/ProgressBar'
import { ResultCard, type ResultFile } from '../ui/ResultCard'
import { LocalNote, Workbench, WorkbenchSection } from '../ui/Workbench'
import { PdfSource } from './PdfSource'

/** The shell of a tool that takes one PDF, shows settings, and gives one PDF back. */
export function PdfTool({
  icon: Icon,
  suffix,
  ready = true,
  settings,
  make,
}: {
  icon: LucideIcon
  suffix: string
  ready?: boolean
  /** Call `changed` whenever a setting changes, so an old result is not mistaken for the new one. */
  settings: (file: File, pageCount: number, changed: () => void) => ReactNode
  make: (data: ArrayBuffer, pageCount: number) => Promise<Blob>
}) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ResultFile | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const { pageCount, loading, encrypted, error } = usePdfDocument(file)
  const process = useProcess()

  const choose = (next: File | null) => {
    setFile(next)
    setResult(null)
    setRejected([])
    process.reset()
  }
  const run = async () => {
    if (!file || !pageCount) return
    await process.run(async (report) => {
      report(20, t('toolUi.building'))
      const blob = await make(await file.arrayBuffer(), pageCount)
      setResult({ blob, filename: `${stripExtension(file.name)}-${suffix}.pdf` })
    })
  }

  return (
    <Workbench>
      <WorkbenchSection title={t('common.chooseFile')} icon={<Icon className="size-4 text-brand-500" aria-hidden="true" />}>
        <PdfSource file={file} onFile={choose} pageCount={pageCount} loading={loading} error={error || undefined} onRejected={setRejected} />
        {encrypted && <Alert variant="warning" className="mt-3">{t('toolUi.encryptedPdf')}</Alert>}
        {rejected.length > 0 && <Alert variant="error" className="mt-3">{rejected.join(' ')}</Alert>}
      </WorkbenchSection>
      {file && pageCount && (
        <div className="mt-5">
          <div className="border-t border-line pt-5">{settings(file, pageCount, () => setResult(null))}</div>
          {process.error && <Alert variant="error" className="mt-4">{process.error}</Alert>}
          {process.status === 'working' && <ProgressBar value={process.progress} label={process.message} className="mt-4" />}
          {result ? (
            <ResultCard result={result} onReset={() => choose(null)} className="mt-5" />
          ) : (
            <div className="mt-5 flex justify-end border-t border-line pt-4">
              <Button variant="accent" size="lg" onClick={() => void run()} disabled={!ready} loading={process.status === 'working'}>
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
