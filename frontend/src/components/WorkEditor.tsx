import { useState, type FormEvent } from 'react'
import type { Artwork, ArtworkInput } from '../api/types'
import { MultiImageUpload } from './ImageUpload'
import { Modal } from './Modal'

interface Props {
  initial?: Artwork
  onSave: (input: ArtworkInput) => Promise<void>
  onDelete?: () => Promise<void>
  onClose: () => void
}

export function WorkEditor({ initial, onSave, onDelete, onClose }: Props) {
  const [form, setForm] = useState<ArtworkInput>({
    title: initial?.title ?? '',
    description: initial?.description ?? null,
    material: initial?.material ?? null,
    technique: initial?.technique ?? null,
    dimensions: initial?.dimensions ?? null,
    year: initial?.year ?? null,
    imageIds: initial?.imageIds ?? [],
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof ArtworkInput>(key: K, value: ArtworkInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const text = (key: 'description' | 'material' | 'technique' | 'dimensions' | 'year') => ({
    value: form[key] ?? '',
    onChange: (e: { target: { value: string } }) => set(key, e.target.value || null),
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSave({ ...form, title: form.title.trim() })
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  async function remove() {
    if (!onDelete || !window.confirm(`„${initial?.title}“ wirklich löschen?`)) return
    try {
      await onDelete()
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal title={initial ? 'Werk bearbeiten' : 'Neues Werk'} onClose={onClose} wide>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <span className="field-label">Fotos (das erste ist das Titelbild)</span>
          <MultiImageUpload value={form.imageIds} onChange={(ids) => set('imageIds', ids)} />
        </div>
        <label className="field">
          <span className="field-label">Titel</span>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} required maxLength={200} />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field-label">Material</span>
            <input {...text('material')} placeholder="z. B. Steinzeug" maxLength={200} />
          </label>
          <label className="field">
            <span className="field-label">Technik</span>
            <input {...text('technique')} placeholder="z. B. gedreht, Seladonglasur" maxLength={200} />
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span className="field-label">Maße</span>
            <input {...text('dimensions')} placeholder="z. B. Ø 14 cm, H 8 cm" maxLength={100} />
          </label>
          <label className="field">
            <span className="field-label">Jahr</span>
            <input {...text('year')} placeholder="2026" maxLength={20} />
          </label>
        </div>
        <label className="field">
          <span className="field-label">Beschreibung</span>
          <textarea rows={4} {...text('description')} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          {onDelete && <button type="button" className="button ghost danger push-left" onClick={remove}>Löschen</button>}
          <button type="button" className="button ghost" onClick={onClose}>Abbrechen</button>
          <button type="submit" className="button" disabled={saving}>{saving ? 'Speichert …' : 'Speichern'}</button>
        </div>
      </form>
    </Modal>
  )
}
