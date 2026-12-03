import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { login, me } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const ok = await login(username, password)
    setBusy(false)
    if (ok) {
      navigate(from === '/anmelden' ? '/' : from, { replace: true })
    } else {
      setError('Benutzername oder Passwort stimmt nicht.')
    }
  }

  if (me?.authenticated) {
    return (
      <div className="narrow-page">
        <h1>Hallo {me.displayName}!</h1>
        <p>Du bist angemeldet. Die Bearbeiten-Knöpfe findest du direkt auf den Seiten.</p>
      </div>
    )
  }

  return (
    <div className="narrow-page">
      <h1>Anmelden</h1>
      <p className="muted">Nur für Jannik und Charlotte – zum Bearbeiten ihrer Seiten.</p>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Benutzername</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username"
                 autoCapitalize="none" required />
        </label>
        <label className="field">
          <span className="field-label">Passwort</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                 autoComplete="current-password" required />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="button" disabled={busy}>{busy ? 'Melde an …' : 'Anmelden'}</button>
      </form>
    </div>
  )
}
