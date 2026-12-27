import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, FileCheck2, RotateCcw } from 'lucide-react'
import JSZip from 'jszip'
import { cn, downloadBlob, formatBytes } from '../../lib/utils'
import { sourceSize } from '../../lib/image'
import { Button } from './Button'
import { Mark } from '../brand/Sheet'

export type ResultFile = {
  blob: Blob
  filename: string
}

export function ResultCard({
  result,
  originalSize,
  onReset,
  children,
  className,
  preview = false,
}: {
  result: ResultFile
  originalSize?: number
  onReset?: () => void
  children?: React.ReactNode
  className?: string
  preview?: boolean
}) {
  const { t } = useTranslation()
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!preview) return
    const objectUrl = URL.createObjectURL(result.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [result.blob, preview])

  const savings =
    originalSize && originalSize > 0
      ? Math.round(((originalSize - result.blob.size) / originalSize) * 100)
      : null

  return (
    <div
      className={cn(
        'animate-fade-up overflow-hidden rounded-leaf-lg bg-brand-300 text-pine',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <Mark className="h-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {t('toolUi.downloadReady')}
          </p>
          <p className="mt-0.5 truncate font-display text-2xl font-medium tracking-[-0.03em]" data-tip={result.filename}>
            {result.filename}
          </p>
          <p className="mt-0.5 text-sm font-medium">
            {formatBytes(result.blob.size)}
            {savings !== null && savings > 0 && (
              <span className="ms-2 font-semibold">
                {t('common.saved', { percent: savings })}
              </span>
            )}
          </p>
        </div>
        <div className="flex w-full shrink-0 gap-2 sm:w-auto">
          {onReset && (
            <Button variant="ghost" size="lg" className="text-pine" icon={<RotateCcw className="size-4" />} onClick={onReset}>
              {t('common.reset')}
            </Button>
          )}
          <Button
            variant="accent"
            size="lg"
            icon={<Download className="size-4" />}
            onClick={() => downloadBlob(result.blob, result.filename)}
            className="flex-1 bg-pine text-white sm:flex-none"
          >
            {t('common.download')}
          </Button>
        </div>
      </div>
      {preview && url && result.blob.type.startsWith('image/') && (
        <div className="border-t border-pine/15 p-5 ">
          <img src={url} alt={result.filename} className="mx-auto max-h-80 rounded-xl object-contain" />
        </div>
      )}
      {children}
    </div>
  )
}

export function MultiResultCard({
  results,
  zipName,
  originalSize,
  onReset,
  preview = false,
  className,
}: {
  results: ResultFile[]
  zipName: string
  originalSize?: number
  onReset?: () => void
  preview?: boolean
  className?: string
}) {
  const { t } = useTranslation()
  const [zipping, setZipping] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const totalSize = results.reduce((sum, result) => sum + result.blob.size, 0)

  useEffect(() => {
    if (!preview || results.length !== 1) return
    const url = URL.createObjectURL(results[0].blob)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [preview, results])

  const downloadAll = async () => {
    setZipping(true)
    try {
      const zip = new JSZip()
      results.forEach((result) => zip.file(result.filename, result.blob))
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
      downloadBlob(blob, zipName)
    } finally {
      setZipping(false)
    }
  }

  return (
    <div className={cn('animate-fade-up overflow-hidden rounded-leaf-lg bg-brand-300 text-pine', className)}>
      <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <Mark className="h-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {t('common.done')}
          </p>
          <p className="mt-0.5 font-display text-2xl font-medium tracking-[-0.03em]">
            {t('toolUi.downloadReadyMultiple', { count: results.length })}
          </p>
          <p className="mt-0.5 text-sm font-medium">
            {formatBytes(totalSize)}
            {originalSize ? ` · ${t('common.originalSize')} ${formatBytes(originalSize)}` : ''}
          </p>
        </div>
        <div className="flex w-full shrink-0 gap-2 sm:w-auto">
          {onReset && (
            <Button variant="ghost" size="lg" className="text-pine" icon={<RotateCcw className="size-4" />} onClick={onReset}>
              {t('common.reset')}
            </Button>
          )}
          <Button
            variant="accent"
            size="lg"
            icon={<Download className="size-4" />}
            loading={zipping}
            onClick={downloadAll}
            className="flex-1 bg-pine text-white sm:flex-none"
          >
            {t('toolUi.downloadZip')}
          </Button>
        </div>
      </div>
      <div className="border-t border-pine/15 p-4 ">
        {previewUrl && (
          <img src={previewUrl} alt={results[0].filename} className="mx-auto mb-4 max-h-72 rounded-xl object-contain" />
        )}
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {results.slice(0, 8).map((result) => (
            <li
              key={result.filename}
              className="flex items-center gap-2 py-1.5 text-sm"
            >
              <FileCheck2 className="size-3.5 shrink-0 " aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-medium">{result.filename}</span>
              <span className="shrink-0 text-sm">{formatBytes(result.blob.size)}</span>
            </li>
          ))}
          {results.length > 8 && (
            <li className="px-3 py-2 text-sm font-semibold">+{results.length - 8}</li>
          )}
        </ul>
      </div>
    </div>
  )
}

/** One image gets the plain result; several get a list and one ZIP. */
export function ImageResults({ results, files, onReset }: { results: ResultFile[]; files: File[]; onReset: () => void }) {
  const originalSize = files.reduce((sum, file) => sum + sourceSize(file), 0)
  return results.length === 1 ? (
    <ResultCard result={results[0]} originalSize={originalSize} onReset={onReset} preview />
  ) : (
    <MultiResultCard results={results} zipName="filemint-images.zip" originalSize={originalSize} onReset={onReset} />
  )
}
