import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { ChevronDown, LayoutDashboard, LogOut, Menu, Receipt, ShoppingCart, X } from 'lucide-react';

import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:text-brand-700'
  }`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count, setIsOpen } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close the profile dropdown when clicking anywhere else
  useEffect(() => {
    if (!userMenu) return;
    const onClick = (e) => {
      if (!userMenuRef.current?.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [userMenu]);

  const handleLogout = () => {
    logout();
    setUserMenu(false);
    setMenuOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6" aria-label="Main">
        <Link to="/" aria-label="Zaika home" onClick={closeMobile}>
          <Logo />
        </Link>

        {/* Desktop links */}
        <div className="ml-4 hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/menu" className={linkClass}>
            Menu
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Cart */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-ink-800 transition hover:bg-ink-100"
            aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
          >
            <span className="text-lg" aria-hidden="true">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>

          {/* User */}
          {user ? (
            <div className="relative hidden md:block" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenu((v) => !v)}
                aria-expanded={userMenu}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-ink-800 transition hover:bg-ink-100"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700" aria-hidden="true">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name.split(' ')[0]}
                <span aria-hidden="true" className="text-xs text-ink-400">
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
              {userMenu && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-ink-100 bg-white py-1 shadow-lg"
                >
                  <Link
                    to="/orders"
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
                    onClick={() => setUserMenu(false)}
                  >
                    <Receipt className="h-4 w-4" aria-hidden="true" /> My orders
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
                      onClick={() => setUserMenu(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Admin portal
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Create account
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-xl text-ink-800 transition hover:bg-ink-100 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile panel */}
      {menuOpen && (
        <div className="border-t border-ink-100 bg-white px-4 pt-2 pb-4 md:hidden">
          <NavLink to="/" className={linkClass} end onClick={closeMobile}>
            Home
          </NavLink>
          <NavLink to="/menu" className={linkClass} onClick={closeMobile}>
            Menu
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass} onClick={closeMobile}>
              Admin portal
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink to="/orders" className={linkClass} onClick={closeMobile}>
                My orders
              </NavLink>
              <button type="button" onClick={handleLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                Log out
              </button>
            </>
          ) : (
            <div className="mt-2 flex gap-2">
              <Link to="/login" className="btn-outline flex-1" onClick={closeMobile}>
                Sign in
              </Link>
              <Link to="/register" className="btn-primary flex-1" onClick={closeMobile}>
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
