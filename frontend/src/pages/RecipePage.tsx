import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, imageUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Lightbox } from '../components/Lightbox'
import { formatDuration, scaleAmount } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { NotFoundPage } from './NotFoundPage'

export function RecipePage() {
  const { id } = useParams()
  const recipeId = Number(id)
  const navigate = useNavigate()
  const { canEdit } = useAuth()
  const { data: recipe, error, loading } = useAsync(() => api.recipe(recipeId), [recipeId])
  const [servings, setServings] = useState<number | null>(null)
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set())
  const [lightbox, setLightbox] = useState(false)

  if (loading) return <div className="page-container"><p className="muted">Lädt …</p></div>
  if (error || !recipe) return <NotFoundPage message="Dieses Rezept gibt es nicht (mehr)." />

  const baseServings = recipe.servings ?? null
  const currentServings = servings ?? baseServings
  const factor = baseServings && currentServings ? currentServings / baseServings : 1

  async function remove() {
    if (!window.confirm(`„${recipe!.title}“ wirklich löschen?`)) return
    await api.deleteRecipe(recipeId)
    navigate('/kochbuch')
  }

  const toggleStep = (i: number) => setDoneSteps((s) => {
    const next = new Set(s)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    return next
  })

  return (
    <article className="recipe page-container">
      <Link to="/kochbuch" className="back-link">← Alle Rezepte</Link>

      {recipe.coverImageId && (
        <button type="button" className="recipe-cover" onClick={() => setLightbox(true)} aria-label="Bild groß anzeigen">
          <img src={imageUrl(recipe.coverImageId)} alt="" />
        </button>
      )}

      <header className="recipe-header">
        <h1>{recipe.title}</h1>
        <div className="recipe-meta">
          {formatDuration(recipe.durationMinutes) && <span>⏱ {formatDuration(recipe.durationMinutes)}</span>}
          {recipe.tags.map((t) => <Link key={t} to={`/kochbuch?tag=${encodeURIComponent(t)}`} className="chip small">{t}</Link>)}
        </div>
        {canEdit('cookbook') && (
          <div className="edit-bar">
            <Link to={`/kochbuch/${recipe.id}/bearbeiten`} className="button small secondary">Bearbeiten</Link>
            <button type="button" className="button small ghost danger" onClick={remove}>Löschen</button>
          </div>
        )}
      </header>

      {recipe.description && <p className="recipe-description">{recipe.description}</p>}

      <div className="recipe-columns">
        <section className="recipe-ingredients">
          <div className="section-title-row">
            <h2>Zutaten</h2>
            {currentServings && (
              <div className="stepper" aria-label="Portionen">
                <button type="button" onClick={() => setServings(Math.max(1, currentServings - 1))} aria-label="Weniger">−</button>
                <span>{currentServings} {currentServings === 1 ? 'Portion' : 'Portionen'}</span>
                <button type="button" onClick={() => setServings(currentServings + 1)} aria-label="Mehr">+</button>
              </div>
            )}
          </div>
          <ul>
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>
                <span className="amount">{scaleAmount(ing.amount, factor)}</span>
                <span>{ing.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="recipe-steps">
          <h2>Zubereitung</h2>
          <ol>
            {recipe.steps.map((step, i) => (
              <li key={i} className={doneSteps.has(i) ? 'done' : ''} onClick={() => toggleStep(i)}>
                <span className="step-number">{i + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          {recipe.steps.length > 0 && <p className="hint">Tipp: Erledigte Schritte antippen, um sie abzuhaken.</p>}
        </section>
      </div>

      {lightbox && recipe.coverImageId && (
        <Lightbox imageIds={[recipe.coverImageId]} onClose={() => setLightbox(false)} caption={<strong>{recipe.title}</strong>} />
      )}
    </article>
  )
}
