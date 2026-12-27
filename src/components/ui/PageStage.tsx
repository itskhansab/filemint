import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { renderPdfPageToCanvas } from '../../lib/pdf'
import { usePdf } from './PageGrid'

/** One page drawn large, exactly in its own shape, so what is laid over it lands in the same place in the file. */
export function PageStage({ file, page, children, stageRef }: { file: File; page: number; children?: ReactNode; stageRef?: Ref<HTMLDivElement> }) {
  const pdf = usePdf(file)
  const sheet = useRef<HTMLSpanElement>(null)
  const [ratio, setRatio] = useState(210 / 297)
  useEffect(() => {
    if (!pdf) return
    let gone = false
    const draw = async () => {
      try {
        const base = (await pdf.getPage(page)).getViewport({ scale: 1 })
        const canvas = await renderPdfPageToCanvas(pdf, page, 640 / base.width)
        if (gone) return
        canvas.className = 'block size-full'
        setRatio(base.width / base.height)
        sheet.current?.replaceChildren(canvas)
      } catch {
        // The settings still work without a picture of the page.
      }
    }
    void draw()
    return () => {
      gone = true
    }
  }, [pdf, page])
  return (
    <div ref={stageRef} dir="ltr" className="relative w-full self-start bg-white outline outline-line" style={{ aspectRatio: ratio }}>
      <span ref={sheet} aria-hidden="true" className="absolute inset-0" />
      {children}
    </div>
  )
}
