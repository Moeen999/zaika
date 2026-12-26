import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-8xl font-extrabold text-brand-600" aria-hidden="true">404</p>
      <h1 className="font-display mt-4 text-2xl font-bold text-ink-900">This page took a wrong turn</h1>
      <p className="mt-2 text-sm text-ink-500">
        The link may be broken or the page may have moved. The food, however, is still right where you left it.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-outline">Go home</Link>
        <Link to="/menu" className="btn-primary">Browse the menu</Link>
      </div>
    </div>
  );
}
