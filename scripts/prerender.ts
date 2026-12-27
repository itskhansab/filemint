import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import en from '../src/i18n/locales/en.json'
import { guides } from '../src/data/guides'
import { specs } from '../src/data/specs'
import { CONTENT_UPDATED, SITE_URL, indexablePaths, metaForPath } from '../src/data/seo'
import { categories, jobs, tools } from '../src/data/tools'

/**
 * Writes one real HTML file per page, so crawlers that do not run JavaScript still get the title,
 * description, text and links. The text comes from the same data the app shows.
 */

const esc = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`
const names = en.tools as Record<string, { name: string; desc: string }>
const nameOf = (slug: string) => names[slug]?.name ?? slug
const descOf = (slug: string) => names[slug]?.desc ?? ''
const categoryName = (id: string) => (en.categories as unknown as Record<string, string>)[id] ?? id

const infoSections: Record<string, [copy: Record<string, string>, keys: string[]]> = {
  '/privacy': [en.privacyPage, ['local', 'noServer', 'storage', 'analytics', 'pwa', 'choices', 'contact']],
  '/security': [en.securityPage, ['principle', 'validation', 'memory', 'transport', 'encryption', 'report']],
  '/about': [en.aboutPage, ['why', 'free', 'honest', 'global', 'open']],
  '/terms': [en.termsPage, ['acceptance', 'use', 'warranty', 'liability', 'changes', 'contact']],
}
const home = en.home as Record<string, string>
const faq = en.faqPage as Record<string, string>
const siteFaq = Array.from({ length: 10 }, (_, i): [string, string] => [faq[`q${i + 1}`] ?? '', faq[`a${i + 1}`] ?? ''])

const questions = (pairs: [string, string][]) => pairs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')

const toolList = () =>
  categories
    .map((category) => {
      const items = tools.filter((tool) => tool.categories[0] === category.id)
      return `<h3>${esc(categoryName(category.id))}</h3><ul>${items.map((tool) => `<li>${link(`/tools/${tool.slug}`, nameOf(tool.slug))}: ${esc(descOf(tool.slug))}</li>`).join('')}</ul>`
    })
    .join('')

function body(path: string): string {
  if (path === '/') {
    return `<h1>${esc(en.home.title)}</h1><p>${esc(en.home.subtitle)}</p><h2>${esc(en.home.insideTitle)}</h2><p>${esc(en.home.insideText)}</p><h2>All tools</h2>${toolList()}<h2>${esc(home.jobsTitle)}</h2><ul>${jobs.map((slug, i) => `<li>${esc(home[`job${i + 1}`])}: ${link(`/tools/${slug}`, nameOf(slug))}</li>`).join('')}</ul><h2>${esc(home.anatomyTitle)}</h2><p>${esc(home.anatomyText)}</p>${[1, 2, 3, 4].map((n) => `<h3>${esc(home[`layer${n}`])}</h3><p>${esc(home[`layer${n}Text`])}</p>`).join('')}<h2>${esc(en.home.faq)}</h2>${questions(siteFaq)}`
  }
  if (path === '/faq') return `<h1>${esc(faq.title ?? '')}</h1><p>${esc(faq.intro ?? '')}</p>${questions(siteFaq)}`
  const info = infoSections[path]
  if (info) {
    const [copy, keys] = info
    const maker = path === '/about' ? `<figure><img src="/images/maker.webp" width="880" height="880" alt="${esc(en.home.makerAlt)}"><figcaption>${esc(en.home.makerName)}, ${esc(en.home.maker)}</figcaption></figure>` : ''
    return `<h1>${esc(copy.title ?? '')}</h1><p>${esc(copy.intro ?? '')}</p>${maker}${keys.map((key) => `<h2>${esc(copy[`${key}Title`] ?? '')}</h2><p>${esc(copy[`${key}Text`] ?? '')}</p>`).join('')}`
  }
  const tool = tools.find((item) => path === `/tools/${item.slug}`)
  const guide = tool && guides[tool.slug]
  const spec = tool && specs[tool.slug]
  if (!tool || !guide || !spec) throw new Error(`No page content for ${path}`)
  const related = tools.filter((item) => item !== tool && item.categories[0] === tool.categories[0])
  return `<h1>${esc(nameOf(tool.slug))}</h1><p>${esc(descOf(tool.slug))}</p>
<dl><dt>Accepted formats</dt><dd>${esc(tool.formats)}</dd><dt>Maximum size</dt><dd>${esc(tool.maxSize)}</dd><dt>You get</dt><dd>${esc(spec.gives)}</dd><dt>Kept</dt><dd>${esc(spec.keeps)}</dd><dt>Changed</dt><dd>${esc(spec.changes)}</dd><dt>Uploaded</dt><dd>0 bytes</dd><dt>Price</dt><dd>Free, no account, no watermark</dd></dl>
<h2>What ${esc(nameOf(tool.slug))} does</h2><p>${esc(guide.answer)}</p><h3>Reach for it to</h3><ul>${spec.uses.map((use) => `<li>${esc(use)}</li>`).join('')}</ul><h3>Good to know</h3><p>${esc(guide.note)}</p>
<h2>How to use it</h2><ol>${guide.steps.map((step) => `<li>${esc(step)}</li>`).join('')}</ol>
<h2>Common questions</h2>${questions(guide.faqs)}
<h2>More ${esc(categoryName(tool.categories[0] ?? ''))}</h2><ul>${related.map((item) => `<li>${link(`/tools/${item.slug}`, nameOf(item.slug))}</li>`).join('')}</ul>`
}

function structuredData(path: string): object[] {
  const url = `${SITE_URL}${path}`
  const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'FileMint', url: `${SITE_URL}/`, logo: `${SITE_URL}/icons/icon-512.png`, founder: { '@type': 'Person', name: en.home.makerName } }
  const site = { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'FileMint', url: `${SITE_URL}/`, inLanguage: ['en', 'ur', 'ar', 'es', 'fr'], publisher: { '@id': organization['@id'] } }
  const app = (name: string, description: string) => ({
    '@type': 'WebApplication',
    name,
    url,
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
    publisher: { '@id': organization['@id'] },
  })
  const faqPage = (pairs: [string, string][]) => ({ '@type': 'FAQPage', mainEntity: pairs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) })

  if (path === '/') return [organization, site, app('FileMint', metaForPath(path)?.description ?? '')]
  const trail = (name: string) => ({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'FileMint', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  })
  if (path === '/faq') return [organization, faqPage(siteFaq), trail('FAQ')]
  const slug = path.match(/^\/tools\/(.+)/)?.[1]
  const guide = slug && guides[slug]
  if (slug && guide) return [organization, app(nameOf(slug), guide.answer), faqPage(guide.faqs), trail(nameOf(slug))]
  return [organization, trail(infoSections[path]?.[0].eyebrow ?? 'FileMint')]
}

function page(shell: string, path: string): string {
  const meta = metaForPath(path)
  if (!meta) throw new Error(`No meta for ${path}`)
  const url = `${SITE_URL}${path}`
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': structuredData(path) }).replaceAll('<', '\\u003c')
  const head = `<title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FileMint" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE_URL}/images/share.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="FileMint. Fresh files, made right here." />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${json}</script>`
  const nav = `<nav>${link('/', 'FileMint')} ${['/about', '/faq', '/privacy', '/security', '/terms'].map((to) => link(to, to === '/faq' ? 'FAQ' : (infoSections[to]?.[0].eyebrow ?? to))).join(' ')}</nav>`
  return strip(shell)
    .replace('</head>', () => `${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root"><div class="static">${nav}<main>${body(path)}</main></div></div>`)
}

/** Removes the default title and description, so each page carries exactly one of each. */
const strip = (shell: string) =>
  shell
    .replace(/\s*<title>.*?<\/title>/s, '')
    .replace(/\s*<meta\s+name="description"[^>]*>/s, '')
    .replace(/\s*<meta\s+property="og:[^>]*>/gs, '')

const robots = `# Everyone is welcome, including search and chatbot crawlers such as
# OAI-SearchBot, GPTBot, Claude-SearchBot, ClaudeBot, PerplexityBot and Bingbot.
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexablePaths.map((path) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n  </url>`).join('\n')}
</urlset>
`

const llms = () => `# FileMint

> FileMint is a free set of ${tools.length} browser tools for PDFs, images, documents and text, made by ${en.home.makerName}. Files are processed on the user's own device and are never uploaded.

- Price: free. No account, no watermark, no trial.
- Languages: English, Urdu, Arabic, Spanish and French.
- Works on phones, tablets and computers, and can be installed as an app.
- Not included: OCR for scanned pages, password recovery and exact layout conversion of complex documents.

${categories
  .map(
    (category) =>
      `## ${categoryName(category.id)}\n\n${tools
        .filter((tool) => tool.categories[0] === category.id)
        .map((tool) => `- [${nameOf(tool.slug)}](${SITE_URL}/tools/${tool.slug}): ${guides[tool.slug]?.answer ?? descOf(tool.slug)} Accepts: ${tool.formats}. Limit: ${tool.maxSize}.`)
        .join('\n')}`,
  )
  .join('\n\n')}

## About FileMint

${['/about', '/faq', '/privacy', '/security', '/terms'].map((path) => `- [${metaForPath(path)?.title}](${SITE_URL}${path}): ${metaForPath(path)?.description}`).join('\n')}
`

export function prerender(): Plugin {
  let out = 'dist'
  return {
    name: 'filemint-prerender',
    apply: 'build',
    configResolved(config) {
      out = join(config.root, config.build.outDir)
      if (config.build.outDir.startsWith('/')) out = config.build.outDir
    },
    writeBundle() {
      const write = (file: string, text: string) => {
        mkdirSync(dirname(join(out, file)), { recursive: true })
        writeFileSync(join(out, file), text)
      }
      const shell = readFileSync(join(out, 'index.html'), 'utf8')
      // The empty shell serves installed and offline visits. 404.html is served with a real 404 status.
      write('app.html', shell.replace('</head>', () => '  <meta name="robots" content="noindex" />\n  </head>'))
      write('404.html', strip(shell).replace('</head>', () => '<title>Page not found | FileMint</title>\n    <meta name="robots" content="noindex" />\n  </head>'))
      for (const path of indexablePaths) write(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, page(shell, path))
      write('sitemap.xml', sitemap())
      write('robots.txt', robots)
      write('llms.txt', llms())
    },
  }
}
