import { useEffect, useMemo, useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react'
import { TILT, placeRing, type Place } from '../../brand/ring'
import { sheetBitmaps } from '../../brand/raster'
import { toolsForFile } from '../../data/fileMatches'
import { getCategory, tools } from '../../data/tools'
import { setPendingFile } from '../../lib/pendingFile'
import { clamp, mix, reducedMotion, span, useScrub } from '../../lib/scroll'
import { useToolSearch } from '../../lib/useToolSearch'
import { cn } from '../../lib/utils'
import { Button } from '../glass/button'
import { Sheet } from '../brand/Sheet'

const COUNT = tools.length * 3
const STEP = (Math.PI * 2) / COUNT
const FRONT = Math.PI / 2
/** 7 shares no factor with 31, so neighbours are never the same kind of file. */
const toolAt = (index: number) => (((index % COUNT) + COUNT) * 7) % tools.length
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

export function RingHero() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const promise = useRef<HTMLDivElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const found = useToolSearch(query)
  const matches = useMemo(() => (file ? toolsForFile(file) : query.trim() ? found : null), [file, query, found])

  const ring = useRef({
    spin: 0.4,
    target: null as number | null,
    restUntil: 0,
    front: -1,
    hover: -1,
    rise: 0,
    pass: 0,
    entered: 0,
    drag: null as { x: number; spin: number; moved: boolean } | null,
    lift: new Float32Array(COUNT),
    places: [] as Place[],
    matches: null as Set<number> | null,
    size: { cx: 0, cy: 0, w: 0, h: 0, radius: 1 },
  })

  const turnTo = (index: number) => {
    const state = ring.current
    state.target = state.spin + wrap(FRONT - index * STEP - state.spin)
    state.restUntil = performance.now() + 7000
  }
  const step = (direction: 1 | -1) => {
    const state = ring.current
    let index = state.front
    for (let i = 0; i < COUNT; i += 1) {
      index += direction
      if (!state.matches || state.matches.has(toolAt(index))) break
    }
    turnTo(index)
  }

  useEffect(() => setPendingFile(null), [])

  useEffect(() => {
    const state = ring.current
    state.matches = matches?.length ? new Set(matches.map((tool) => tools.indexOf(tool))) : null
    if (!matches?.length) return
    const best = tools.indexOf(matches[0])
    let nearest = 0
    let distance = Infinity
    for (let i = 0; i < COUNT; i += 1) {
      const away = Math.abs(wrap(FRONT - i * STEP - state.spin))
      if (toolAt(i) === best && away < distance) [nearest, distance] = [i, away]
    }
    turnTo(nearest)
  }, [matches])

  useScrub(section, ({ pin }) => {
    if (reducedMotion()) return
    const state = ring.current
    state.rise = span(pin, 0.1, 0.36)
    state.pass = span(pin, 0.56, 0.75)
    const away = span(pin, 0.06, 0.18)
    const inside = span(pin, 0.3, 0.36) * (1 - span(pin, 0.53, 0.59))
    // The promise is inked in word by word, then holds.
    const words = promise.current?.querySelectorAll<HTMLElement>('[data-word]') ?? []
    const inked = clamp((pin - 0.33) / 0.13) * (words.length + 5)
    words.forEach((word, index) => {
      word.style.opacity = String(mix(0.14, 1, clamp((inked - index) / 5)))
    })
    for (const [element, opacity, y] of [
      [top.current, 1 - away, -40 * away],
      [preview.current, 1 - away, 0],
      [promise.current, inside, 0],
    ] as const) {
      if (!element) continue
      element.style.opacity = String(opacity)
      element.style.visibility = opacity < 0.02 ? 'hidden' : 'visible'
      element.style.translate = `0 ${y}px`
    }
  })

  useEffect(() => {
    const element = canvas.current
    const host = section.current
    const context = element?.getContext('2d')
    if (!element || !host || !context) return
    const still = reducedMotion()
    const state = ring.current
    let bitmaps = new Map<string, HTMLCanvasElement>()
    let frame = 0
    let last = 0
    let ratio = 1
    let view = { w: 0, h: 0 }
    let tilt = TILT
    let centre = 0
    let base = { cy: 0, radius: 0, sheet: 0, open: 0 }

    const layout = () => {
      const w = element.clientWidth
      const h = element.clientHeight
      ratio = Math.min(2, window.devicePixelRatio)
      element.width = w * ratio
      element.height = h * ratio
      view = { w, h }
      const narrow = w < 700
      const radius = clamp(w * 0.4, 236, 620)
      const sheet = clamp(w * 0.038, 34, 56)
      const words = (top.current?.offsetTop ?? 0) + (top.current?.offsetHeight ?? 0)
      // Tilt is as steep as the room under the words allows, so the back of the ring never reaches them.
      const room = (h - (narrow ? 40 : 34) - words - sheet) / (radius * 2.1)
      tilt = Math.asin(clamp(room, 0.12, Math.sin(narrow ? (25 * Math.PI) / 180 : TILT)))
      const near = 4 / (4 - Math.cos(tilt))
      const drop = Math.sin(tilt) * radius * near
      // A window shorter than the stage pins its lower part, so the raised ring centres in what is left under the bar.
      const seen = Math.min(h, window.innerHeight) - 72
      centre = h - seen / 2 + 2
      promise.current?.style.setProperty('top', `${centre - h / 2}px`)
      promise.current?.style.setProperty('bottom', `${h / 2 - centre}px`)
      // Phones let the ring run off both sides, so the words inside it stay large.
      const open = narrow ? w * 0.5 - sheet * 0.62 : Math.max(175, Math.min(w, h - 96, seen - 24) * 0.5 - sheet * (4 / 3) - 14)
      // The promise stays inside the open middle of the raised ring.
      promise.current?.style.setProperty('--inside', `${open * 1.5}px`)
      base = { cy: h - drop - (narrow ? 40 : 34), radius, sheet, open }
      // The preview sits between the words and the front of the ring, as large as that gap allows.
      const caption = 64
      const bottom = base.cy + drop - sheet * (4 / 3) * near * 1.16 - caption - 12
      const height = clamp(bottom - words - 12, 96, Math.min(300, h * 0.34))
      preview.current?.style.setProperty('--sheet-w', `${height * 0.75}px`)
      preview.current?.style.setProperty('top', `${bottom - height}px`)
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      const loading = document.documentElement.classList.contains('is-loading')
      if (!loading) state.entered = still ? 1 : Math.min(1, state.entered + dt / 1.25)
      const enter = 1 - (1 - state.entered) ** 4

      if (state.target !== null) {
        const gap = state.target - state.spin
        state.spin += still ? gap : gap * Math.min(1, dt * 7)
        if (Math.abs(gap) < 0.002) state.target = null
      } else if (!still && !state.drag && state.hover < 0 && !state.matches && now > state.restUntil) {
        state.spin += 0.02 * dt
      }
      const spin = state.spin + state.rise * 1.1 + state.pass * 0.5 - (1 - enter) * 1.6

      const { w, h } = view
      const radius = mix(mix(base.radius, base.open, state.rise) * mix(0.12, 1, enter), Math.hypot(w, h) * 1.1, state.pass ** 1.6)
      const cx = w / 2
      const cy = mix(base.cy, centre, state.rise)
      const sheetW = base.sheet * mix(1, 2.6, state.pass)
      const sheetH = (sheetW * 4) / 3
      state.size = { cx, cy, w: sheetW, h: sheetH, radius }
      state.places = placeRing(COUNT, spin, state.rise, radius, tilt)

      const front = ((Math.round((FRONT - spin) / STEP) % COUNT) + COUNT) % COUNT
      state.front = front
      const picked = state.hover >= 0 ? state.hover : front
      if (state.rise < 0.02 && state.target === null) setActive(toolAt(picked))

      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, element.width, element.height)
      for (const place of state.places) {
        const tool = toolAt(place.index)
        const bitmap = bitmaps.get(tools[tool].slug)
        if (!bitmap) continue
        const wanted = place.index === picked && state.rise < 0.4 ? 1 : 0
        state.lift[place.index] += (wanted - state.lift[place.index]) * Math.min(1, dt * 12)
        const [a, b, c, d, e, f] = place.matrix
        context.setTransform(a * ratio, b * ratio, c * ratio, d * ratio, (cx + e) * ratio, (cy + f) * ratio)
        context.globalAlpha = place.fog * Math.min(1, enter * 1.5) * (state.matches && !state.matches.has(tool) ? 0.14 : 1)
        context.drawImage(bitmap, -sheetW / 2, -sheetH * (1 + state.lift[place.index] * 0.2), sheetW, sheetH)
      }
      frame = requestAnimationFrame(draw)
    }

    const resize = new ResizeObserver(layout)
    resize.observe(element)
    if (top.current) resize.observe(top.current)
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visible.observe(host)
    void sheetBitmaps().then((map) => {
      bitmaps = map
    })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visible.disconnect()
    }
  }, [])

  /** Which sheet is under the pointer, nearest first. */
  const sheetUnder = (event: ReactPointerEvent) => {
    const state = ring.current
    const box = event.currentTarget.getBoundingClientRect()
    const { cx, cy, w, h } = state.size
    for (let i = state.places.length - 1; i >= 0; i -= 1) {
      const [a, b, c, d, e, f] = state.places[i].matrix
      const x = event.clientX - box.left - cx - e
      const y = event.clientY - box.top - cy - f
      const det = a * d - b * c
      if (Math.abs(det) < 0.05) continue
      const u = (d * x - c * y) / det
      const v = (a * y - b * x) / det
      if (Math.abs(u) < w / 2 && v < 0 && v > -h * 1.15) return state.places[i].index
    }
    return -1
  }

  const choose = (next: File | undefined) => {
    if (!next) return
    setFile(next)
    setQuery('')
    setPendingFile(next)
  }
  const clearFile = () => {
    setFile(null)
    setPendingFile(null)
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    choose(event.dataTransfer.files[0])
  }

  const tool = tools[active]
  const note = file
    ? t('home.fits', { name: file.name })
    : matches
      ? matches.length
        ? t('home.found', { count: matches.length })
        : t('home.none')
      : ''

  return (
    <section
      ref={section}
      className="relative h-[420vh] motion-reduce:h-auto"
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
      }}
      onDrop={onDrop}
    >
      <div className="sticky top-[min(0px,calc(100svh-600px))] h-svh min-h-[600px] overflow-hidden motion-reduce:relative">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="absolute inset-0 size-full touch-pan-y"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            ring.current.drag = { x: event.clientX, spin: ring.current.spin, moved: false }
          }}
          onPointerMove={(event) => {
            const state = ring.current
            if (state.drag) {
              const dx = event.clientX - state.drag.x
              if (Math.abs(dx) > 5) state.drag.moved = true
              if (state.drag.moved) {
                state.target = null
                state.hover = -1
                state.spin = state.drag.spin - dx / (state.size.radius * 1.3)
              }
              return
            }
            state.hover = event.pointerType === 'mouse' && state.rise < 0.02 ? sheetUnder(event) : -1
            event.currentTarget.style.cursor = state.hover >= 0 ? 'pointer' : ''
          }}
          onPointerUp={(event) => {
            const { drag } = ring.current
            ring.current.drag = null
            ring.current.restUntil = performance.now() + 2500
            if (drag?.moved || ring.current.rise > 0.02) return
            const index = sheetUnder(event)
            if (index < 0) return
            // A mouse has already seen the preview. A finger gets it first, then opens from the big sheet.
            if (event.pointerType === 'mouse') navigate(`/tools/${tools[toolAt(index)].slug}`)
            else turnTo(index)
          }}
          onPointerCancel={() => {
            ring.current.drag = null
          }}
          onPointerLeave={() => {
            ring.current.hover = -1
          }}
        />

        <div ref={top} className="pointer-events-none relative z-10 px-5 pt-[clamp(6rem,13.5vh,9rem)] text-center">
          <h1 className="type-display mx-auto max-w-[16ch] text-[2.6rem] sm:max-w-none sm:text-[clamp(2.9rem,min(5.6vw,9.4vh),5.5rem)]">{t('home.title')}</h1>
          <p className="mx-auto mt-4 max-w-[36em] text-[17px] leading-7 text-balance text-muted sm:mt-5 sm:text-lg">{t('home.subtitle')}</p>
          <form
            className="pointer-events-auto mx-auto mt-6 flex h-15 max-w-[34rem] items-center gap-1 rounded-leaf border-[1.5px] border-muted bg-canvas p-1.5 ps-4 transition-colors hover:border-ink focus-within:border-ink dark:bg-surface"
            onSubmit={(event) => {
              event.preventDefault()
              if (matches?.[0]) navigate(`/tools/${matches[0].slug}`)
            }}
          >
            {file ? (
              <>
                <span className="min-w-0 flex-1 truncate text-start font-medium">{file.name}</span>
                <Button type="button" variant="ghost" size="icon" onClick={clearFile} aria-label={t('common.remove')}>
                  <X />
                </Button>
              </>
            ) : (
              <>
                <Search className="size-5 shrink-0 text-ink" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label={t('home.searchLabel')}
                  placeholder={t('home.searchPlaceholder')}
                  autoComplete="off"
                  className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-ink-soft"
                />
                <Button type="button" className="h-11 px-4" onClick={() => fileInput.current?.click()}>
                  <Plus className="max-sm:hidden" />
                  {t('home.addFile')}
                </Button>
              </>
            )}
            <input ref={fileInput} type="file" className="hidden" onChange={(event) => choose(event.target.files?.[0])} />
          </form>
          <p className="mt-2.5 h-5 truncate text-sm text-muted" aria-live="polite">
            {note}
          </p>
        </div>

        <div ref={preview} className="pointer-events-none absolute inset-x-0 z-10 mx-auto flex w-[min(20rem,90vw)] flex-col items-center">
          <Link
            to={`/tools/${tool.slug}`}
            className={cn('pointer-events-auto block w-(--sheet-w) transition-[opacity,translate] duration-700 hover:-translate-y-1.5', 'in-[.is-loading]:translate-y-6 in-[.is-loading]:opacity-0')}
            aria-label={`${t(tool.nameKey)}. ${t('common.open')}`}
          >
            <Sheet key={tool.slug} slug={tool.slug} live className="animate-fade-in" />
          </Link>
          <div className="pointer-events-auto mt-3 flex h-[52px] w-full items-center justify-between gap-2 bg-canvas/80 in-[.is-loading]:opacity-0">
            <Button variant="ghost" size="icon" onClick={() => step(-1)} aria-label={t('home.previous')}>
              <ChevronLeft className="size-5 rtl:-scale-x-100" />
            </Button>
            <span className="min-w-0 text-center leading-tight">
              <span className="block truncate font-display text-lg font-medium tracking-[-0.03em]">{t(tool.nameKey)}</span>
              <span className="block text-sm text-muted">{t(getCategory(tool.categories[0]).nameKey)}</span>
            </span>
            <Button variant="ghost" size="icon" onClick={() => step(1)} aria-label={t('home.next')}>
              <ChevronRight className="size-5 rtl:-scale-x-100" />
            </Button>
          </div>
        </div>

        <div
          ref={promise}
          className="pointer-events-none invisible absolute inset-x-0 z-10 grid place-items-center text-center opacity-0 motion-reduce:hidden"
        >
          <div className="w-(--inside)">
          <h2 className="type-display mx-auto rtl:w-[80%] text-[min(calc(var(--inside)/9),3.4rem)] rtl:text-[min(calc(var(--inside)/10.5),2.9rem)] text-balance"><Words text={t('home.insideTitle')} /></h2>
          <p className="mx-auto mt-[0.9em] w-[78%] text-[clamp(13px,calc(var(--inside)/27),17px)] leading-[1.6] text-balance text-muted">
              <Words text={t('home.insideText')} />
            </p>
          </div>
        </div>

        {dragging && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-brand-300/95 text-pine animate-fade-in">
            <p className="type-display text-5xl sm:text-7xl">{t('home.dropActive')}</p>
          </div>
        )}
      </div>
      <div className="container-page hidden py-24 text-center motion-reduce:block">
        <h2 className="section-title">{t('home.insideTitle')}</h2>
        <p className="mx-auto mt-5 max-w-[34em] text-lg text-muted">{t('home.insideText')}</p>
      </div>
    </section>
  )
}

function Words({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <span key={index}>
      <span data-word className="whitespace-nowrap">{word}</span>{' '}
    </span>
  ))
}
