import { useState } from 'react';
import ItemIcon from './ItemIcon.jsx';

/**
 * Renders the item photo when available, otherwise a branded icon tile —
 * this is what keeps the store looking complete even with missing images.
 */
export default function ItemImage({ item, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!item.image || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-brand-100 to-brand-200 ${className}`}
        role="img"
        aria-label={item.name}
      >
        <ItemIcon emoji={item.emoji} className="h-[45%] w-[45%] text-brand-700" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={item.image}
      alt={item.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`${className} object-cover`}
    />
  );
}
