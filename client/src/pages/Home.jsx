import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { menuAPI } from '../api/services.js';
import ItemCard from '../components/ItemCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { CATEGORIES } from '../lib/format.js';
import CategoryIcon from '../components/CategoryIcon.jsx';
import {
  BadgePercent,
  Banknote,
  Bike,
  ChefHat,
  ClipboardList,
  Flame,
  Star,
  Timer,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';

const STEPS = [
  { icon: ClipboardList, title: 'Pick your meal', text: 'Browse desi classics, burgers, pizzas and more — filter by category or search.' },
  { icon: ChefHat, title: 'We cook it fresh', text: 'Our kitchen starts the moment your order is confirmed. No pre-made shortcuts.' },
  { icon: Bike, title: 'Track & enjoy', text: 'Follow your rider live from the kitchen to your doorstep in 30–45 minutes.' },
];

export default function Home() {
  const [featured, setFeatured] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    menuAPI
      .list({ featured: 1 })
      .then((r) => setFeatured(r.items))
      .catch(() => setError('Could not load featured items — is the server running?'));
  }, []);

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-ink-50 to-brand-100">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="badge bg-white/80 text-brand-800 ring-1 ring-brand-200"><Bike className="h-3.5 w-3.5" aria-hidden="true" /> 30–45 min delivery</span>
            <h1 className="font-display mt-4 text-4xl leading-tight font-extrabold text-ink-900 sm:text-5xl lg:text-6xl">
              Craving something{' '}
              <span className="bg-gradient-to-r from-brand-600 to-red-600 bg-clip-text text-transparent">delicious?</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-600 sm:text-lg">
              Sizzling kebabs, crispy zingers, cheesy pizzas and biryani that tastes like home —
              ordered in three taps and tracked live to your door.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/menu" className="btn-primary px-6 py-3 text-base">
                <UtensilsCrossed className="h-5 w-5" aria-hidden="true" /> Browse the menu
              </Link>
              <Link to="/menu?category=Deals" className="btn-outline px-6 py-3 text-base">
                <Flame className="h-5 w-5" aria-hidden="true" /> See today's deals
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-ink-500">
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" /> 4.8/5 from 2,400+ reviews</span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1.5"><Truck className="h-4 w-4" aria-hidden="true" /> FREE delivery over Rs 1,500</span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1.5"><Banknote className="h-4 w-4" aria-hidden="true" /> Cash on delivery</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <img
              src="/img/hero.webp"
              width={1200}
              height={900}
              fetchPriority="high"
              alt="A table full of freshly prepared Zaika dishes"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
            />
            <div className="card absolute -bottom-5 left-4 flex items-center gap-3 px-4 py-3">
              <span className="text-2xl" aria-hidden="true"><Timer className="h-6 w-6 text-brand-600" /></span>
              <div>
                <p className="text-sm font-extrabold text-ink-900">30–45 min</p>
                <p className="text-xs font-semibold text-ink-500">average delivery</p>
              </div>
            </div>
            <div className="card absolute -top-4 right-4 flex items-center gap-3 px-4 py-3">
              <span className="text-2xl" aria-hidden="true"><BadgePercent className="h-6 w-6 text-brand-600" /></span>
              <div>
                <p className="text-sm font-extrabold text-ink-900">Rs 0 delivery</p>
                <p className="text-xs font-semibold text-ink-500">on orders over Rs 1,500</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="font-display text-2xl font-bold text-ink-900">
          What are you in the mood for?
        </h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {CATEGORIES.map((name) => (
            <Link key={name} to={`/menu?category=${encodeURIComponent(name)}`} className="chip px-4 py-2.5 text-base">
              <CategoryIcon name={name} className="h-5 w-5" />
              {name}
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured items ── */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6" aria-labelledby="featured-heading">
        <div className="flex items-end justify-between">
          <h2 id="featured-heading" className="font-display text-2xl font-bold text-ink-900">
            Popular right now
          </h2>
          <Link to="/menu" className="text-sm font-bold text-brand-700 hover:underline">
            View full menu →
          </Link>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}
        {!featured && !error && <Spinner label="Warming up the kitchen…" />}
        {featured && (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 8).map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* ── How it works ── */}
      <section className="bg-white py-14" aria-labelledby="how-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="how-heading" className="font-display text-center text-2xl font-bold text-ink-900">
            How Zaika works
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-3xl" aria-hidden="true">
                  <step.icon className="h-8 w-8 text-brand-600" strokeWidth={1.75} />
                </div>
                <span className="font-display absolute -top-2 left-1/2 ml-4 hidden h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white md:flex" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-ink-900">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-500">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Promo banner ── */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-ink-950 px-8 py-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Hungry? Get <span className="text-brand-400">free delivery</span> on orders over Rs 1,500
            </h2>
            <p className="mt-2 text-sm text-ink-400">
              Spend Rs 1,500 or more and delivery is on us — every single time.
            </p>
          </div>
          <Link to="/menu" className="btn-primary shrink-0 px-6 py-3 text-base">
            Order now
          </Link>
        </div>
      </section>
    </>
  );
}
