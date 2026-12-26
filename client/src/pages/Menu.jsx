import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { menuAPI } from '../api/services.js';
import ItemCard from '../components/ItemCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CATEGORIES } from '../lib/format.js';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { Search } from 'lucide-react';

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'A → Z' },
  { value: 'newest', label: 'Newest first' },
];

/** Full catalog with category chips, live search (debounced) and sorting. */
export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const query = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'popular';

  const [searchText, setSearchText] = useState(query);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync local input → URL (debounced so we don't re-fetch every keystroke)
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (searchText) next.set('q', searchText);
      else next.delete('q');
      if (next.toString() !== searchParams.toString()) {
        setSearchParams(next, { replace: true });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch whenever category/query/sort change
  useEffect(() => {
    setLoading(true);
    setError('');
    menuAPI
      .list({ category: category || undefined, q: query || undefined, sort })
      .then((r) => setData(r))
      .catch(() => setError('Could not load the menu — please make sure the API server is running.'))
      .finally(() => setLoading(false));
  }, [category, query, sort]);

  const categories = useMemo(() => CATEGORIES, []);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header>
        <h1 className="font-display text-3xl font-extrabold text-ink-900">Our menu</h1>
        <p className="mt-1 text-sm text-ink-500">
          Freshly prepared, fairly priced. Tap any dish for the full story.
        </p>
      </header>

      {/* Sticky filter bar */}
      <div className="sticky top-16 z-30 -mx-4 mt-5 border-b border-ink-100 bg-ink-50/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Category chips */}
          <div className="flex flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => setParam('category', '')}
              aria-pressed={!category}
              className={`chip shrink-0 ${!category ? 'chip-active' : ''}`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setParam('category', c === category ? '' : c)}
                aria-pressed={c === category}
                className={`chip shrink-0 ${c === category ? 'chip-active' : ''}`}
              >
                <CategoryIcon name={c} className="h-4 w-4" />
                {c}
              </button>
            ))}
          </div>

          {/* Search + sort */}
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <input
                id="menu-search"
                type="search"
                className="input w-full pl-9 sm:w-56"
                placeholder="Search dishes…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="menu-sort" className="sr-only">
                Sort menu
              </label>
              <select id="menu-sort" className="input w-full cursor-pointer sm:w-44" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Result meta */}
      <p className="mt-5 text-sm font-semibold text-ink-500" role="status">
        {loading ? 'Loading…' : `${data?.count ?? 0} item${data?.count === 1 ? '' : 's'}`}
        {category && !loading && ` in ${category}`}
        {query && !loading && ` matching “${query}”`}
      </p>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      {loading && <Spinner label="Loading dishes…" />}

      {!loading && !error && data && data.items.length === 0 && (
        <div className="mt-6">
          <EmptyState
              icon={Search}
            title="No dishes found"
            text="Try a different keyword or clear the filters — the biryani isn't going anywhere."
            actionLabel="Clear filters"
            actionTo="/menu"
          />
        </div>
      )}

      {!loading && !error && data && data.items.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
