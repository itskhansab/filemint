import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { takePendingFile } from '../../lib/pendingFile'
import { cn, formatBytes, getExtension } from '../../lib/utils'
import { Mark } from '../brand/Sheet'

type FileDropProps = {
  accept: string
  multiple?: boolean
  maxSizeBytes?: number
  formats: string
  maxSizeLabel: string
  onFiles: (files: File[]) => void
  onRejected?: (messages: string[]) => void
  title?: string
  hint?: string
  compact?: boolean
  disabled?: boolean
  browseLabel?: string
}

function matchesAccept(file: File, accept: string) {
  if (!accept || accept === '*/*' || accept === '*') return true
  const tokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
  if (!tokens.length) return true
  const extension = `.${getExtension(file.name)}`
  const type = file.type.toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith('.')) return extension === token
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
    return type === token
  })
}

export function FileDrop({
  accept,
  multiple = false,
  maxSizeBytes,
  formats,
  maxSizeLabel,
  onFiles,
  onRejected,
  title,
  hint,
  compact = false,
  disabled = false,
  browseLabel,
}: FileDropProps) {
  const { t } = useTranslation()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)

  const handleFiles = (incoming: FileList | File[]) => {
    const list = Array.from(incoming)
    const messages: string[] = []
    const valid: File[] = []
    for (const file of list) {
      if (!matchesAccept(file, accept)) {
        messages.push(`${file.name}: ${t('common.unsupported')}`)
        continue
      }
      if (maxSizeBytes && file.size > maxSizeBytes) {
        messages.push(`${file.name}: ${t('common.fileTooLarge', { size: maxSizeLabel })}`)
        continue
      }
      valid.push(file)
    }
    const selected = multiple ? valid : valid.slice(0, 1)
    if (selected.length) onFiles(selected)
    if (messages.length) onRejected?.(messages)
  }

  // A file added on the home page opens here straight away.
  useEffect(() => {
    if (disabled) return
    const file = takePendingFile((candidate) => Boolean(accept) && !accept.includes('*/*') && matchesAccept(candidate, accept))
    if (file) handleFiles([file])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    if (disabled) return
    if (event.dataTransfer.files?.length) handleFiles(event.dataTransfer.files)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      inputRef.current?.click()
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          if (event.target.files?.length) handleFiles(event.target.files)
          event.target.value = ''
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onKeyDown={onKeyDown}
        onDragEnter={(event) => {
          event.preventDefault()
          dragDepth.current += 1
          setDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault()
          dragDepth.current -= 1
          if (dragDepth.current <= 0) setDragging(false)
        }}
        onDrop={onDrop}
        aria-label={`${title ?? t('common.dragDrop')}. ${browseLabel ?? t('common.browse')}`}
        className={cn(
          'dropzone group w-full',
          dragging && 'dropzone-active',
          compact && 'py-8',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <span className="mb-5 flex items-end transition-transform duration-300 ease-out group-hover:-translate-y-1" aria-hidden="true">
          <Mark className={cn('text-brand-600 dark:text-brand-300', compact ? 'h-10' : 'h-14')} />
        </span>
        <span className={cn('font-display font-medium tracking-[-0.035em] text-ink', compact ? 'text-xl' : 'text-3xl')}>
          {dragging ? t('common.dragActive') : (title ?? (multiple ? t('common.dragDropMulti') : t('common.dragDrop')))}
        </span>
        <span className="mt-1.5 text-base text-muted">{hint ?? t('common.orBrowse')}</span>
        <span className="btn btn-accent btn-md mt-6">{browseLabel ?? t('common.browse')}</span>
        <span className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-muted">
          <span>
            {t('common.supported')}: {formats}
          </span>
          <span>
            {multiple ? t('common.maxSizeEach') : t('common.maxSize')}: {maxSizeLabel}
          </span>
        </span>
      </button>
      {maxSizeBytes && <p className="sr-only">Maximum file size {formatBytes(maxSizeBytes)}</p>}
    </>
  )
}
