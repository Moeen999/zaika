import {
  CakeSlice,
  Coffee,
  CookingPot,
  Croissant,
  CupSoda,
  Dessert,
  Drumstick,
  Flame,
  IceCreamCone,
  Package,
  Pizza,
  Sandwich,
  Soup,
  Utensils,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';

/**
 * Icons for menu items, keyed by the short code stored in the database
 * (`emoji` field). Unknown codes fall back to a generic plate icon.
 */
const ICONS = {
  '🍱': Package,
  '🍔': Sandwich,
  '🍟': Utensils,
  '🍛': Soup,
  '🍲': CookingPot,
  '🍗': Drumstick,
  '🍢': Flame,
  '🥟': Croissant,
  '🥪': Sandwich,
  '🌯': Wheat,
  '🍰': CakeSlice,
  '🍨': IceCreamCone,
  '🍮': Dessert,
  '🥤': CupSoda,
  '☕': Coffee,
};

export default function ItemIcon({ emoji, className = 'h-10 w-10', strokeWidth = 1.75 }) {
  const Icon = ICONS[emoji] || UtensilsCrossed;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
