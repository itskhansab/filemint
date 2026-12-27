import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Stamp } from 'lucide-react'
import { PdfTool } from '../../components/tools/PdfTool'
import { ColorField, Slider } from '../../components/ui/Controls'
import { Field, Segmented } from '../../components/ui/Field'
import { PageStage } from '../../components/ui/PageStage'
import { addWatermark, drawWords } from '../../lib/stamp'

export default function WatermarkPdf() {
  const { t } = useTranslation()
  const [text, setText] = useState(() => t('toolUi.watermarkSample'))
  const [color, setColor] = useState('#cf4a34')
  const [opacity, setOpacity] = useState(0.25)
  const [size, setSize] = useState(0.8)
  const [slant, setSlant] = useState<'0' | '45'>('45')
  const [picture, setPicture] = useState('')

  useEffect(() => {
    setPicture(text.trim() ? drawWords(text.trim(), { color, slant: Number(slant), size: 60 }).toDataURL() : '')
  }, [text, color, slant])

  return (
    <PdfTool
      icon={Stamp}
      suffix="watermark"
      ready={Boolean(text.trim())}
      make={(data) => addWatermark(data, { text: text.trim(), color, opacity, size, slant: Number(slant) })}
      settings={(file, _pages, changed) => {
        const with_ = <T,>(set: (value: T) => void) => (value: T) => {
          set(value)
          changed()
        }
        return (
          <div className="grid gap-8 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
            <PageStage file={file} page={1}>
              {picture && (
                <span className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
                  <img src={picture} alt="" className="max-h-[94%] object-contain" style={{ width: `${size * 100}%`, opacity }} />
                </span>
              )}
            </PageStage>
            <div className="space-y-5">
              <Field label={t('toolUi.watermarkText')} htmlFor="watermark-text">
                <input id="watermark-text" value={text} maxLength={60} dir="auto" onChange={(event) => with_(setText)(event.target.value)} className="input" />
              </Field>
              <Field label={`${t('toolUi.strength')} · ${Math.round(opacity * 100)}%`}>
                <Slider min={0.05} max={1} step={0.05} value={opacity} onChange={with_(setOpacity)} />
              </Field>
              <Field label={`${t('common.width')} · ${Math.round(size * 100)}%`}>
                <Slider min={0.2} max={1} step={0.05} value={size} onChange={with_(setSize)} />
              </Field>
              <Field label={t('toolUi.angle')}>
                <Segmented
                  value={slant}
                  onChange={with_(setSlant)}
                  label={t('toolUi.angle')}
                  options={[
                    { value: '45', label: t('toolUi.slanted') },
                    { value: '0', label: t('toolUi.straight') },
                  ]}
                />
              </Field>
              <ColorField label={t('toolUi.inkColor')} value={color} onChange={with_(setColor)} />
            </div>
          </div>
        )
      }}
    />
  )
}
