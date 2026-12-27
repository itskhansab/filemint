import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { categories, tools, toolsBySlug } from '../../data/tools'
import { mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { useInstallPrompt } from '../../lib/useInstallPrompt'
import { Mark, Sheet } from '../brand/Sheet'
import { Button } from '../glass/button'

const filed = ['merge-pdf', 'pdf-to-word', 'image-compressor', 'qr-code-generator', 'rotate-pdf', 'image-resizer', 'csv-viewer']

/** The end of every page is a folder. Sheets stand in it and drop in as you scroll. */
export function Footer() {
  const { t } = useTranslation()
  const { available, install } = useInstallPrompt()
  const root = useRef<HTMLElement>(null)
  const fan = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLDivElement>(null)
  const folder = useRef<HTMLDivElement>(null)

  useScrub(folder, ({ enter }) => {
    if (!fan.current || reducedMotion()) return
    const drop = span(enter, 0.06, 0.62)
    Array.from(fan.current.children).forEach((child, index) => {
      const sheet = child as HTMLElement
      const side = index - (filed.length - 1) / 2
      sheet.style.translate = `0 ${mix(2 + side * side * 2.2, 62 + (index % 3) * 5, drop)}%`
      sheet.style.rotate = `${side * mix(7, 1.2, drop)}deg`
    })
  })

  // The name is printed letter by letter over the last stretch of the page.
  useScrub(root, () => {
    if (!word.current || reducedMotion()) return
    const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
    const done = 1 - left / (window.innerHeight * 0.45)
    const [mark, name] = word.current.children
    ;[mark, ...name.children].forEach((part, index) => {
      ;(part as HTMLElement).style.translate = `0 ${mix(105, 0, span(done, index * 0.07, 0.36 + index * 0.07))}%`
    })
  })

  const columns = [
    {
      title: t('footer.product'),
      links: [
        ['/#tools', t('footer.allTools')],
        ['/?category=pdf#tools', t('footer.pdfTools')],
        ['/?category=image#tools', t('footer.imageTools')],
        ['/#how-it-works', t('footer.howItWorks')],
      ],
    },
    {
      title: t('footer.resources'),
      links: [
        ['/about', t('footer.about')],
        ['/faq', t('footer.faq')],
        ['/security', t('footer.security')],
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        ['/privacy', t('footer.privacy')],
        ['/terms', t('footer.terms')],
      ],
    },
  ]

  return (
    <footer ref={root} className="relative z-10 overflow-hidden bg-canvas pt-20 sm:pt-28">
      <div className="container-page text-center">
        <p className="section-title">{t('home.closeTitle')}</p>
        <p className="mt-4 text-lg text-muted">{t('home.closeText')}</p>
        <Button asChild size="lg" className="mt-7 h-13 px-7">
          <Link to="/#tools">{t('home.browseAll')}</Link>
        </Button>
      </div>
      <div ref={fan} className="mx-auto mt-12 flex max-w-[980px] justify-center px-5 sm:mt-16">
        {filed.map((slug, index) => (
          <Link
            key={slug}
            to={`/tools/${slug}`}
            aria-label={t(toolsBySlug.get(slug)!.nameKey)}
            className="group -mx-[1.2%] block w-[17%] shrink-0 origin-bottom max-sm:w-[27%] max-sm:-mx-[4%]"
            style={{ translate: `0 ${20 + (index % 3) * 5}%`, rotate: `${(index - 3) * 3}deg` }}
          >
            <Sheet slug={slug} className="transition-[translate] duration-300 ease-out group-hover:-translate-y-[9%] group-focus-visible:-translate-y-[9%]" />
          </Link>
        ))}
      </div>
      <div ref={folder} className="relative -mt-[4vw] text-white">
        <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block h-8 w-full text-pine sm:h-14 rtl:-scale-x-100" aria-hidden="true">
          <path d="M0 57V28C0 12 12 0 28 0h330c14 0 22 5 31 15l14 15c8 9 16 13 28 13h981c16 0 28 6 28 14Z" fill="currentColor" />
        </svg>
        <div className="-mt-px bg-pine">
          <div className="container-page pt-12 sm:pt-16">
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
              <div className="max-lg:col-span-2">
                <p className="max-w-[17em] text-xl leading-snug font-medium tracking-[-0.02em]">{t('footer.tagline')}</p>
                {available && (
                  <button type="button" onClick={() => void install()} className="btn btn-primary btn-md mt-6">
                    {t('footer.install')}
                  </button>
                )}
              </div>
              {columns.map((column) => (
                <nav key={column.title} aria-label={column.title} className="max-lg:first-of-type:row-span-2">
                  <p className="text-sm text-brand-300">{column.title}</p>
                  <ul className="mt-2.5">
                    {column.links.map(([to, label]) => (
                      <li key={to}>
                        <Link to={to} className="ink-line inline-block py-1.5 font-medium">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-9 border-t border-white/18 pt-10 lg:grid-cols-4">
              {categories.map((category) => (
                <nav key={category.id} aria-label={t(category.nameKey)}>
                  <p className="text-sm text-brand-300">{t(category.nameKey)}</p>
                  <ul className="mt-2.5 text-[15px]">
                    {tools
                      .filter((tool) => tool.categories[0] === category.id)
                      .map((tool) => (
                        <li key={tool.slug}>
                          <Link to={`/tools/${tool.slug}`} className="ink-line inline-block py-1">
                            {t(tool.nameKey)}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </nav>
              ))}
            </div>
            <div dir="ltr" className="@container mt-12 select-none sm:mt-20" aria-hidden="true">
              <div ref={word} className="flex items-center justify-between overflow-clip text-[25.4cqw] leading-[0.95]">
                <Mark className="h-[0.74em] shrink-0" />
                <span className="flex font-display font-medium tracking-[-0.065em]">
                  {[...'FileMint'].map((letter, index) => (
                    <span key={index}>{letter}</span>
                  ))}
                </span>
              </div>
            </div>
            <p className="mt-5 pb-7 text-sm sm:mt-6 sm:pb-8 text-[#b6cdc2]">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
