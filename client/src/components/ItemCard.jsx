import { Link } from 'react-router-dom';

import ItemImage from './ItemImage.jsx';
import { Plus, Star } from 'lucide-react';

import { formatPKR } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';

/** Product card used on the home page and the menu grid. */
export default function ItemCard({ item }) {
  const { addItem } = useCart();

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/menu/${item._id}`} className="relative block overflow-hidden" aria-label={`View details for ${item.name}`}>
        <ItemImage item={item} className="aspect-[4/3] w-full transition duration-300 group-hover:scale-105" emojiSize="text-6xl" />
        {item.isFeatured && (
          <span className="badge absolute top-3 left-3 bg-amber-400/95 text-amber-950 shadow-sm"><Star className="h-3 w-3 fill-current" aria-hidden="true" /> Popular</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base leading-snug font-bold text-ink-900">
            <Link to={`/menu/${item._id}`} className="hover:text-brand-700">
              {item.name}
            </Link>
          </h3>
          <p className="shrink-0 text-sm font-extrabold text-brand-700">{formatPKR(item.price)}</p>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">{item.description}</p>
        <div className="mt-3 flex items-center justify-between pt-1">
          <span className="badge bg-ink-100 text-ink-600">{item.category}</span>
          <button
            type="button"
            onClick={() => addItem(item)}
            className="btn-primary px-3 py-2 text-xs"
            aria-label={`Add ${item.name} to cart`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
