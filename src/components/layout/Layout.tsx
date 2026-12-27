import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Header } from './Header'
import { Footer } from './Footer'
import { Tips } from '../ui/Tips'

export function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const id = decodeURIComponent(hash.replace(/^#/, ''))
    let frame = 0
    const timer = window.setTimeout(() => {
      frame = window.requestAnimationFrame(() => {
        const element = document.getElementById(id)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    }, 120)
    return () => {
      window.clearTimeout(timer)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [pathname, hash])

  return null
}

/** Tells an `.ink-row` where the pointer crossed its edge, so its ink spreads from there and drains back to where it left. */
function useInk() {
  useEffect(() => {
    const mark = (event: PointerEvent) => {
      const row = (event.target as Element).closest?.<HTMLElement>('.ink-row')
      if (!row || row.contains(event.relatedTarget as Node | null)) return
      const box = row.getBoundingClientRect()
      row.style.setProperty('--ink-x', `${event.clientX - box.left}px`)
      row.style.setProperty('--ink-y', `${event.clientY - box.top}px`)
    }
    document.addEventListener('pointerover', mark)
    document.addEventListener('pointerout', mark)
    return () => {
      document.removeEventListener('pointerover', mark)
      document.removeEventListener('pointerout', mark)
    }
  }, [])
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  useInk()
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[200] rounded-leaf bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Tips />
    </div>
  )
}
