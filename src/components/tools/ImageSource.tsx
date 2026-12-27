import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageIcon, X } from 'lucide-react'
import { FileDrop } from '../ui/FileDrop'
import { Alert } from '../ui/Alert'
import { formatBytes, formatNumber } from '../../lib/utils'
import { getImageDimensions } from '../../lib/image'

export function ImageSource({
  file,
  onFile,
  onRejected,
  maxSizeMB = 30,
  accept = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
  formats = 'JPG, PNG, WebP',
}: {
  file: File | null
  onFile: (file: File | null) => void
  onRejected?: (messages: string[]) => void
  maxSizeMB?: number
  accept?: string
  formats?: string
}) {
  const { t, i18n } = useTranslation()
  const [url, setUrl] = useState<string | null>(null)
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null)

  useEffect(() => {
    if (!file) {
      setUrl(null)
      setDimensions(null)
      return
    }
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    let cancelled = false
    void getImageDimensions(file)
      .then((value) => {
        if (!cancelled) setDimensions(value)
      })
      .catch(() => {
        if (!cancelled) setDimensions(null)
      })
    return () => {
      cancelled = true
      URL.revokeObjectURL(objectUrl)
    }
  }, [file])

  if (!file) {
    return (
      <FileDrop
        accept={accept}
        formats={formats}
        maxSizeLabel={`${maxSizeMB} MB`}
        maxSizeBytes={maxSizeMB * 1024 * 1024}
        onFiles={(files) => onFile(files[0])}
        onRejected={onRejected}
        title={t('toolUi.dropImage')}
        browseLabel={t('toolUi.browseImage')}
      />
    )
  }

  return (
    <div className="border-t border-line pt-4 flex items-start gap-3">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-soft dark:border-white/10">
        {url ? <img src={url} alt="" className="max-h-full max-w-full object-contain" /> : <ImageIcon className="size-5 text-muted" />}
      </div>
      <div className="min-w-0 flex-1 pt-1">
        <p className="truncate text-sm font-semibold text-ink dark:text-white" data-tip={file.name}>
          {file.name}
        </p>
        <p className="mt-0.5 text-sm text-muted ">
          {formatBytes(file.size)}
          {dimensions ? ` · ${formatNumber(dimensions.width, i18n.language)} × ${formatNumber(dimensions.height, i18n.language)} px` : ''}
        </p>
        <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">{t('toolUi.fileReady')}</p>
      </div>
      <button
        type="button"
        onClick={() => onFile(null)}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-300"
        aria-label={t('common.remove')}
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

export function ImageRejected({ messages }: { messages: string[] }) {
  if (!messages.length) return null
  return <Alert variant="error" className="mt-3">{messages.join(' ')}</Alert>
}
