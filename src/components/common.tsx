import { BY_ID } from '../data/eastAfricaPricing';
import { icon } from '../data/icons';
import { packPrice, plateGroups, portions, type Overrides } from '../utils/budgetEngine';
import type { Meal, UserPreferences } from '../types/mealPlan';

export const amount = (id: string, q: number) =>
  BY_ID[id].unit === 'pc' ? `${Number(q.toFixed(1))} pc` : `${Math.round(q)} ${BY_ID[id].unit}`;

export const servingsCost = (m: Meal, p: UserPreferences, o: Overrides) =>
  m.items.reduce((s, [id, q]) => s + ((q * portions(p)) / BY_ID[id].pack) * packPrice(id, p, o), 0);

export const mealName = (m: Meal, p: UserPreferences) => (p.lang === 'sw' ? m.sw : m.name);

const GROUP_ORDER = { protein: 0, veg: 1, energy: 2, fruit: 3, extra: 4 };

/** The user's own photo if they added one, otherwise a drawn plate of the main ingredients. */
export function DishArt({ meal, photo, className = '' }: { meal: Meal; photo?: string; className?: string }) {
  if (photo) return <img src={photo} alt={meal.name} className={`object-cover ${className}`} />;
  const main = meal.items.map(([id]) => BY_ID[id]).filter(i => i.group !== 'extra')
    .sort((a, b) => GROUP_ORDER[a.group] - GROUP_ORDER[b.group]).slice(0, 3);
  const spots = [[50, 36], [34, 64], [67, 63]];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={meal.name} className={className}>
      <rect x="-60" y="-60" width="220" height="220" fill="#F3F6EC" />
      <circle cx="52" cy="53" r="39" fill="#00000014" />
      <circle cx="50" cy="50" r="39" fill="#FFFFFF" />
      <circle cx="50" cy="50" r="32" fill="#F7F4EC" />
      {main.map((i, n) => (
        <text key={i.id} x={main.length === 1 ? 50 : spots[n][0]} y={main.length === 1 ? 51 : spots[n][1]} fontSize={main.length === 1 ? 40 : 29} textAnchor="middle" dominantBaseline="central">{icon(i.id, i.aisle)}</text>
      ))}
    </svg>
  );
}

export function PlateCheck({ meal }: { meal: Meal }) {
  const g = plateGroups(meal);
  return (
    <div className="grid grid-cols-4 text-center">
      {([['energy', 'Energy', 'text-stone-900'], ['protein', 'Protein', 'text-red-500'], ['veg', 'Veg', 'text-leaf'], ['fruit', 'Fruit', 'text-clay']] as const).map(([k, label, colour]) => (
        <div key={k}>
          <p className={`text-2xl font-bold ${g.has(k) ? colour : 'text-stone-300'}`}>{g.has(k) ? '✓' : '–'}</p>
          <p className="text-xs text-stone-500">{label}</p>
        </div>
      ))}
    </div>
  );
}
