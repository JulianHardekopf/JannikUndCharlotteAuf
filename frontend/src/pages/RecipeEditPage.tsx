import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Ingredient, RecipeInput } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { ImageUpload } from '../components/ImageUpload'
import { NotFoundPage } from './NotFoundPage'

const EMPTY: RecipeInput = {
  title: '', description: null, servings: 2, durationMinutes: null, coverImageId: null,
  ingredients: [{ amount: '', name: '' }], steps: [''], tags: [],
}

export function RecipeEditPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { canEdit, me } = useAuth()
  const [form, setForm] = useState<RecipeInput>(EMPTY)
  const [tagText, setTagText] = useState('')
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isNew) return
    api.recipe(Number(id)).then((r) => {
      setForm({
        title: r.title, description: r.description, servings: r.servings, durationMinutes: r.durationMinutes,
        coverImageId: r.coverImageId,
        ingredients: r.ingredients.length ? r.ingredients : [{ amount: '', name: '' }],
        steps: r.steps.length ? r.steps : [''], tags: r.tags,
      })
      setTagText(r.tags.join(', '))
    }).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [id, isNew])

  if (me && !canEdit('cookbook')) return <NotFoundPage message="Zum Bearbeiten bitte als Jannik anmelden." />
  if (loading) return <div className="page-container"><p className="muted">Lädt …</p></div>

  const set = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const setIngredient = (i: number, patch: Partial<Ingredient>) =>
    set('ingredients', form.ingredients.map((ing, idx) => (idx === i ? { ...ing, ...patch } : ing)))
  const setStep = (i: number, text: string) => set('steps', form.steps.map((s, idx) => (idx === i ? text : s)))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const input: RecipeInput = {
      ...form,
      title: form.title.trim(),
      ingredients: form.ingredients
        .filter((i) => i.name.trim())
        .map((i) => ({ amount: i.amount?.trim() || null, name: i.name.trim() })),
      steps: form.steps.map((s) => s.trim()).filter(Boolean),
      tags: tagText.split(',').map((t) => t.trim()).filter(Boolean),
    }
    try {
      const saved = isNew ? await api.createRecipe(input) : await api.updateRecipe(Number(id), input)
      navigate(`/kochbuch/${saved.id}`)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <div className="page-container narrow">
      <Link to={isNew ? '/kochbuch' : `/kochbuch/${id}`} className="back-link">← Zurück</Link>
      <h1>{isNew ? 'Neues Rezept' : 'Rezept bearbeiten'}</h1>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Titel</span>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} required maxLength={200} />
        </label>

        <div className="field">
          <span className="field-label">Titelbild</span>
          <ImageUpload value={form.coverImageId} onChange={(v) => set('coverImageId', v)} label="Titelbild" />
        </div>

        <label className="field">
          <span className="field-label">Beschreibung</span>
          <textarea rows={3} value={form.description ?? ''} onChange={(e) => set('description', e.target.value || null)} />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Portionen</span>
            <input type="number" min={1} max={100} inputMode="numeric" value={form.servings ?? ''}
                   onChange={(e) => set('servings', e.target.value ? Number(e.target.value) : null)} />
          </label>
          <label className="field">
            <span className="field-label">Dauer (Minuten)</span>
            <input type="number" min={0} max={10000} inputMode="numeric" value={form.durationMinutes ?? ''}
                   onChange={(e) => set('durationMinutes', e.target.value ? Number(e.target.value) : null)} />
          </label>
        </div>

        <fieldset className="field">
          <legend className="field-label">Zutaten</legend>
          {form.ingredients.map((ing, i) => (
            <div key={i} className="list-row">
              <input className="amount-input" placeholder="Menge" value={ing.amount ?? ''}
                     onChange={(e) => setIngredient(i, { amount: e.target.value })} aria-label={`Menge ${i + 1}`} />
              <input placeholder="Zutat" value={ing.name} onChange={(e) => setIngredient(i, { name: e.target.value })}
                     aria-label={`Zutat ${i + 1}`} />
              <button type="button" className="icon-button" aria-label="Zutat entfernen"
                      onClick={() => set('ingredients', form.ingredients.filter((_, idx) => idx !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="button ghost small"
                  onClick={() => set('ingredients', [...form.ingredients, { amount: '', name: '' }])}>+ Zutat</button>
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">Schritte</legend>
          {form.steps.map((step, i) => (
            <div key={i} className="list-row">
              <span className="step-number">{i + 1}</span>
              <textarea rows={2} value={step} onChange={(e) => setStep(i, e.target.value)} aria-label={`Schritt ${i + 1}`} />
              <button type="button" className="icon-button" aria-label="Schritt entfernen"
                      onClick={() => set('steps', form.steps.filter((_, idx) => idx !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="button ghost small" onClick={() => set('steps', [...form.steps, ''])}>+ Schritt</button>
        </fieldset>

        <label className="field">
          <span className="field-label">Stichworte (mit Komma getrennt)</span>
          <input value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="z. B. vegetarisch, schnell, Sommer" />
        </label>

        {error && <p className="form-error">{error}</p>}
        <div className="form-actions sticky">
          <Link to={isNew ? '/kochbuch' : `/kochbuch/${id}`} className="button ghost">Abbrechen</Link>
          <button type="submit" className="button" disabled={saving}>{saving ? 'Speichert …' : 'Speichern'}</button>
        </div>
      </form>
    </div>
  )
}
