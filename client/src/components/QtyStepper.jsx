/** Accessible − / + quantity control. */
export default function QtyStepper({ value, onChange, min = 1, max = 20, small = false }) {
  const btn = small ? 'h-7 w-7 text-sm' : 'h-9 w-9 text-base';
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-ink-200 bg-white p-1">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`${btn} inline-flex items-center justify-center rounded-lg font-bold text-ink-700 transition hover:bg-ink-100 disabled:opacity-40`}
      >
        −
      </button>
      <span className={`${small ? 'w-7 text-sm' : 'w-9'} text-center font-bold`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${btn} inline-flex items-center justify-center rounded-lg font-bold text-ink-700 transition hover:bg-ink-100 disabled:opacity-40`}
      >
        +
      </button>
    </div>
  );
}
