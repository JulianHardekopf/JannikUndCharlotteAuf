import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, imageUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { RoomEditor } from '../components/RoomEditor'
import { SectionHero } from '../components/SectionHero'
import { themedStyle } from '../lib/theme'
import { useAsync } from '../lib/useAsync'

export function ExhibitionPage() {
  const { canEdit } = useAuth()
  const navigate = useNavigate()
  const { data: rooms, loading, error } = useAsync(() => api.rooms(), [])
  const [creating, setCreating] = useState(false)

  return (
    <div className="exhibition">
      <SectionHero sectionKey="exhibition" />

      <div className="page-container">
        {canEdit('exhibition') && (
          <div className="toolbar end">
            <button type="button" className="button" onClick={() => setCreating(true)}>+ Neuer Raum</button>
          </div>
        )}
        {error && <p className="form-error">{error}</p>}
        {!loading && rooms?.length === 0 && <p className="empty">Die Ausstellung wird gerade eingerichtet.</p>}

        <div className="room-grid">
          {rooms?.map((room) => (
            <Link key={room.id} to={`/werkstatt/${room.id}`} className="room-card" style={themedStyle(room.background, room.mood)}>
              <div className="room-card-image">
                {room.previewImageId && <img src={imageUrl(room.previewImageId, 'thumb')} alt="" loading="lazy" />}
              </div>
              <div className="room-card-body">
                <h3>{room.title}</h3>
                {room.description && <p>{room.description}</p>}
                <span className="room-card-count">{room.workCount} {room.workCount === 1 ? 'Werk' : 'Werke'}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {creating && (
        <RoomEditor onClose={() => setCreating(false)} onSave={async (input) => {
          const room = await api.createRoom(input)
          navigate(`/werkstatt/${room.id}`)
        }} />
      )}
    </div>
  )
}
