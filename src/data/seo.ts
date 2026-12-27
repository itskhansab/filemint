import { guides } from './guides'
import { tools } from './tools'

/** The only place the public address is written. Sitemap, robots, llms.txt and every page read it from here. */
export const SITE_URL = 'https://filemint-two-navy.vercel.app'

/** Date of the last real change to page content, shown to search engines in the sitemap. */
export const CONTENT_UPDATED = '2026-12-27'

export type PageMeta = { title: string; description: string }

const pages: Record<string, PageMeta> = {
  '/': {
    title: 'FileMint: free PDF, image and document tools',
    description: '35 free tools for PDFs, images and documents. The work happens in your browser tab, so your files never leave your device.',
  },
  '/privacy': {
    title: 'Privacy: your files stay on your device | FileMint',
    description: 'How FileMint handles data: files are processed in your browser, there is no upload server, and only your theme, language and recent tools are saved.',
  },
  '/security': {
    title: 'Security: how FileMint keeps files private | FileMint',
    description: 'No upload step means no stored documents to leak. See how FileMint checks files, uses memory and encrypts PDFs with AES-256 in your browser.',
  },
  '/about': {
    title: 'About FileMint and its maker, Muhammad Khan',
    description: 'FileMint is an independent, free toolkit for everyday document jobs, made by Muhammad Khan. No subscription, no account and no uploads.',
  },
  '/faq': {
    title: 'FAQ: cost, uploads, limits and offline use | FileMint',
    description: 'Straight answers about FileMint: what it costs, whether files are uploaded, size limits, offline use, scanned PDFs and lost passwords.',
  },
  '/terms': {
    title: 'Terms of use | FileMint',
    description: 'The short set of rules for using FileMint: lawful use, no warranty, and keep your own copies of important files.',
  },
}

for (const tool of tools) {
  const guide = guides[tool.slug]
  if (guide) pages[`/tools/${tool.slug}`] = { title: guide.title, description: guide.description }
}

export const indexablePaths = Object.keys(pages)

const normalize = (pathname: string) => (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))

export const metaForPath = (pathname: string): PageMeta | undefined => pages[normalize(pathname)]

export function canonicalUrlForPath(pathname: string): string | null {
  const path = normalize(pathname)
  return pages[path] ? `${SITE_URL}${path}` : null
}
