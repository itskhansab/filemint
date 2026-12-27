import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Clock, Copy, Eraser, TextCursorInput, Timer, Volume2 } from 'lucide-react'
import { Workbench, WorkbenchSection, LocalNote } from '../../components/ui/Workbench'
import { Stat } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { formatDuration, formatNumber } from '../../lib/utils'

function segmentWords(text: string, locale: string): string[] {
  if (!text.trim()) return []
  try {
    const segmenter = new Intl.Segmenter(locale, { granularity: 'word' })
    return [...segmenter.segment(text)]
      .filter((segment) => segment.isWordLike)
      .map((segment) => segment.segment)
  } catch {
    return text.match(/[\p{L}\p{N}]+/gu) ?? []
  }
}

function segmentSentences(text: string, locale: string): string[] {
  if (!text.trim()) return []
  try {
    const segmenter = new Intl.Segmenter(locale, { granularity: 'sentence' })
    return [...segmenter.segment(text)]
      .map((segment) => segment.segment.trim())
      .filter((sentence) => /\S/.test(sentence))
  } catch {
    return text.split(/(?<=[.!?؟۔])\s+/).filter((sentence) => sentence.trim())
  }
}

export default function WordCounter() {
  const { t, i18n } = useTranslation()
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    const locale = i18n.language
    const words = segmentWords(text, locale)
    const sentences = segmentSentences(text, locale)
    const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).filter((block) => block.trim()).length : 0
    const lower = words.map((word) => word.toLocaleLowerCase(locale))
    const unique = new Set(lower).size
    const longest = words.reduce((longestWord, word) => (word.length > longestWord.length ? word : longestWord), '')
    const readingSeconds = (words.length / 200) * 60
    const speakingSeconds = (words.length / 130) * 60
    return {
      words: words.length,
      characters: [...text].length,
      charactersNoSpaces: [...text.replace(/\s/gu, '')].length,
      sentences: sentences.length,
      paragraphs,
      unique,
      longest,
      readingSeconds,
      speakingSeconds,
    }
  }, [text, i18n.language])

  return (
    <Workbench>
      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        <WorkbenchSection title={t('common.enterText')} icon={<TextCursorInput className="size-4 text-brand-500" aria-hidden="true" />}>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('toolUi.textPlaceholder')}
            className="textarea min-h-[340px] resize-none text-[15px] leading-7"
            aria-label={t('common.enterText')}
            spellCheck
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-muted ">
            <span>{formatNumber(stats.characters, i18n.language)} {t('common.characters')}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setText('')}
                disabled={!text}
                className="inline-flex items-center gap-1 font-semibold text-muted hover:text-ink disabled:opacity-40 dark:hover:text-white"
              >
                <Eraser className="size-3" aria-hidden="true" /> {t('common.clearAll')}
              </button>
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(text)}
                disabled={!text}
                className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline disabled:opacity-40 dark:text-brand-300"
              >
                <Copy className="size-3" aria-hidden="true" /> {t('common.copy')}
              </button>
            </div>
          </div>
          <LocalNote />
        </WorkbenchSection>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t('common.words')} value={formatNumber(stats.words, i18n.language)} className="bg-brand-50/60 dark:bg-brand-500/[0.06]" />
            <Stat label={t('common.characters')} value={formatNumber(stats.characters, i18n.language)} />
            <Stat label={t('toolUi.sentences')} value={formatNumber(stats.sentences, i18n.language)} />
            <Stat label={t('toolUi.paragraphs')} value={formatNumber(stats.paragraphs, i18n.language)} />
          </div>
          <div className="border-t border-line pt-4">
            <p className="text-sm font-semibold text-muted ">{t('toolUi.readingTime')}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
                <Clock className="size-4 text-brand-500" aria-hidden="true" />
                {formatDuration(stats.readingSeconds, i18n.language)}
              </span>
              <span className="text-sm text-muted ">200 wpm</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 dark:border-white/10">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
                <Volume2 className="size-4 text-brand-600" aria-hidden="true" />
                {formatDuration(stats.speakingSeconds, i18n.language)}
              </span>
              <span className="text-sm text-muted ">130 wpm</span>
            </div>
          </div>
          <div className="border-t border-line pt-4">
            <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-muted ">
              <Timer className="size-3" aria-hidden="true" /> {t('toolUi.textStats')}
            </p>
            <dl className="space-y-2.5">
              <StatRow label={t('toolUi.uniqueWords')} value={formatNumber(stats.unique, i18n.language)} />
              <StatRow label={t('toolUi.noSpaces')} value={formatNumber(stats.charactersNoSpaces, i18n.language)} />
              <StatRow label={t('toolUi.longestWord')} value={stats.longest || 'n/a'} truncate />
            </dl>
          </div>
          <div className="border-t border-line pt-4 text-sm leading-relaxed text-muted ">
            Counts use Unicode-aware word segmentation for your selected language, so Urdu, Arabic and accented text are handled correctly.
          </div>
        </div>
      </div>
    </Workbench>
  )
}

function StatRow({ label, value, truncate }: { label: string; value: string; truncate?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-sm font-medium text-muted ">{label}</dt>
      <dd className={`text-sm font-semibold text-ink dark:text-white ${truncate ? 'max-w-[120px] truncate' : ''}`} data-tip={value}>
        {value}
      </dd>
    </div>
  )
}
