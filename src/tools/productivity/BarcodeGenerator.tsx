import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import JsBarcode from 'jsbarcode'
import { Barcode, Download, RefreshCw } from 'lucide-react'
import { Workbench, WorkbenchSection, SettingsCard, LocalNote, PreviewFrame } from '../../components/ui/Workbench'
import { Checkbox, ColorField, Select, Slider } from '../../components/ui/Controls'
import { Field } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { downloadBlob } from '../../lib/utils'

const formats = [
  { value: 'CODE128', label: 'Code 128', sample: 'FILEMINT-2026' },
  { value: 'EAN13', label: 'EAN-13', sample: '5901234123457' },
  { value: 'UPC', label: 'UPC-A', sample: '123456789012' },
  { value: 'CODE39', label: 'Code 39', sample: 'FILEMINT' },
  { value: 'ITF14', label: 'ITF-14', sample: '10012345678902' },
  { value: 'MSI', label: 'MSI', sample: '1234567890' },
  { value: 'pharmacode', label: 'Pharmacode', sample: '1234' },
]

export default function BarcodeGenerator() {
  const { t } = useTranslation()
  const [value, setValue] = useState('FILEMINT-2026')
  const [format, setFormat] = useState('CODE128')
  const [showText, setShowText] = useState(true)
  const [height, setHeight] = useState(90)
  const [barWidth, setBarWidth] = useState(2)
  const [lineColor, setLineColor] = useState('#12372a')
  const [background, setBackground] = useState('#ffffff')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const trimmed = value.trim()
    if (!trimmed) {
      setReady(false)
      setError('')
      return
    }
    try {
      JsBarcode(svg, trimmed, {
        format,
        displayValue: showText,
        height,
        width: barWidth,
        margin: 12,
        lineColor,
        background,
        font: 'Manrope, Arial, sans-serif',
        fontSize: 14,
        textMargin: 4,
        valid: (valid) => {
          if (!valid) setError(t('toolUi.barcodeInvalid'))
        },
      })
      setError('')
      setReady(true)
    } catch (caught) {
      setReady(false)
      setError(caught instanceof Error ? caught.message : t('toolUi.barcodeInvalid'))
    }
  }, [value, format, showText, height, barWidth, lineColor, background, t])

  const downloadSvg = () => {
    const svg = svgRef.current
    if (!svg) return
    const data = new XMLSerializer().serializeToString(svg)
    downloadBlob(new Blob([data], { type: 'image/svg+xml' }), `filemint-barcode-${format.toLowerCase()}.svg`)
  }

  const downloadPng = async () => {
    const svg = svgRef.current
    if (!svg) return
    try {
      const data = new XMLSerializer().serializeToString(svg)
      const url = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' }))
      const image = new Image()
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('Could not render the barcode.'))
        image.src = url
      })
      const canvas = document.createElement('canvas')
      canvas.width = image.width * 3
      canvas.height = image.height * 3
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas is unavailable.')
      context.fillStyle = background
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Could not export the barcode.'))), 'image/png')
      })
      downloadBlob(blob, `filemint-barcode-${format.toLowerCase()}.png`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not export the barcode.')
    }
  }

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <WorkbenchSection title={t('toolUi.barcodePreview')} icon={<Barcode className="size-4 text-brand-500" aria-hidden="true" />}>
          <div className="grid gap-4">
            <Field label={t('toolUi.value')} htmlFor="barcode-value" hint={t('toolUi.barcodeValuePlaceholder')}>
              <input
                id="barcode-value"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className="input font-mono"
                placeholder={formats.find((item) => item.value === format)?.sample}
                spellCheck={false}
              />
            </Field>
            <Field label={t('toolUi.barcodeFormat')}>
              <Select
                value={format}
                onChange={(value) => {
                  setFormat(value)
                  setValue(formats.find((item) => item.value === value)?.sample ?? '')
                }}
                options={formats}
              />
            </Field>
          </div>

          <PreviewFrame className="mt-5">
            <div className="max-w-full overflow-x-auto rounded-xl bg-white p-3">
              <svg ref={svgRef} className="mx-auto block max-w-full" role="img" aria-label={t('toolUi.barcodePreview')} />
            </div>
          </PreviewFrame>

          {error && <Alert variant="error" className="mt-4">{error}</Alert>}

          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="accent" size="md" icon={<Download className="size-4" />} onClick={() => void downloadPng()} disabled={!ready}>
              PNG
            </Button>
            <Button variant="secondary" size="md" icon={<Download className="size-4" />} onClick={downloadSvg} disabled={!ready}>
              SVG
            </Button>
            <Button
              variant="ghost"
              size="md"
              icon={<RefreshCw className="size-4" />}
              onClick={() => {
                setValue('FILEMINT-2026')
                setFormat('CODE128')
                setShowText(true)
                setHeight(90)
                setBarWidth(2)
                setLineColor('#12372a')
                setBackground('#ffffff')
              }}
            >
              {t('common.reset')}
            </Button>
          </div>
          <LocalNote />
        </WorkbenchSection>

        <SettingsCard>
          <div className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink dark:text-white/80">Show value</span>
              <Checkbox checked={showText} onChange={setShowText} />
            </label>
            <Field label={`Bar height · ${height}px`}>
              <Slider min={40} max={160} value={height} onChange={setHeight} />
            </Field>
            <Field label={`Bar width · ${barWidth}px`}>
              <Slider min={1} max={4} step={0.5} value={barWidth} onChange={setBarWidth} />
            </Field>
            <ColorField label={t('toolUi.foreground')} value={lineColor} onChange={setLineColor} />
            <ColorField label={t('toolUi.background')} value={background} onChange={setBackground} />
          </div>
        </SettingsCard>
      </div>
    </Workbench>
  )
}
