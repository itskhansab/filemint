import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { clamp, mix, reducedMotion, span, useScrub } from '../../lib/scroll'

type Result = { qr: string; hash: string; words: number; characters: number; bytes: number; ms: number }

const run = async (text: string): Promise<Result> => {
  const { toString } = await import('qrcode')
  const start = performance.now()
  const data = new TextEncoder().encode(text)
  const [qr, digest] = await Promise.all([
    toString(text || ' ', { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#12372a', light: '#0000' } }),
    crypto.subtle.digest('SHA-256', data),
  ])
  const words = [...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)].filter((part) => part.isWordLike).length
  const characters = [...new Intl.Segmenter().segment(text)].length
  return { qr, words, characters, bytes: data.length, hash: Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join(''), ms: performance.now() - start }
}

/** Four real tools answering one line of text. The page holds while scrolling types the line, and every letter is worked on as it lands. */
export function Bench() {
  const { t, i18n } = useTranslation()
  const [typed, setTyped] = useState<string | null>(null)
  const sample = t('home.benchSample')
  const [reach, setReach] = useState(() => (reducedMotion() ? 1 : 0))
  const letters = [...sample]
  const text = typed ?? letters.slice(0, Math.max(1, Math.round(letters.length * reach))).join('')
  const [result, setResult] = useState<Result | null>(null)
  const section = useRef<HTMLElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let current = true
    run(text)
      .then((next) => current && setResult(next))
      .catch((error: unknown) => console.error('FileMint bench', error))
    return () => {
      current = false
    }
  }, [text])

  useScrub(section, ({ enter, pin }) => {
    if (!field.current || !strip.current || reducedMotion()) return
    field.current.style.clipPath = `inset(0 ${mix(42, 0, span(enter, 0.3, 0.95))}% round 1.25rem 0.375rem)`
    // The strip feeds out from under the field like a printout.
    const fed = span(enter, 0.6, 1)
    setReach(clamp((pin - 0.12) / 0.66))
    strip.current.style.clipPath = fed < 1 ? `inset(0 0 ${mix(100, 0, fed)}% 0)` : ''
    strip.current.style.translate = `0 ${mix(-22, 0, fed)}%`
  })

  const lower = text.toLocaleLowerCase(i18n.language)
  const cases = [text.toLocaleUpperCase(i18n.language), lower.replace(/(^|\s)\p{L}/gu, (letter) => letter.toLocaleUpperCase(i18n.language)), lower.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '')]
  const counts = result
    ? [
        [result.characters, t('home.characters')],
        [result.bytes, t('home.bytes')],
        [Math.max(1, Math.round((result.words / 200) * 60)), t('home.reading')],
      ]
    : []

  return (
    <section ref={section} className="h-[300vh] overflow-x-clip motion-reduce:h-auto">
      <div className="flex min-h-[600px] items-center max-sm:top-0 max-sm:h-auto max-sm:min-h-svh max-sm:items-start pt-22 pb-6 sticky top-[min(0px,calc(100svh-600px))] h-svh motion-reduce:relative motion-reduce:h-auto motion-reduce:py-24">
      <div className="container-page">
        <h2 className="section-title mx-auto max-w-[16em] text-center">{t('home.benchTitle')}</h2>
        <p className="[@media(max-height:720px)]:hidden mx-auto mt-4 max-w-[34em] text-center text-[17px] leading-7 text-balance text-muted">{t('home.benchText')}</p>

        <div ref={field} className="relative z-10 mt-6 bg-pine text-white sm:mt-10 [@media(max-height:720px)]:mt-4 dark:bg-brand-300 dark:text-pine">
          <label className="flex flex-wrap items-center gap-x-5 px-5 py-4 sm:px-8 sm:py-5">
            <span className="text-sm font-semibold text-brand-300 dark:text-pine">{t('home.benchLabel')}</span>
            <input
              data-typing={typed === null || undefined}
              value={text}
              maxLength={160}
              autoComplete="off"
              onFocus={() => setTyped((now) => now ?? sample)}
              onChange={(event) => setTyped(event.target.value)}
              className="min-w-0 basis-full bg-transparent py-1 font-display text-xl font-medium tracking-[-0.03em] outline-none sm:flex-1 sm:basis-0 sm:text-[1.7rem]"
            />
          </label>
        </div>

        <div ref={strip} className="mx-2 bg-brand-100 sm:mx-5 dark:bg-surface">
          <div className="grid grid-cols-2 gap-px bg-pine/15 lg:grid-cols-4 dark:bg-white/15 *:bg-brand-100 *:p-3.5 sm:*:p-6 dark:*:bg-surface">
            <Panel slug="qr-code-generator">
              <div className="aspect-square w-full max-w-44 bg-white p-2.5 sm:p-3 [&_svg]:block" aria-hidden="true" dangerouslySetInnerHTML={{ __html: result?.qr ?? '' }} />
            </Panel>
            <Panel slug="word-counter">
              <p className="type-display text-5xl tabular-nums sm:text-7xl">{result?.words ?? 0}</p>
              <p className="mt-1 font-semibold">{t('home.words')}</p>
              <dl className="mt-2 text-[13px] sm:mt-4 sm:text-[15px]">
                {counts.map(([value, label]) => (
                  <div key={label} className="flex justify-between gap-3 border-t border-line py-1.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
            <Panel slug="text-case-converter">
              <ul className="text-[13px] leading-5 font-medium sm:text-[15px] sm:leading-6 lg:min-h-52">
                {cases.map((line, index) => (
                  <li key={index} className="line-clamp-2 border-t border-line py-1.5 sm:line-clamp-3 sm:py-2 wrap-anywhere first:border-0 first:pt-0">
                    {line}
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel slug="file-info">
              <p className="text-sm font-semibold">SHA-256</p>
              <p dir="ltr" className="mt-1.5 grid grid-cols-4 gap-x-1 font-mono text-[11px] leading-5 sm:mt-2 sm:gap-x-2 sm:text-[13px] sm:leading-6 rtl:text-left">
                {(result?.hash.match(/.{4}/g) ?? []).map((part, index) => (
                  <span key={index}>{part}</span>
                ))}
              </p>
            </Panel>
          </div>
          <dl className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-pine/15 px-5 py-3.5 text-[15px] sm:px-6 dark:border-white/15">
            <div className="flex gap-2">
              <dt className="text-muted">{t('home.sent')}</dt>
              <dd dir="ltr" className="font-semibold">0 KB</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted">{t('home.worked')}</dt>
              <dd dir="ltr" className="font-semibold tabular-nums">{result ? Math.max(0.1, result.ms).toFixed(1) : '0.0'} ms</dd>
            </div>
          </dl>
        </div>
      </div>
      </div>
    </section>
  )
}

function Panel({ slug, children }: { slug: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="min-w-0">
      <h3 className="mb-2.5 font-display text-[15px] leading-tight sm:mb-4 sm:text-lg font-medium tracking-[-0.03em]">
        <Link to={`/tools/${slug}`} className="ink-line inline-flex items-center gap-1.5">
          {t(`tools.${slug}.name`)}
          <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </h3>
      {children}
    </div>
  )
}
