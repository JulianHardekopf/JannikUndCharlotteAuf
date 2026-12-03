import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, imageUrl } from '../api/client'
import type { Artwork } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { BackgroundEditor } from '../components/BackgroundEditor'
import { Lightbox } from '../components/Lightbox'
import { RoomEditor } from '../components/RoomEditor'
import { WorkEditor } from '../components/WorkEditor'
import { themedStyle } from '../lib/theme'
import { useAsync } from '../lib/useAsync'
import { NotFoundPage } from './NotFoundPage'

type Editing = { kind: 'room' } | { kind: 'background' } | { kind: 'newWork' } | { kind: 'work'; work: Artwork } | null

export function RoomPage() {
  const { roomId } = useParams()
  const id = Number(roomId)
  const navigate = useNavigate()
  const { canEdit } = useAuth()
  const { data: room, error, loading, reload } = useAsync(() => api.room(id), [id])
  const [editing, setEditing] = useState<Editing>(null)
  const [viewing, setViewing] = useState<Artwork | null>(null)
  const editable = canEdit('exhibition')

  if (loading && !room) return <div className="page-container"><p className="muted">Lädt …</p></div>
  if (error || !room) return <NotFoundPage message="Diesen Raum gibt es nicht (mehr)." />

  const roomInput = { title: room.title, description: room.description, mood: room.mood, background: room.background }

  async function removeRoom() {
    if (!window.confirm(`Raum „${room!.title}“ mit allen ${room!.works.length} Werken löschen?`)) return
    await api.deleteRoom(id)
    navigate('/werkstatt')
  }

  return (
    <div className="room" style={themedStyle(room.background, room.mood)}>
      <div className="page-container">
        <Link to="/werkstatt" className="back-link">← Alle Räume</Link>
        <header className="room-header">
          <h1>{room.title}</h1>
          {room.description && <p className="room-description">{room.description}</p>}
          {editable && (
            <div className="edit-bar">
              <button type="button" className="button small" onClick={() => setEditing({ kind: 'newWork' })}>+ Neues Werk</button>
              <button type="button" className="button small secondary" onClick={() => setEditing({ kind: 'room' })}>Bearbeiten</button>
              <button type="button" className="button small secondary" onClick={() => setEditing({ kind: 'background' })}>Hintergrund ändern</button>
              <button type="button" className="button small ghost danger" onClick={removeRoom}>Raum löschen</button>
            </div>
          )}
        </header>

        {room.works.length === 0 && <p className="empty">In diesem Raum steht noch nichts.</p>}

        <div className="gallery">
          {room.works.map((work) => (
            <figure key={work.id} className="gallery-item">
              <button type="button" className="gallery-image" onClick={() => work.imageIds.length && setViewing(work)}
                      aria-label={`${work.title} ansehen`}>
                {work.imageIds[0]
                  ? <img src={imageUrl(work.imageIds[0], 'thumb')} alt={work.title} loading="lazy" />
                  : <span className="gallery-placeholder">Noch kein Foto</span>}
                {work.imageIds.length > 1 && <span className="badge">{work.imageIds.length} Fotos</span>}
              </button>
              <figcaption>
                <strong>{work.title}</strong>
                {(work.material || work.technique) && (
                  <span className="muted">{[work.material, work.technique].filter(Boolean).join(' · ')}</span>
                )}
              </figcaption>
              {editable && (
                <button type="button" className="icon-button gallery-edit" aria-label={`${work.title} bearbeiten`}
                        onClick={() => setEditing({ kind: 'work', work })}>✎</button>
              )}
            </figure>
          ))}
        </div>
      </div>

      {viewing && (
        <Lightbox imageIds={viewing.imageIds} onClose={() => setViewing(null)} caption={
          <div className="work-caption">
            <strong>{viewing.title}</strong>
            <span>{[viewing.material, viewing.technique, viewing.dimensions, viewing.year].filter(Boolean).join(' · ')}</span>
            {viewing.description && <p>{viewing.description}</p>}
          </div>
        } />
      )}

      {editing?.kind === 'room' && (
        <RoomEditor initial={roomInput} onClose={() => setEditing(null)}
                    onSave={async (input) => { await api.updateRoom(id, input); reload() }} />
      )}
      {editing?.kind === 'background' && (
        <BackgroundEditor background={room.background} mood={room.mood} onClose={() => setEditing(null)}
                          onSave={async (background, mood) => { await api.updateRoom(id, { ...roomInput, background, mood }); reload() }} />
      )}
      {editing?.kind === 'newWork' && (
        <WorkEditor onClose={() => setEditing(null)}
                    onSave={async (input) => { await api.createWork(id, input); reload() }} />
      )}
      {editing?.kind === 'work' && (
        <WorkEditor initial={editing.work} onClose={() => setEditing(null)}
                    onSave={async (input) => { await api.updateWork(editing.work.id, input); reload() }}
                    onDelete={async () => { await api.deleteWork(editing.work.id); reload() }} />
      )}
    </div>
  )
}
