import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Languages, Menu, Monitor, Moon, Search, Sun } from 'lucide-react'
import { categories, tools } from '../../data/tools'
import { languages } from '../../i18n'
import { useTheme } from '../../lib/theme'
import { useSearch } from '../SearchProvider'
import { Mark, Sheet } from '../brand/Sheet'
import { Button } from '../glass/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../glass/dropdown-menu'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '../glass/popover'
import { Sheet as Drawer, SheetBody, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../glass/sheet'

const themes = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
] as const

export function Header() {
  const { t, i18n } = useTranslation()
  const { openSearch } = useSearch()
  const { theme, setTheme } = useTheme()
  const { pathname, hash, search } = useLocation()
  const [toolsOpen, setToolsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [shown, setShown] = useState(tools[0].slug)

  useEffect(() => {
    setToolsOpen(false)
    setMenuOpen(false)
  }, [pathname, hash, search])

  const ThemeIcon = themes.find((item) => item.id === theme)!.icon
  const links = [
    ['/#how-it-works', t('nav.howItWorks')],
    ['/privacy', t('nav.privacy')],
    ['/about', t('nav.about')],
  ]

  return (
    <header className="pointer-events-none fixed inset-x-0 container-page top-3 z-40 sm:top-4">
      <Popover open={toolsOpen} onOpenChange={setToolsOpen}>
        <PopoverAnchor asChild>
          <div className="site-bar glass-thick pointer-events-auto -mx-3 flex h-15 items-center gap-1 rounded-leaf ps-3 pe-1 sm:-mx-4 sm:ps-4 sm:pe-1.5">
            <Link to="/" aria-label="FileMint home" className="me-auto flex items-center gap-2 lg:me-0">
              <Mark className="logo-mark h-7" />
              <span className="font-display text-[1.35rem] font-medium tracking-[-0.055em]" dir="ltr">
                FileMint
              </span>
            </Link>

            <nav aria-label="Main navigation" className="mx-auto hidden items-center lg:flex">
                <PopoverTrigger asChild>
                  <Button variant="ghost">
                    {t('nav.tools')}
                    <ChevronDown className="opacity-60" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent sideOffset={8} collisionPadding={20} className="w-[min(1100px,calc(100vw-2.5rem))] flex-row gap-10 p-7">
                  <Sheet key={shown} slug={shown} live className="w-44 shrink-0 self-center animate-fade-in" />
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
                              className="block rounded-control-sm px-2 py-1.5 text-[15px] font-medium hover:bg-fill"
                            >
                              {t(tool.nameKey)}
                            </Link>
                          ))}
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              {links.map(([to, label]) => (
                <Button key={to} asChild variant="ghost">
                  <Link to={to}>{label}</Link>
                </Button>
              ))}
            </nav>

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
        </PopoverAnchor>
      </Popover>
    </header>
  )
}
