import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Smartphone } from 'lucide-react'
import { ImageRejected, ImagesSource } from '../../components/tools/ImageSource'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Slider } from '../../components/ui/Controls'
import { Field, Segmented } from '../../components/ui/Field'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ImageResults, type ResultFile } from '../../components/ui/ResultCard'
import { LocalNote, SettingsCard, Workbench, WorkbenchSection } from '../../components/ui/Workbench'
import { eachImage, extensionForFormat, renderImageToBlob } from '../../lib/image'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'

export default function HeicToJpg() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<File[]>([])
  const [format, setFormat] = useState<'jpeg' | 'png'>('jpeg')
  const [quality, setQuality] = useState(0.9)
  const [results, setResults] = useState<ResultFile[] | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  const choose = (next: File[]) => {
    setFiles(next)
    setResults(null)
    setRejected([])
    process.reset()
  }
  const run = () =>
    process.run(async (report) => {
      setResults(
        await eachImage(files, report, t('common.processing'), async (file) => {
          const { blob } = await renderImageToBlob(file, { format, quality })
          return { blob, filename: `${stripExtension(file.name)}.${extensionForFormat(format)}` }
        }),
      )
    })

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <WorkbenchSection title={t('common.chooseFile')} icon={<Smartphone className="size-4 text-brand-500" aria-hidden="true" />}>
          <ImagesSource files={files} onFiles={choose} onRejected={setRejected} accept=".heic,.heif,image/heic,image/heif" formats="HEIC, HEIF" />
          <ImageRejected messages={rejected} />
          <LocalNote />
        </WorkbenchSection>
        <SettingsCard>
          <div className="space-y-4">
            <Field label={t('toolUi.outputFormat')}>
              <Segmented
                value={format}
                onChange={(next) => {
                  setFormat(next)
                  setResults(null)
                }}
                label={t('toolUi.outputFormat')}
                options={[
                  { value: 'jpeg', label: 'JPG' },
                  { value: 'png', label: 'PNG' },
                ]}
              />
            </Field>
            {format === 'jpeg' && (
              <Field label={`${t('common.quality')} · ${Math.round(quality * 100)}%`} hint={t('toolUi.qualityHint')}>
                <Slider
                  min={0.4}
                  max={0.95}
                  step={0.05}
                  value={quality}
                  onChange={(next) => {
                    setQuality(next)
                    setResults(null)
                  }}
                />
              </Field>
            )}
          </div>
        </SettingsCard>
      </div>
      {process.error && <Alert variant="error" className="mt-4">{process.error}</Alert>}
      {process.status === 'working' && <ProgressBar value={process.progress} label={process.message} className="mt-4" />}
      {files.length > 0 && (
        <div className="mt-5">
          {results ? (
            <ImageResults results={results} files={files} onReset={() => choose([])} />
          ) : (
            <div className="flex justify-end border-t border-line pt-4">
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
