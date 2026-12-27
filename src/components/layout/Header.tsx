import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Languages, Menu, Monitor, Moon, Search, Sun } from 'lucide-react'
import { categories, tools, toolsBySlug } from '../../data/tools'
import { languages } from '../../i18n'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'
import { useSearch } from '../SearchProvider'
import { Mark, Sheet } from '../brand/Sheet'
import { Button } from '../glass/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../glass/dropdown-menu'
import { Sheet as Drawer, SheetBody, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../glass/sheet'

const themes = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
] as const

/** An island that is only as wide as what it holds. It grows into the tool list on hover. */
export function Header() {
  const { t, i18n } = useTranslation()
  const { openSearch } = useSearch()
  const { theme, setTheme } = useTheme()
  const { pathname, hash, search } = useLocation()
  const [toolsOpen, setToolsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [shown, setShown] = useState(tools[0].slug)
  const island = useRef<HTMLDivElement>(null)
  const intent = useRef(0)

  const hoverTools = (open: boolean) => {
    window.clearTimeout(intent.current)
    intent.current = window.setTimeout(() => setToolsOpen(open), open ? 90 : 220)
  }

  useEffect(() => {
    const close = () => setToolsOpen(false)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      window.removeEventListener('scroll', close)
      window.clearTimeout(intent.current)
    }
  }, [])

  useEffect(() => {
    if (!toolsOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setToolsOpen(false)
      island.current?.querySelector<HTMLElement>('[aria-controls="island-tools"]')?.focus()
    }
    const onDown = (event: PointerEvent) => {
      if (!island.current?.contains(event.target as Node)) setToolsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [toolsOpen])

  useEffect(() => {
    window.clearTimeout(intent.current)
    setToolsOpen(false)
    setMenuOpen(false)
  }, [pathname, hash, search])

  const preview = toolsBySlug.get(shown)!
  const ThemeIcon = themes.find((item) => item.id === theme)!.icon
  const links = [
    ['/#how-it-works', t('nav.howItWorks')],
    ['/privacy', t('nav.privacy')],
    ['/about', t('nav.about')],
  ]

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4">
      <div
        ref={island}
        className={cn('island site-bar pointer-events-auto rounded-leaf', toolsOpen && 'is-open')}
        onPointerEnter={() => window.clearTimeout(intent.current)}
        onPointerLeave={(event) => event.pointerType === 'mouse' && hoverTools(false)}
        onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setToolsOpen(false)}
      >
          <div className="flex h-15 items-center justify-between gap-1 ps-4 pe-1.5">
            <Link to="/" aria-label="FileMint home" className="me-3 flex items-center gap-2 sm:me-5">
              <Mark className="logo-mark h-7" />
              <span className="font-display text-[1.35rem] font-medium tracking-[-0.055em]" dir="ltr">
                FileMint
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center lg:flex">
              <Button
                variant="ghost"
                aria-expanded={toolsOpen}
                aria-controls="island-tools"
                onPointerEnter={(event) => event.pointerType === 'mouse' && hoverTools(true)}
                onClick={(event) => {
                  window.clearTimeout(intent.current)
                  // A mouse has already opened it by pointing, so its click only keeps it open.
                  const mouse = event.detail > 0 && window.matchMedia('(hover: hover)').matches
                  setToolsOpen(mouse || !toolsOpen)
                }}
              >
                {t('nav.tools')}
                <ChevronDown className={cn('opacity-60 transition-transform duration-300', toolsOpen && 'rotate-180')} />
              </Button>
              {links.map(([to, label]) => (
                <Button key={to} asChild variant="ghost" onPointerEnter={() => hoverTools(false)}>
                  <Link to={to}>
                    <span className="ink-line">{label}</span>
                  </Link>
                </Button>
              ))}
            </nav>

            <div className="flex items-center lg:ms-3">
            <Button variant="ghost" size="icon" onClick={openSearch} aria-label={t('nav.search')} data-tip={t('nav.search')}>
              <Search />
            </Button>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t('nav.language')} data-tip={t('nav.language')}>
                  <Languages />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={16}>
                {languages.map((language) => (
                  <DropdownMenuItem key={language.code} lang={language.code} className="aria-[current]:font-semibold" aria-current={i18n.language === language.code || undefined} onSelect={() => void i18n.changeLanguage(language.code)}>
                    {language.native}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t('nav.theme')} data-tip={t('nav.theme')}>
                  <ThemeIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={16}>
                {themes.map(({ id, icon: Icon }) => (
                  <DropdownMenuItem key={id} className="aria-[current]:font-semibold" aria-current={theme === id || undefined} onSelect={() => setTheme(id)}>
                    <Icon />
                    {t(`nav.${id}`)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t('nav.menu')}>
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="end" aria-describedby={undefined}>
                <SheetHeader>
                  <SheetTitle>{t('nav.tools')}</SheetTitle>
                </SheetHeader>
                <SheetBody>
                  <div className="grid grid-cols-4 gap-3">
                    {categories.map((category, index) => (
                      <Link key={category.id} to={`/?category=${category.id}#tools`} className="text-[13px] leading-tight font-medium">
                        <Sheet slug={['merge-pdf', 'image-resizer', 'page-counter', 'qr-code-generator'][index]} className="mb-2" />
                        {t(category.nameKey)}
                      </Link>
                    ))}
                  </div>
                  <nav aria-label="Mobile navigation" className="mt-7">
                    {[['/#tools', t('nav.allTools')], ...links, ['/security', t('footer.security')], ['/faq', t('footer.faq')]].map(([to, label]) => (
                      <Link key={to} to={to} className="block border-t border-line py-3.5 font-display text-xl font-medium tracking-[-0.03em]">
                        {label}
                      </Link>
                    ))}
                  </nav>
                </SheetBody>
              </SheetContent>
            </Drawer>
            </div>
          </div>

          <div id="island-tools" className="island-panel max-lg:hidden" inert={!toolsOpen}>
            <div>
              <div className="flex gap-9 border-t border-line p-7">
                <div className="flex w-52 shrink-0 flex-col">
                  <Sheet key={shown} slug={shown} live className="w-36 animate-fade-in" />
                  <p className="mt-5 font-display text-xl leading-tight font-medium tracking-[-0.03em]">{t(preview.nameKey)}</p>
                  <p className="mt-1.5 line-clamp-3 text-[15px] leading-6 text-muted">{t(preview.descKey)}</p>
                  <p className="mt-3 flex justify-between gap-3 border-t border-line pt-3 text-sm font-semibold">
                    <bdi>{preview.formats}</bdi>
                    <bdi>{preview.maxSize}</bdi>
                  </p>
                </div>
                <div className="grid flex-1 grid-cols-4 gap-x-4">
                  {categories.map((category) => (
                    <div key={category.id}>
                      <p className="mb-1.5 px-2 text-sm text-muted">{t(category.nameKey)}</p>
                      {tools
                        .filter((tool) => tool.categories[0] === category.id)
                        .map((tool) => (
                          <Link
                            key={tool.slug}
                            to={`/tools/${tool.slug}`}
                            onPointerEnter={() => setShown(tool.slug)}
                            onFocus={() => setShown(tool.slug)}
                            className={cn('block rounded-control-sm px-2 py-1.5 text-[15px] leading-5 font-medium transition-colors', shown === tool.slug && 'bg-brand-300 text-pine')}
                          >
                            {t(tool.nameKey)}
                          </Link>
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
      </div>
    </header>
  )
}
