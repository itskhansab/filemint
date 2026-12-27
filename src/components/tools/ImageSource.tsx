import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageIcon, LoaderCircle, Plus, X } from 'lucide-react'
import { FileDrop } from '../ui/FileDrop'
import { Alert } from '../ui/Alert'
import { formatBytes, formatNumber } from '../../lib/utils'
import { getImageDimensions, openPhoto, sourceSize } from '../../lib/image'

type SourceProps = {
  onRejected?: (messages: string[]) => void
  maxSizeMB?: number
  accept?: string
  formats?: string
}

const PHOTOS = '.jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif'

/** Picks one image. */
export function ImageSource({ file, onFile, ...props }: SourceProps & { file: File | null; onFile: (file: File | null) => void }) {
  return <ImagesSource files={file ? [file] : []} onFiles={(files) => onFile(files[0] ?? null)} single {...props} />
}

/** Picks any number of images and lists them. The first one is shown in previews. */
export function ImagesSource({
  files,
  onFiles,
  single,
  onRejected,
  maxSizeMB = 30,
  accept = PHOTOS,
  formats = 'JPG, PNG, WebP, HEIC',
}: SourceProps & { files: File[]; onFiles: (files: File[]) => void; single?: boolean }) {
  const { t } = useTranslation()
  const [opening, setOpening] = useState(false)

  const add = async (added: File[]) => {
    setOpening(true)
    const opened: File[] = []
    const failed: string[] = []
    for (const file of added) {
      try {
        opened.push(await openPhoto(file))
      } catch {
        failed.push(`${file.name}: ${t('common.unsupported')}`)
      }
    }
    setOpening(false)
    if (opened.length) onFiles([...files, ...opened])
    if (failed.length) onRejected?.(failed)
  }
  const drop = { accept, formats, maxSizeLabel: `${maxSizeMB} MB`, maxSizeBytes: maxSizeMB * 1024 * 1024, multiple: !single, onFiles: (added: File[]) => void add(added), onRejected }

  if (opening)
    return (
      <p role="status" className="flex items-center gap-2 border-t border-line pt-4 text-sm font-semibold text-muted">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        {t('toolUi.openingPhoto')}
      </p>
    )
  if (!files.length)
    return <FileDrop {...drop} title={t(single ? 'toolUi.dropImage' : 'toolUi.dropImages')} browseLabel={t('toolUi.browseImage')} />
  return (
    <div>
      <ul className="max-h-[26rem] overflow-y-auto border-b border-line">
        {files.map((file, index) => (
          <ImageRow key={`${file.name}-${index}`} file={file} onRemove={() => onFiles(files.filter((_, at) => at !== index))} />
        ))}
      </ul>
      {!single && (
        <label className="btn btn-secondary btn-sm mt-3 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2">
          <Plus className="size-4" aria-hidden="true" />
          {t('toolUi.addImages')}
          <input
            type="file"
            multiple
            accept={accept}
            className="sr-only"
            onChange={(event) => {
              const picked = Array.from(event.target.files ?? [])
              event.target.value = ''
              const good = picked.filter((file) => file.size <= drop.maxSizeBytes)
              if (good.length < picked.length) onRejected?.(picked.filter((file) => !good.includes(file)).map((file) => `${file.name}: ${t('common.fileTooLarge', { size: drop.maxSizeLabel })}`))
              if (good.length) void add(good)
            }}
          />
        </label>
      )}
    </div>
  )
}

function ImageRow({ file, onRemove }: { file: File; onRemove: () => void }) {
  const { t, i18n } = useTranslation()
  const [url, setUrl] = useState<string | null>(null)
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null)

  useEffect(() => {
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

  return (
    <li className="flex items-center gap-3 border-t border-line py-3">
      <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-soft dark:border-white/10">
        {url ? <img src={url} alt="" className="max-h-full max-w-full object-contain" /> : <ImageIcon className="size-5 text-muted" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink dark:text-white" data-tip={file.name}>
          {file.name}
        </p>
        <p className="mt-0.5 text-sm text-muted ">
          {formatBytes(sourceSize(file))}
          {dimensions ? ` · \u2066${formatNumber(dimensions.width, i18n.language)} × ${formatNumber(dimensions.height, i18n.language)} px\u2069` : ''}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="grid size-10 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-300"
        aria-label={t('toolUi.removeFile', { name: file.name })}
      >
        <X className="size-4" />
      </button>
    </li>
  )
}

export function ImageRejected({ messages }: { messages: string[] }) {
  if (!messages.length) return null
  return <Alert variant="error" className="mt-3">{messages.join(' ')}</Alert>
}
