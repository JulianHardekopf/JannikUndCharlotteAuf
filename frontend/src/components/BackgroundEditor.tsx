import { useState } from 'react'
import type { Background, BackgroundType, Mood } from '../api/types'
import { COLOR_PRESETS, GRADIENT_PRESETS, MOOD_ORDER, MOODS, themedStyle } from '../lib/theme'
import { ImageUpload } from './ImageUpload'
import { Modal } from './Modal'

interface Props {
  title?: string
  background: Background
  mood: Mood
  onSave: (background: Background, mood: Mood) => Promise<void>
  onClose: () => void
}

const TYPES: { value: BackgroundType; label: string }[] = [
  { value: 'COLOR', label: 'Farbe' },
  { value: 'GRADIENT', label: 'Verlauf' },
  { value: 'IMAGE', label: 'Bild' },
]

/** Dialog „Hintergrund ändern“: Farbe, Verlauf oder Bild plus Farbstimmung, mit Live-Vorschau. */
export function BackgroundEditor({ title = 'Hintergrund ändern', background, mood, onSave, onClose }: Props) {
  const [bg, setBg] = useState<Background>({
    type: background.type,
    color1: background.color1 ?? '#f7f3ee',
    color2: background.color2 ?? '#e8ddd0',
    angle: background.angle ?? 135,
    imageId: background.imageId ?? null,
  })
  const [currentMood, setMood] = useState<Mood>(mood)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = (patch: Partial<Background>) => setBg((b) => ({ ...b, ...patch }))

  async function save() {
    if (bg.type === 'IMAGE' && !bg.imageId) {
      setError('Bitte ein Bild hochladen.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSave(bg, currentMood)
      onClose()
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} footer={
      <>
        <button type="button" className="button ghost" onClick={onClose}>Abbrechen</button>
        <button type="button" className="button" onClick={save} disabled={saving}>{saving ? 'Speichert …' : 'Speichern'}</button>
      </>
    }>
      <div className="bg-preview" style={themedStyle(bg, currentMood)}>
        <div className="bg-preview-card">
          <strong>Vorschau</strong>
          <span>So wirkt Text auf diesem Hintergrund.</span>
        </div>
      </div>

      <div className="segmented" role="radiogroup" aria-label="Art des Hintergrunds">
        {TYPES.map((t) => (
          <button key={t.value} type="button" role="radio" aria-checked={bg.type === t.value}
                  className={bg.type === t.value ? 'active' : ''} onClick={() => update({ type: t.value })}>
            {t.label}
          </button>
        ))}
      </div>

      {bg.type === 'COLOR' && (
        <div className="field">
          <span className="field-label">Farbe</span>
          <div className="swatches">
            {COLOR_PRESETS.map((c) => (
              <button key={c} type="button" className={`swatch ${bg.color1 === c ? 'selected' : ''}`}
                      style={{ background: c }} onClick={() => update({ color1: c })} aria-label={c} />
            ))}
            <input type="color" value={bg.color1 ?? '#f7f3ee'} onChange={(e) => update({ color1: e.target.value })}
                   aria-label="Eigene Farbe" />
          </div>
        </div>
      )}

      {bg.type === 'GRADIENT' && (
        <>
          <div className="field">
            <span className="field-label">Vorschläge</span>
            <div className="swatches">
              {GRADIENT_PRESETS.map(([a, b]) => (
                <button key={a + b} type="button" className="swatch"
                        style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                        onClick={() => update({ color1: a, color2: b })} aria-label={`${a} bis ${b}`} />
              ))}
            </div>
          </div>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Von</span>
              <input type="color" value={bg.color1 ?? '#f7f3ee'} onChange={(e) => update({ color1: e.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">Nach</span>
              <input type="color" value={bg.color2 ?? '#e8ddd0'} onChange={(e) => update({ color2: e.target.value })} />
            </label>
            <label className="field grow">
              <span className="field-label">Richtung ({bg.angle}°)</span>
              <input type="range" min={0} max={360} step={5} value={bg.angle ?? 135}
                     onChange={(e) => update({ angle: Number(e.target.value) })} />
            </label>
          </div>
        </>
      )}

      {bg.type === 'IMAGE' && (
        <div className="field">
          <span className="field-label">Hintergrundbild</span>
          <ImageUpload value={bg.imageId ?? null} onChange={(id) => update({ imageId: id })} label="Bild" />
        </div>
      )}

      <div className="field">
        <span className="field-label">Farbstimmung</span>
        <div className="mood-picker">
          {MOOD_ORDER.map((m) => (
            <button key={m} type="button" className={`mood-chip ${currentMood === m ? 'selected' : ''}`}
                    style={{ background: MOODS[m].surface, color: MOODS[m].text, borderColor: MOODS[m].accent }}
                    onClick={() => setMood(m)}>
              <span className="mood-dot" style={{ background: MOODS[m].accent }} />
              {MOODS[m].label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}
    </Modal>
  )
}
