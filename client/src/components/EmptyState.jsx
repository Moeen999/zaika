import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

/** Friendly empty-state block used across pages. `icon` is a Lucide icon component. */
export default function EmptyState({ icon: Icon = UtensilsCrossed, title, text, actionLabel, actionTo }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600"
        aria-hidden="true"
      >
        <Icon className="h-8 w-8" strokeWidth={1.75} />
      </span>
      <h3 className="font-display mt-4 text-xl font-bold text-ink-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
