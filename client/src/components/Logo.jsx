import { useId } from 'react';

/** Brand mark: flame-in-a-rounded-tile + wordmark. */
export default function Logo({ light = false, compact = false }) {
  const id = useId();
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={compact ? 30 : 36} height={compact ? 30 : 36} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f97316" />
            <stop offset="1" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill={`url(#${id})`} />
        <path
          d="M20 8c1.6 3.2 5.4 4.6 5.4 9a5.4 5.4 0 0 1-10.8 0c0-1.7.7-2.9 1.6-4.1.5 1.1 1.3 1.9 2.4 2.3-.5-2.5.2-4.9 1.4-7.2z"
          fill="#fff"
        />
      </svg>
      {!compact && (
        <span className={`font-display text-2xl leading-none font-bold ${light ? 'text-white' : 'text-ink-900'}`}>
          Zaika<span className="text-brand-500">.</span>
        </span>
      )}
    </span>
  );
}
