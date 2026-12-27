import { markLeaf, markPage } from '../brand/sheets'
import { sheetBitmaps } from '../brand/raster'

const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const IN_OUT = 'cubic-bezier(0.7, 0, 0.2, 1)'
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * A page fills with ink as the site really loads, a leaf is cut out of it, then the mint shutter lifts
 * while the finished mark flies to its place in the header and the ring opens behind it.
 */
export async function playPreloader() {
  const root = document.documentElement
  const loader = document.getElementById('loader')
  const finish = () => {
    root.classList.remove('is-loading')
    loader?.remove()
  }
  const svg = loader?.querySelector('svg')
  const fill = loader?.querySelector<SVGRectElement>('clipPath rect')
  const page = loader?.querySelector<SVGPathElement>('[data-page]')
  const leaf = loader?.querySelector<SVGPathElement>('[data-leaf]')
  const vein = loader?.querySelector<SVGPathElement>('[data-vein]')
  const count = loader?.querySelector('b')
  if (!loader || !svg || !fill || !page || !leaf || !vein || !count || !root.classList.contains('is-loading') || document.hidden) {
    finish()
    return
  }

  try {
    // Real progress: the app has arrived (40), then fonts (20), then the 31 sheets (40).
    let loaded = 40
    let shown = 0
    const fonts = document.fonts.load("500 1em 'Funnel Display Variable'").then(() => {
      loaded += 20
    })
    let drawn = 0
    const art = window.location.pathname === '/'
      ? sheetBitmaps((done, total) => {
          loaded += ((done - drawn) / total) * 40
          drawn = done
        })
      : Promise.resolve().then(() => {
          loaded += 40
        })
    void Promise.allSettled([fonts, art, wait(2500)])
    const deadline = performance.now() + 2500
    await new Promise<void>((resolve) => {
      let last = performance.now()
      const tick = (now: number) => {
        const goal = now > deadline ? 100 : Math.round(loaded)
        shown = Math.min(goal, shown + ((now - last) / 650) * 100)
        last = now
        fill.style.transform = `translateY(${100 - shown}%)`
        count.textContent = `${Math.floor(shown)}%`
        if (shown >= 100) resolve()
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })

    count.animate({ opacity: [1, 0], translate: ['0 0', '0 8px'] }, { duration: 180, fill: 'forwards' })
    leaf.animate(
      { transform: ['translate(19px, 50px) scale(0) translate(-19px, -50px)', 'translate(19px, 50px) scale(1) translate(-19px, -50px)'] },
      { duration: 380, easing: OUT, fill: 'forwards' },
    )
    await vein.animate({ opacity: [0, 1] }, { delay: 180, duration: 160, fill: 'both' }).finished
    await wait(160)

    // From here the leaf is a real hole, so the mark can leave the mint behind.
    page.setAttribute('d', markPage + markLeaf)
    leaf.remove()
    const target = document.querySelector('.logo-mark')?.getBoundingClientRect()
    const from = svg.getBoundingClientRect()
    const [back, front] = Array.from(loader.querySelectorAll('i'))
    const lift = { clipPath: ['inset(0 0 0 0)', 'inset(0 0 100% 0)'] }
    const ink = getComputedStyle(document.body).color
    front.animate(lift, { duration: 620, easing: IN_OUT, fill: 'forwards' })
    const gone = back.animate(lift, { delay: 80, duration: 620, easing: IN_OUT, fill: 'both' }).finished
    if (target?.width) {
      svg.animate(
        {
          transform: ['none', `translate(${target.left - from.left}px, ${target.top - from.top}px) scale(${target.width / from.width})`],
          color: ['#12372a', ink],
        },
        { duration: 700, easing: IN_OUT, fill: 'forwards' },
      )
    } else svg.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' })
    await gone
  } catch (error) {
    console.error('Preloader stopped early', error)
  } finally {
    finish()
  }
}
