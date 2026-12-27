import { Link, NavLink, Outlet } from 'react-router-dom';

import { Suspense } from 'react';
import { ArrowLeft, LayoutDashboard, LogOut, Receipt, UtensilsCrossed } from 'lucide-react';

import Logo from '../../components/Logo.jsx';
import Spinner from '../../components/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const itemClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
    isActive ? 'bg-brand-600 text-white' : 'text-ink-300 hover:bg-ink-800 hover:text-white'
  }`;

/** Admin shell: dark sidebar (desktop) / top tabs (mobile) + content area. */
export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-ink-100">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-ink-950 p-4 md:flex" aria-label="Admin navigation">
        <Link to="/" className="px-2 py-1">
          <Logo light />
        </Link>
        <p className="mt-1 px-2 text-xs font-bold tracking-wide text-ink-500 uppercase">Kitchen portal</p>

        <nav className="mt-6 flex-1 space-y-1">
          <NavLink to="/admin" className={itemClass} end>
            <LayoutDashboard className="h-5 w-5" aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/admin/menu" className={itemClass}>
            <UtensilsCrossed className="h-5 w-5" aria-hidden="true" /> Menu items
          </NavLink>
          <NavLink to="/admin/orders" className={itemClass}>
            <Receipt className="h-5 w-5" aria-hidden="true" /> Orders
          </NavLink>
        </nav>

        <div className="border-t border-ink-800 pt-4">
          <p className="px-2 text-sm font-bold text-white">{user?.name}</p>
          <p className="px-2 text-xs text-ink-500">{user?.email}</p>
          <Link to="/" className="btn-ghost mt-3 w-full justify-start text-ink-300 hover:bg-ink-800 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to storefront
          </Link>
          <button
            type="button"
            onClick={logout}
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-red-400 transition hover:bg-ink-800"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center gap-2 bg-ink-950 px-4 py-3 md:hidden">
        <Logo light compact />
        <span className="text-sm font-bold text-white">Admin</span>
        <nav className="ml-auto flex gap-1" aria-label="Admin navigation (mobile)">
          <NavLink to="/admin" end className={({ isActive }) => `rounded-lg px-2.5 py-1.5 text-xs font-bold ${isActive ? 'bg-brand-600 text-white' : 'text-ink-300'}`} aria-label="Dashboard"><LayoutDashboard className="h-4 w-4" aria-hidden="true" /></NavLink>
          <NavLink to="/admin/menu" className={({ isActive }) => `rounded-lg px-2.5 py-1.5 text-xs font-bold ${isActive ? 'bg-brand-600 text-white' : 'text-ink-300'}`} aria-label="Menu items"><UtensilsCrossed className="h-4 w-4" aria-hidden="true" /></NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `rounded-lg px-2.5 py-1.5 text-xs font-bold ${isActive ? 'bg-brand-600 text-white' : 'text-ink-300'}`} aria-label="Orders"><Receipt className="h-4 w-4" aria-hidden="true" /></NavLink>
          <Link to="/" className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-ink-300" aria-label="Back to storefront"><ArrowLeft className="h-4 w-4" aria-hidden="true" /></Link>
        </nav>
      </div>

      {/* min-w-0 lets this flex child shrink below the tables' width so wide tables scroll inside their cards */}
      <main className="min-w-0 flex-1 px-4 pt-16 pb-12 sm:px-6 md:ml-60 md:pt-8">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
