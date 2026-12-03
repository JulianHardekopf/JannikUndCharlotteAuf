import { Link } from 'react-router-dom'

export function NotFoundPage({ message = 'Diese Seite gibt es nicht.' }: { message?: string }) {
  return (
    <div className="narrow-page">
      <h1>Hoppla</h1>
      <p>{message}</p>
      <Link to="/" className="button secondary">Zur Startseite</Link>
    </div>
  )
}
