import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, ShieldAlert, UnlockKeyhole } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote } from '../../components/ui/Workbench'
import { PdfSource } from '../../components/tools/PdfSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { Field } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ResultCard } from '../../components/ui/ResultCard'
import { unlockPdf } from '../../lib/pdf'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'

export default function UnlockPdf() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [authorized, setAuthorized] = useState(false)
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  const reset = () => {
    setFile(null)
    setPassword('')
    setShow(false)
    setAuthorized(false)
    setResult(null)
    setRejected([])
    process.reset()
  }

  const run = async () => {
    if (!file || !authorized) return
    setResult(null)
    await process.run(async (report) => {
      const buffer = await file.arrayBuffer()
      report(20, 'Removing encryption…')
      const bytes = await unlockPdf(buffer, password)
      report(95, t('common.done'))
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        filename: `${stripExtension(file.name)}-unlocked.pdf`,
      })
    })
  }

  return (
    <Workbench>
      <WorkbenchSection title={t('common.chooseFile')} icon={<UnlockKeyhole className="size-4 text-brand-500" aria-hidden="true" />}>
        <PdfSource
          file={file}
          onFile={(next) => {
            setFile(next)
            setResult(null)
            process.reset()
          }}
          pageCount={null}
          onRejected={setRejected}
        />
        {rejected.length > 0 && <Alert variant="error" className="mt-3">{rejected.join(' ')}</Alert>}
      </WorkbenchSection>

      {file && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="border-t border-line pt-4">
            <Field label={t('toolUi.password')} htmlFor="unlock-password" hint={t('toolUi.unlockNote')}>
              <div className="relative">
                <input
                  id="unlock-password"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input pe-10"
                  autoComplete="current-password"
                  placeholder={t('toolUi.noPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </Field>
            <p className="mt-3 text-sm leading-relaxed text-muted ">
              If the PDF opens without a password but restricts editing or printing, leave this field empty and try again.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-leaf border border-amber-200/70 bg-amber-50/60 p-4 dark:border-amber-500/20 dark:bg-amber-500/[0.06]">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(event) => setAuthorized(event.target.checked)}
              className="mt-0.5 size-4 accent-brand-600"
            />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-900 dark:text-amber-200">
                <ShieldAlert className="size-3.5" aria-hidden="true" />
                {t('toolUi.authorized')}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-amber-800/70 dark:text-amber-200/50">
                {t('toolUi.authorizedHint')}
              </span>
            </span>
          </label>

          {process.error && <Alert variant="error" className="sm:col-span-2">{process.error}</Alert>}
          {process.status === 'working' && (
            <ProgressBar value={process.progress} label={process.message || 'Decrypting…'} className="sm:col-span-2" />
          )}

          {result ? (
            <ResultCard result={result} onReset={reset} className="sm:col-span-2" />
          ) : (
            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <p className="text-sm text-muted ">The password is used only in this tab and is never stored.</p>
              <Button
                variant="accent"
                size="lg"
                onClick={() => void run()}
                disabled={!authorized}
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
