import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { imageUrl } from '../api/client'

interface Props {
  imageIds: string[]
  startIndex?: number
  onClose: () => void
  caption?: ReactNode
}

/** Vollbild-Ansicht mit Pfeiltasten, Wischen und Esc. */
export function Lightbox({ imageIds, startIndex = 0, onClose, caption }: Props) {
  const [index, setIndex] = useState(startIndex)
  const touchStart = useRef<number | null>(null)
  const count = imageIds.length

  const go = useCallback((delta: number) => {
    setIndex((i) => (i + delta + count) % count)
  }, [count])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [go, onClose])

  // Nachbarbilder vorladen
  useEffect(() => {
    if (count < 2) return
    for (const d of [1, -1]) {
      const img = new Image()
      img.src = imageUrl(imageIds[(index + d + count) % count])
    }
  }, [index, imageIds, count])

  if (count === 0) return null

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true"
         onTouchStart={(e) => { touchStart.current = e.touches[0].clientX }}
         onTouchEnd={(e) => {
           if (touchStart.current === null) return
           const dx = e.changedTouches[0].clientX - touchStart.current
           if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
           touchStart.current = null
         }}>
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="Schließen">✕</button>
      <div className="lightbox-stage" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
        <img key={imageIds[index]} src={imageUrl(imageIds[index])} alt="" className="lightbox-image" />
      </div>
      {count > 1 && (
        <>
          <button type="button" className="lightbox-nav prev" onClick={() => go(-1)} aria-label="Vorheriges Bild">‹</button>
          <button type="button" className="lightbox-nav next" onClick={() => go(1)} aria-label="Nächstes Bild">›</button>
        </>
      )}
      <div className="lightbox-caption">
        {caption}
        {count > 1 && <span className="lightbox-count">{index + 1} / {count}</span>}
      </div>
    </div>,
    document.body,
  )
}
