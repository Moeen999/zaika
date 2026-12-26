import { CupSoda, Dessert, Package, Pizza, Sandwich, Soup, Utensils } from 'lucide-react';

/** One icon per menu category, keyed by category name. */
const ICONS = {
  Deals: Package,
  Burgers: Sandwich,
  Pizza,
  Desi: Soup,
  'Sandwiches & Wraps': Utensils,
  Desserts: Dessert,
  Drinks: CupSoda,
};

export default function CategoryIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICONS[name] || Package;
  return <Icon className={className} aria-hidden="true" />;
}
