import { useEffect, useMemo, useState } from 'react';

import { adminAPI } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import Modal from '../../components/Modal.jsx';
import Spinner from '../../components/Spinner.jsx';
import ItemImage from '../../components/ItemImage.jsx';
import { formatPKR, CATEGORIES } from '../../lib/format.js';
import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import ItemIcon from '../../components/ItemIcon.jsx';

const EMOJI_CHOICES = ['🍔', '🍕', '🍛', '🍲', '🍢', '🥟', '🥪', '🌯', '🍟', '🍰', '🍨', '🍮', '🥤', '☕', '🍗', '🍱'];

const EMPTY_FORM = { name: '', description: '', category: 'Burgers', price: '', emoji: '🍔', image: '', isAvailable: true, isFeatured: false };

/** Admin CRUD for the menu — table + create/edit modal + delete confirmation. */
export default function MenuManager() {
  const { push } = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | item object
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    adminAPI
      .listMenu()
      .then((r) => setItems(r.items))
      .catch(() => setError('Could not load menu items.'));

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    if (!items) return [];
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      const matchQ = !q || i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
      const matchC = !categoryFilter || i.category === categoryFilter;
      return matchQ && matchC;
    });
  }, [items, search, categoryFilter]);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setEditing('new');
  };

  const openEdit = (item) => {
    setForm({ ...item, price: String(item.price) });
    setFormErrors({});
    setEditing(item);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Name is required';
    if (form.description.trim().length < 5) errs.description = 'Add a short description';
    if (!form.price || Number(form.price) < 1) errs.price = 'Price must be at least Rs 1';
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editing === 'new') {
        await adminAPI.createItem(payload);
        push('success', `${form.name} added to the menu`);
      } else {
        await adminAPI.updateItem(editing._id, payload);
        push('success', `${form.name} updated`);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormErrors({ submit: err.response?.data?.message || 'Save failed — please try again' });
    } finally {
      setBusy(false);
    }
  };

  const toggleAvailability = async (item) => {
    try {
      const r = await adminAPI.updateItem(item._id, { isAvailable: !item.isAvailable });
      setItems((prev) => prev.map((i) => (i._id === item._id ? r.item : i)));
      push('info', `${item.name} is now ${r.item.isAvailable ? 'available' : 'sold out'}`);
    } catch {
      push('error', 'Could not update availability');
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await adminAPI.deleteItem(deleting._id);
      push('success', `${deleting.name} removed from the menu`);
      setDeleting(null);
      await load();
    } catch {
      push('error', 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>;
  if (!items) return <Spinner label="Loading menu…" />;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900">Menu items</h1>
          <p className="text-sm text-ink-500">{items.length} items on the menu</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Add item</button>
      </div>

      {/* Filters */}
      <div className="card mt-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="admin-menu-search" className="sr-only">Search menu items</label>
          <input id="admin-menu-search" className="input" placeholder="Search by name or description…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div>
          <label htmlFor="admin-menu-cat" className="sr-only">Filter by category</label>
          <select id="admin-menu-cat" className="input cursor-pointer" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Item</th>
                <th className="th">Category</th>
                <th className="th">Price</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {visible.map((item) => (
                <tr key={item._id} className="transition hover:bg-ink-50/60">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <ItemImage item={item} className="h-11 w-11 shrink-0 rounded-lg" emojiSize="text-xl" />
                      <div className="min-w-0">
                        <p className="font-bold text-ink-900">
                          {item.name}
                          {item.isFeatured && <span className="badge ml-2 bg-amber-100 text-amber-800"><Star className="h-3 w-3 fill-current" aria-hidden="true" /></span>}
                        </p>
                        <p className="max-w-md truncate text-xs text-ink-500">{item.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td"><span className="badge bg-ink-100 text-ink-600">{item.category}</span></td>
                  <td className="td font-bold whitespace-nowrap">{formatPKR(item.price)}</td>
                  <td className="td">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isAvailable}
                      onClick={() => toggleAvailability(item)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${item.isAvailable ? 'bg-emerald-500' : 'bg-ink-300'}`}
                      aria-label={`Toggle availability for ${item.name}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${item.isAvailable ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </td>
                  <td className="td text-right whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(item)} className="btn-ghost px-2 py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit</button>
                    <button type="button" onClick={() => setDeleting(item)} className="btn-ghost px-2 py-1.5 text-xs text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete</button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={5} className="td py-10 text-center text-ink-500">No items match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / edit modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add menu item' : `Edit: ${editing?.name}`} wide>
        <form onSubmit={saveItem} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mi-name" className="label">Name</label>
              <input id="mi-name" className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              {formErrors.name && <p className="field-error">{formErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="mi-cat" className="label">Category</label>
              <select id="mi-cat" className="input cursor-pointer" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="mi-desc" className="label">Description</label>
            <textarea id="mi-desc" rows={2} className="input resize-none" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            {formErrors.description && <p className="field-error">{formErrors.description}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mi-price" className="label">Price (PKR)</label>
              <input id="mi-price" type="number" min="1" className="input" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              {formErrors.price && <p className="field-error">{formErrors.price}</p>}
            </div>
            <div>
              <label htmlFor="mi-image" className="label">Image URL <span className="font-normal text-ink-400">(optional)</span></label>
              <input id="mi-image" className="input" placeholder="/img/menu/my-item.webp or https://…" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} />
              <p className="mt-1 text-xs text-ink-400">Leave empty to show the emoji tile.</p>
            </div>
          </div>

          {/* Emoji picker */}
          <div>
            <span className="label">Icon shown when there is no photo</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose icon">
              {EMOJI_CHOICES.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                  aria-pressed={form.emoji === e}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition ${form.emoji === e ? 'border-brand-600 bg-brand-50' : 'border-ink-200 hover:border-brand-300'}`}
                >
                  <ItemIcon emoji={e} className="h-5 w-5 text-brand-700" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-6 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.isAvailable} onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))} />
              Available for ordering
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} />
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" /> Featured on home page
            </label>
          </div>

          {formErrors.submit && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{formErrors.submit}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save item'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete menu item">
        <p className="text-sm text-ink-600">
          Remove <strong>{deleting?.name}</strong> from the menu? Past orders keep their history, but customers won't be able to order it anymore.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleting(null)} className="btn-outline">Keep it</button>
          <button type="button" onClick={confirmDelete} className="btn-primary bg-red-600 hover:bg-red-700" disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </>
  );
}
