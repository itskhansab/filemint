import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { canonicalUrlForPath, metaForPath } from '../../data/seo'

/** Keeps title, description, canonical and robots right while people move between pages. The first load has them in the HTML. */
export function PageHead() {
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    const meta = metaForPath(pathname)
    const slug = pathname.match(/^\/tools\/([^/]+)/)?.[1]
    const english = i18n.language.startsWith('en')
    document.title = !meta ? 'FileMint' : slug && !english ? `${t(`tools.${slug}.name`)} | FileMint` : meta.title

    const set = (selector: string, make: () => HTMLElement, attribute: string, value: string | null) => {
      const found = document.head.querySelector(selector)
      if (value === null) return found?.remove()
      const element = found ?? document.head.appendChild(make())
      element.setAttribute(attribute, value)
    }
    const metaTag = (name: string) => () => Object.assign(document.createElement('meta'), { name })
    set('meta[name="description"]', metaTag('description'), 'content', meta?.description ?? null)
    set('meta[name="robots"]', metaTag('robots'), 'content', meta ? null : 'noindex')
    set('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', canonicalUrlForPath(pathname))
  }, [pathname, t, i18n.language])

  return null
}
