import { useRef, useState } from 'react'
import { api, imageUrl } from '../api/client'

interface SingleProps {
  value: string | null
  onChange: (id: string | null) => void
  label?: string
}

/** Ein einzelnes Bild hochladen (z. B. Titelbild oder Hintergrund). */
export function ImageUpload({ value, onChange, label = 'Bild' }: SingleProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const uploaded = await api.uploadImage(file)
      onChange(uploaded.id)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="image-upload">
      {value ? (
        <img src={imageUrl(value, 'thumb')} alt="" className="image-upload-preview" />
      ) : (
        <div className="image-upload-empty">Kein {label}</div>
      )}
      <div className="image-upload-actions">
        <button type="button" className="button secondary" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? 'Lädt hoch …' : value ? `${label} ersetzen` : `${label} wählen`}
        </button>
        {value && (
          <button type="button" className="button ghost" onClick={() => onChange(null)} disabled={busy}>Entfernen</button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
      {error && <p className="form-error">{error}</p>}
    </div>
  )
}

interface MultiProps {
  value: string[]
  onChange: (ids: string[]) => void
}

/** Mehrere Fotos hochladen, sortieren und entfernen (für Werke). */
export function MultiImageUpload({ value, onChange }: MultiProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return
    setError(null)
    setBusy(files.length)
    const ids = [...value]
    for (const file of Array.from(files)) {
      try {
        const uploaded = await api.uploadImage(file)
        ids.push(uploaded.id)
        onChange([...ids])
      } catch (e) {
        setError(`${file.name}: ${(e as Error).message}`)
      } finally {
        setBusy((b) => b - 1)
      }
    }
    if (inputRef.current) inputRef.current.value = ''
  }

  function move(index: number, delta: number) {
    const next = [...value]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <div className="multi-upload">
      <div className="multi-upload-grid">
        {value.map((id, i) => (
          <figure key={id} className="multi-upload-item">
            <img src={imageUrl(id, 'thumb')} alt="" />
            {i === 0 && <span className="badge">Titelbild</span>}
            <div className="multi-upload-tools">
              <button type="button" className="icon-button small" onClick={() => move(i, -1)} disabled={i === 0}
                      aria-label="Nach vorne">←</button>
              <button type="button" className="icon-button small" onClick={() => onChange(value.filter((v) => v !== id))}
                      aria-label="Entfernen">✕</button>
              <button type="button" className="icon-button small" onClick={() => move(i, 1)}
                      disabled={i === value.length - 1} aria-label="Nach hinten">→</button>
            </div>
          </figure>
        ))}
        <button type="button" className="multi-upload-add" onClick={() => inputRef.current?.click()} disabled={busy > 0}>
          {busy > 0 ? `Lädt hoch … (${busy})` : '+ Fotos'}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
      {error && <p className="form-error">{error}</p>}
    </div>
  )
}
