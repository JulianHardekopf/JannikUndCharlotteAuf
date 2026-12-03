import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '../auth/AuthContext'

export function Layout() {
  const { me, logout } = useAuth()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="app">
      <header className="site-header">
        <Link to="/" className="brand">
          Jannik <span className="amp">&amp;</span> Charlotte
        </Link>
        <nav className="tabs" aria-label="Bereiche">
          <NavLink to="/kochbuch" className="tab">Kochbuch</NavLink>
          <NavLink to="/werkstatt" className="tab">Werkstatt</NavLink>
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        {me?.authenticated ? (
          <span>
            Angemeldet als {me.displayName} ·{' '}
            <button type="button" className="link-button" onClick={logout}>Abmelden</button>
          </span>
        ) : (
          <Link to="/anmelden" state={{ from: location.pathname }} className="quiet-link">Anmelden</Link>
        )}
      </footer>
    </div>
  )
}
