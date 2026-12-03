import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, imageUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { SectionHero } from '../components/SectionHero'
import { formatDuration } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export function CookbookPage() {
  const { canEdit } = useAuth()
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag') ?? ''
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [debounced, setDebounced] = useState(query)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    const next = new URLSearchParams()
    if (debounced) next.set('q', debounced)
    if (tag) next.set('tag', tag)
    setParams(next, { replace: true })
  }, [debounced, tag, setParams])

  const { data: recipes, loading, error } = useAsync(() => api.recipes(debounced, tag), [debounced, tag])
  const { data: tags } = useAsync(() => api.recipeTags(), [])

  const selectTag = (t: string) => {
    const next = new URLSearchParams(params)
    if (t && t !== tag) next.set('tag', t)
    else next.delete('tag')
    setParams(next, { replace: true })
  }

  return (
    <div className="cookbook">
      <SectionHero sectionKey="cookbook" />

      <div className="page-container">
        <div className="toolbar">
          <input type="search" className="search" placeholder="Rezept, Zutat oder Stichwort suchen …"
                 value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rezepte durchsuchen" />
          {canEdit('cookbook') && <Link to="/kochbuch/neu" className="button">+ Neues Rezept</Link>}
        </div>

        {tags && tags.length > 0 && (
          <div className="chips" role="list" aria-label="Nach Stichwort filtern">
            <button type="button" className={`chip ${!tag ? 'active' : ''}`} onClick={() => selectTag('')}>Alle</button>
            {tags.map((t) => (
              <button key={t.tag} type="button" className={`chip ${tag === t.tag ? 'active' : ''}`}
                      onClick={() => selectTag(t.tag)}>
                {t.tag} <span className="chip-count">{t.count}</span>
              </button>
            ))}
          </div>
        )}

        {error && <p className="form-error">{error}</p>}
        {!loading && recipes?.length === 0 && (
          <p className="empty">{debounced || tag ? 'Keine passenden Rezepte gefunden.' : 'Noch keine Rezepte – bald geht’s los.'}</p>
        )}

        <div className="recipe-grid">
          {recipes?.map((r) => (
            <Link key={r.id} to={`/kochbuch/${r.id}`} className="recipe-card">
              <div className="recipe-card-image">
                {r.coverImageId
                  ? <img src={imageUrl(r.coverImageId, 'thumb')} alt="" loading="lazy" />
                  : <span className="recipe-card-placeholder" aria-hidden>🍲</span>}
              </div>
              <div className="recipe-card-body">
                <h3>{r.title}</h3>
                <p className="recipe-card-meta">
                  {[r.servings ? `${r.servings} Portionen` : null, formatDuration(r.durationMinutes)]
                    .filter(Boolean).join(' · ')}
                </p>
                {r.tags.length > 0 && (
                  <div className="mini-tags">{r.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}</div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
