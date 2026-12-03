import { useState, type FormEvent, type ReactNode } from 'react'
import { api } from '../api/client'
import type { SectionKey, SiteSection } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { useAsync } from '../lib/useAsync'
import { themedStyle } from '../lib/theme'
import { BackgroundEditor } from './BackgroundEditor'
import { Modal } from './Modal'

/** Kopfbereich eines Reiters mit Titel, Einleitung und wählbarem Hintergrund. */
export function SectionHero({ sectionKey, children }: { sectionKey: SectionKey; children?: ReactNode }) {
  const { canEdit } = useAuth()
  const { data: section, setData } = useAsync(() => api.section(sectionKey), [sectionKey])
  const [editing, setEditing] = useState<'text' | 'background' | null>(null)
  const editable = canEdit(sectionKey)

  if (!section) {
    return <section className="hero hero-loading" />
  }

  const save = async (patch: Partial<SiteSection>) => {
    const next = { ...section, ...patch }
    const saved = await api.updateSection(sectionKey, {
      title: next.title, intro: next.intro, mood: next.mood, background: next.background,
    })
    setData(saved)
  }

  return (
    <section className="hero" style={themedStyle(section.background, section.mood)}>
      <div className="hero-inner">
        <h1>{section.title}</h1>
        {section.intro && <p className="hero-intro">{section.intro}</p>}
        {children}
        {editable && (
          <div className="edit-bar">
            <button type="button" className="button small secondary" onClick={() => setEditing('text')}>Text bearbeiten</button>
            <button type="button" className="button small secondary" onClick={() => setEditing('background')}>Hintergrund ändern</button>
          </div>
        )}
      </div>

      {editing === 'background' && (
        <BackgroundEditor background={section.background} mood={section.mood}
                          onSave={(background, mood) => save({ background, mood })}
                          onClose={() => setEditing(null)} />
      )}
      {editing === 'text' && (
        <SectionTextEditor section={section} onSave={save} onClose={() => setEditing(null)} />
      )}
    </section>
  )
}

function SectionTextEditor({ section, onSave, onClose }: {
  section: SiteSection
  onSave: (patch: Partial<SiteSection>) => Promise<void>
  onClose: () => void
}) {
  const [title, setTitle] = useState(section.title)
  const [intro, setIntro] = useState(section.intro ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({ title, intro: intro || null })
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Modal title="Text bearbeiten" onClose={onClose}>
      <form onSubmit={submit} className="form">
        <label className="field">
          <span className="field-label">Überschrift</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
        </label>
        <label className="field">
          <span className="field-label">Einleitung</span>
          <textarea value={intro} onChange={(e) => setIntro(e.target.value)} rows={4} maxLength={10000} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="button ghost" onClick={onClose}>Abbrechen</button>
          <button type="submit" className="button" disabled={saving}>{saving ? 'Speichert …' : 'Speichern'}</button>
        </div>
      </form>
    </Modal>
  )
}
