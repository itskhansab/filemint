import { useEffect, useRef } from 'react'

/** One tooltip for the whole site: any element with `data-tip` gets it on hover and keyboard focus. */
export function Tips() {
  const tip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = tip.current
    if (!box) return
    let timer = 0
    const hide = () => {
      clearTimeout(timer)
      if (box.matches(':popover-open')) box.hidePopover()
    }
    const show = (event: Event) => {
      const target = (event.target as Element).closest?.<HTMLElement>('[data-tip]')
      hide()
      if (!target?.dataset.tip) return
      if (event.type === 'pointerover' && (event as PointerEvent).pointerType !== 'mouse') return
      if (event.type === 'focusin' && !target.matches(':focus-visible')) return
      // A shortened name only needs a tip when it is really cut off.
      if (target.classList.contains('truncate') && target.scrollWidth <= target.clientWidth) return
      timer = window.setTimeout(() => {
        if (!target.isConnected || target.getAttribute('aria-expanded') === 'true') return
        box.textContent = target.dataset.tip ?? ''
        box.showPopover()
        const at = target.getBoundingClientRect()
        const left = at.left + at.width / 2 - box.offsetWidth / 2
        const below = at.bottom + 8
        box.style.left = `${Math.max(8, Math.min(left, window.innerWidth - box.offsetWidth - 8))}px`
        box.style.top = `${below + box.offsetHeight > window.innerHeight - 8 ? at.top - box.offsetHeight - 8 : below}px`
      }, 350)
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && hide()
    document.addEventListener('pointerover', show)
    document.addEventListener('focusin', show)
    document.addEventListener('focusout', hide)
    document.addEventListener('pointerdown', hide)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', hide, { passive: true, capture: true })
    return () => {
      hide()
      document.removeEventListener('pointerover', show)
      document.removeEventListener('focusin', show)
      document.removeEventListener('focusout', hide)
      document.removeEventListener('pointerdown', hide)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', hide, { capture: true })
    }
  }, [])

  return <div ref={tip} popover="manual" role="tooltip" className="fixed inset-auto m-0 max-w-72 rounded-tl-[9px] rounded-tr-[3px] rounded-br-[9px] rounded-bl-[3px] bg-primary px-2.5 py-1.5 text-[13px] leading-snug font-medium text-primary-foreground" />
}
