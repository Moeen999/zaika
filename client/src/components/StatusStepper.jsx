import { STATUS_FLOW, STATUS_META } from '../lib/format.js';

/**
 * Horizontal progress rail for the order lifecycle. `history` is the
 * statusHistory array from the API so every step can show its timestamp.
 */
export default function StatusStepper({ status, history = [] }) {
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
        This order was cancelled. If you didn't expect this, please contact the restaurant.
      </div>
    );
  }

  const currentIndex = STATUS_FLOW.indexOf(status);
  const timeOf = (s) => {
    const entry = history.find((h) => h.status === s);
    return entry
      ? new Date(entry.at).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' })
      : null;
  };

  return (
    <ol className="flex items-start" aria-label="Order progress">
      {STATUS_FLOW.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        const meta = STATUS_META[step];
        return (
          <li key={step} className="flex flex-1 flex-col items-center" aria-current={active ? 'step' : undefined}>
            <div className="flex w-full items-center">
              {/* connector line segments */}
              <div className={`h-0.5 flex-1 rounded ${i === 0 ? 'bg-transparent' : done || active ? 'bg-brand-500' : 'bg-ink-200'}`} />
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold border-2 transition ${
                  done
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : active
                      ? 'border-brand-500 bg-white text-brand-600 ring-4 ring-brand-500/20'
                      : 'border-ink-200 bg-white text-ink-400'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <div className={`h-0.5 flex-1 rounded ${i === STATUS_FLOW.length - 1 ? 'bg-transparent' : done ? 'bg-brand-500' : 'bg-ink-200'}`} />
            </div>
            <div className="mt-2 text-center">
              <p className={`text-xs font-bold ${active ? 'text-brand-700' : done ? 'text-ink-800' : 'text-ink-400'}`}>
                {meta.label}
              </p>
              <p className="text-[10px] font-semibold text-ink-400">{timeOf(step) || ''}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
