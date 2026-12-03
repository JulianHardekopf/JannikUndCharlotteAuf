import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { SiteSection } from '../api/types'
import { useAsync } from '../lib/useAsync'
import { themedStyle } from '../lib/theme'

const TILES: { key: SiteSection['key']; to: string; kicker: string }[] = [
  { key: 'cookbook', to: '/kochbuch', kicker: 'Rezepte' },
  { key: 'exhibition', to: '/werkstatt', kicker: 'Keramik' },
]

export function HomePage() {
  const { data: sections } = useAsync(() => api.sections(), [])

  return (
    <div className="home">
      <p className="home-greeting">Willkommen bei Jannik &amp; Charlotte.</p>
      <div className="home-tiles">
        {TILES.map((tile) => {
          const section = sections?.find((s) => s.key === tile.key)
          return (
            <Link key={tile.key} to={tile.to} className="home-tile"
                  style={section ? themedStyle(section.background, section.mood) : undefined}>
              <span className="home-tile-kicker">{tile.kicker}</span>
              <span className="home-tile-title">{section?.title ?? '…'}</span>
              {section?.intro && <span className="home-tile-intro">{section.intro}</span>}
              <span className="home-tile-cta">Ansehen →</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
