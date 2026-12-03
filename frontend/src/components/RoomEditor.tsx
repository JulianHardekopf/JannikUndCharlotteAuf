import { useState, type FormEvent } from 'react'
import type { Background, Mood, RoomInput } from '../api/types'
import { Modal } from './Modal'

interface Props {
  initial?: { title: string; description: string | null; mood: Mood; background: Background }
  onSave: (input: RoomInput) => Promise<void>
  onClose: () => void
}

/** Titel und Beschreibung eines Raums. Den Hintergrund ändert man separat. */
export function RoomEditor({ initial, onSave, onClose }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        mood: initial?.mood ?? 'LIGHT',
        background: initial?.background ?? { type: 'GRADIENT', color1: '#efe9e1', color2: '#d9cbbb', angle: 160 },
      })
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Modal title={initial ? 'Raum bearbeiten' : 'Neuer Raum'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Titel</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200}
                 placeholder="z. B. Seladon-Serie" />
        </label>
        <label className="field">
          <span className="field-label">Beschreibung</span>
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        {!initial && <p className="hint">Den Hintergrund kannst du danach im Raum mit „Hintergrund ändern“ wählen.</p>}
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="button ghost" onClick={onClose}>Abbrechen</button>
          <button type="submit" className="button" disabled={saving}>{saving ? 'Speichert …' : 'Speichern'}</button>
        </div>
      </form>
    </Modal>
  )
}
