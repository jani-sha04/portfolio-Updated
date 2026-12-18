import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'

export function NotFound() {
  usePageMeta('Page not found')
  return (
    <main id="main" className="grid min-h-[70vh] place-items-center px-6 pt-24 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-3xl font-bold">That page doesn’t exist</h1>
        <p className="mt-3 text-mute">The link may be old or mistyped.</p>
        <Link to="/" className="btn btn-primary mt-7">
          Back to the portfolio
        </Link>
      </div>
    </main>
  )
}
