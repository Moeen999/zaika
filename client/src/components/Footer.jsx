import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Star } from 'lucide-react';

import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink-950 text-ink-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-400">
            Hot, fresh and fast — Zaika delivers your favourite desi and fast-food cravings
            straight to your door, with live order tracking every step of the way.
          </p>
          <p className="mt-4 text-sm font-bold text-white">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" /> <span className="font-medium text-ink-400">4.8 — loved by 2,400+ foodies</span></span>
          </p>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-display text-sm font-bold tracking-wide text-white uppercase">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/" className="transition hover:text-brand-400">Home</Link></li>
            <li><Link to="/menu" className="transition hover:text-brand-400">Full menu</Link></li>
            <li><Link to="/menu?category=Deals" className="transition hover:text-brand-400">Deals of the day</Link></li>
            <li><Link to="/orders" className="transition hover:text-brand-400">Track an order</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-sm font-bold tracking-wide text-white uppercase">Get in touch</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-400">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> 042-111-ZAIKA-1</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> hello@zaika.pk</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> 12-C Main Boulevard, Gulberg III, Lahore</li>
            <li className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> Daily · 11:00 AM – 12:00 AM</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-800 py-5 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} Zaika Foods (Pvt.) Ltd. All rights reserved.
      </div>
    </footer>
  );
}
