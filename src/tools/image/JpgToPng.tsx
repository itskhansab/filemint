import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileImage } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote, PreviewFrame } from '../../components/ui/Workbench'
import { ImagesSource, ImageRejected } from '../../components/tools/ImageSource'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { ImageResults, type ResultFile } from '../../components/ui/ResultCard'
import { eachImage, renderImageToBlob } from '../../lib/image'
import { useProcess } from '../../lib/useProcess'
import { stripExtension } from '../../lib/utils'

export default function JpgToPng() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<File[]>([])
  const file = files[0] ?? null
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [results, setResults] = useState<ResultFile[] | null>(null)
  const [rejected, setRejected] = useState<string[]>([])
  const process = useProcess()

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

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
          const { blob } = await renderImageToBlob(each, { format: 'png' })
          return { blob, filename: `${stripExtension(each.name)}.png` }
        }),
      )
    })
  }

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <WorkbenchSection title={t('common.chooseFile')} icon={<FileImage className="size-4 text-brand-500" aria-hidden="true" />}>
          <ImagesSource
            files={files}
            onFiles={(next) => {
              setFiles(next)
              setResults(null)
              setRejected([])
              process.reset()
            }}
            onRejected={setRejected}
            accept=".jpg,.jpeg,image/jpeg"
            formats="JPG, JPEG"
          />
          <ImageRejected messages={rejected} />

          {file && (
            <PreviewFrame className="mt-4 min-h-64">
              {previewUrl && <img src={previewUrl} alt={t('common.preview')} className="max-h-80 rounded-lg object-contain" />}
            </PreviewFrame>
          )}
          <LocalNote />
        </WorkbenchSection>

        <div className="space-y-3">
          <div className="border-t border-line pt-4">
            <p className="text-sm font-semibold text-ink dark:text-white">JPG → PNG</p>
            <p className="mt-1 text-sm leading-relaxed text-muted ">
              PNG is lossless, so no further quality is lost when converting. The file will usually be larger than the original JPEG.
            </p>
            <div className="mt-3 flex items-center justify-center rounded-xl bg-white/60 py-3 font-display text-sm font-semibold text-ink dark:bg-white/[0.03] dark:text-white">
              JPG <span className="mx-2 text-brand-500">→</span> PNG
            </div>
          </div>
          <div className="border-t border-line pt-4 text-sm leading-relaxed text-muted ">
            JPEG compression that already exists in the photo is preserved; conversion cannot restore lost detail.
          </div>
          {process.error && <Alert variant="error">{process.error}</Alert>}
          {process.status === 'working' && <ProgressBar value={process.progress} label={process.message} />}
        </div>
      </div>

      {file && (
        <div className="mt-5">
          {results ? (
            <ImageResults results={results} files={files} onReset={reset} />
          ) : (
            <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted ">Lossless PNG output · transparency preserved.</p>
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
