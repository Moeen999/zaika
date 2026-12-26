import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { menuAPI } from '../api/services.js';
import ItemImage from '../components/ItemImage.jsx';
import QtyStepper from '../components/QtyStepper.jsx';
import Spinner from '../components/Spinner.jsx';
import ItemCard from '../components/ItemCard.jsx';
import { BadgeCheck, Bike, ChefHat, SearchX, ShoppingCart, Star } from 'lucide-react';

import { formatPKR } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';

export default function ItemDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    setItem(null);
    setQty(1);
    menuAPI
      .get(id)
      .then((r) => setItem(r.item))
      .catch(() => setError('This dish has vanished from the menu — maybe it sold out!'));
    window.scrollTo(0, 0);
  }, [id]);

  // Same-category suggestions once the item loads
  useEffect(() => {
    if (!item) return;
    menuAPI
      .list({ category: item.category })
      .then((r) => setRelated(r.items.filter((i) => i._id !== item._id).slice(0, 4)));
  }, [item]);

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-5xl" aria-hidden="true"><SearchX className="h-12 w-12 text-ink-300" /></p>
        <h1 className="font-display mt-4 text-2xl font-bold">Item not found</h1>
        <p className="mt-2 text-sm text-ink-500">{error}</p>
        <Link to="/menu" className="btn-primary mt-6">Back to menu</Link>
      </div>
    );
  }

  if (!item) return <Spinner label="Plating it up…" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm font-semibold text-ink-500">
        <Link to="/menu" className="hover:text-brand-700">Menu</Link>
        <span aria-hidden="true"> / </span>
        <Link to={`/menu?category=${encodeURIComponent(item.category)}`} className="hover:text-brand-700">
          {item.category}
        </Link>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        {/* Photo */}
        <ItemImage
          item={item}
          className="aspect-[4/3] w-full rounded-3xl shadow-md"
          emojiSize="text-[9rem]"
        />

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-brand-100 text-brand-800">{item.category}</span>
            {item.isFeatured && <span className="badge bg-amber-100 text-amber-800"><Star className="h-3 w-3 fill-current" aria-hidden="true" /> Popular</span>}
            {item.isAvailable ? (
              <span className="badge bg-emerald-100 text-emerald-800">● Available</span>
            ) : (
              <span className="badge bg-red-100 text-red-700">Sold out</span>
            )}
          </div>

          <h1 className="font-display mt-3 text-3xl font-extrabold text-ink-900 sm:text-4xl">{item.name}</h1>
          <p className="mt-3 text-base leading-relaxed text-ink-600">{item.description}</p>

          <p className="font-display mt-5 text-4xl font-extrabold text-brand-700">{formatPKR(item.price)}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <QtyStepper value={qty} onChange={setQty} />
            <button
              type="button"
              className="btn-primary px-6 py-3 text-base"
              onClick={() => addItem(item, qty)}
              disabled={!item.isAvailable}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              Add {qty > 1 && `${qty} `}to cart · {formatPKR(item.price * qty)}
            </button>
          </div>

          <ul className="mt-8 grid grid-cols-3 gap-3 text-center">
            <li className="card px-3 py-4">
              <span className="text-2xl" aria-hidden="true"><ChefHat className="mx-auto h-6 w-6 text-brand-600" /></span>
              <p className="mt-1 text-xs font-bold text-ink-800">Prepared fresh</p>
              <p className="text-[11px] text-ink-500">20–25 min</p>
            </li>
            <li className="card px-3 py-4">
              <span className="text-2xl" aria-hidden="true"><Bike className="mx-auto h-6 w-6 text-brand-600" /></span>
              <p className="mt-1 text-xs font-bold text-ink-800">Fast delivery</p>
              <p className="text-[11px] text-ink-500">30–45 min</p>
            </li>
            <li className="card px-3 py-4">
              <span className="text-2xl" aria-hidden="true"><BadgeCheck className="mx-auto h-6 w-6 text-brand-600" /></span>
              <p className="mt-1 text-xs font-bold text-ink-800">Hygiene first</p>
              <p className="text-[11px] text-ink-500">Certified kitchen</p>
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-display text-2xl font-bold text-ink-900">
            Goes well with
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <ItemCard key={r._id} item={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
