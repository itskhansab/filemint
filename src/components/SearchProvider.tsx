import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { tools, type Tool } from '../data/tools'
import { useToolSearch } from '../lib/useToolSearch'
import { Sheet } from './brand/Sheet'
import { Dialog, DialogContent, DialogTitle } from './glass/dialog'
import { getRecentTools } from '../lib/recent'
import { cn } from '../lib/utils'

type SearchContextValue = {
  openSearch: () => void
  closeSearch: () => void
  isOpen: boolean
}

const SearchContext = createContext<SearchContextValue | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const openSearch = useCallback(() => setIsOpen(true), [])
  const closeSearch = useCallback(() => setIsOpen(false), [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <SearchContext.Provider value={{ isOpen, openSearch, closeSearch }}>
      {children}
      <SearchDialog />
    </SearchContext.Provider>
  )
}

export function useSearch() {
  const context = useContext(SearchContext)
  if (!context) throw new Error('useSearch must be used within SearchProvider')
  return context
}

function SearchDialog() {
  const { t } = useTranslation()
  const { isOpen, closeSearch } = useSearch()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const results = useToolSearch(query)
  const recent = useMemo(() => getRecentTools().map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean) as Tool[], [isOpen])
  const displayed = query.trim() ? results : recent.length ? recent : tools

  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    setActiveIndex(0)
  }, [isOpen])

  const openTool = useCallback(
    (tool: Tool) => {
      closeSearch()
      navigate(`/tools/${tool.slug}`)
    },
    [closeSearch, navigate],
  )

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeSearch()}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-[8vh] flex max-h-[84vh] translate-y-0 flex-col gap-0 overflow-hidden rounded-leaf-lg p-0 sm:max-w-2xl"
        onKeyDown={(event) => {
          const move = { ArrowDown: 1, ArrowUp: -1 }[event.key]
          if (move) {
            event.preventDefault()
            setActiveIndex((index) => Math.max(0, Math.min(displayed.length - 1, index + move)))
          }
          if (event.key === 'Enter' && displayed[activeIndex]) {
            event.preventDefault()
            openTool(displayed[activeIndex])
          }
        }}
      >
        <DialogTitle className="sr-only">{t('searchDialog.title')}</DialogTitle>
        <div className="flex items-center gap-3 border-b border-line px-6">
          <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            placeholder={t('searchDialog.placeholder')}
            className="h-17 min-w-0 flex-1 bg-transparent font-display text-xl tracking-[-0.02em] outline-none placeholder:text-muted"
            aria-label={t('searchDialog.placeholder')}
            autoComplete="off"
          />
        </div>
        <ul className="min-h-0 overflow-y-auto overscroll-contain p-3">
          {displayed.length === 0 && <li className="px-4 py-12 text-center text-base">{t('searchDialog.noResults')}</li>}
          {displayed.map((tool, index) => (
            <li key={tool.slug}>
              <button
                type="button"
                ref={index === activeIndex ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined}
                onPointerMove={() => setActiveIndex(index)}
                onClick={() => openTool(tool)}
                className={cn('flex w-full cursor-pointer items-center gap-4 rounded-control px-3 py-2 text-start', activeIndex === index && 'bg-fill')}
              >
                <Sheet slug={tool.slug} className="w-9 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-medium">{t(tool.nameKey)}</span>
                  <span className="block truncate text-sm text-muted">{t(tool.descKey)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
