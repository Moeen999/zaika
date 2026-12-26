import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: 'bg-ink-900 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-white text-ink-900 border border-ink-200 shadow-lg',
};

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info };
const iconFor = (type) => {
  const Icon = ICONS[type] || Info;
  return <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />;
};

/** Minimal toast system — no external dependency, keeps the bundle lean. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* aria-live announces new toasts to screen readers */}
      <div
        className="pointer-events-none fixed top-4 right-4 z-[100] flex w-72 flex-col gap-2"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${STYLES[t.type] || STYLES.info}`}
          >
            {iconFor(t.type)}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
