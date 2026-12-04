import { BY_ID } from '../data/eastAfricaPricing';
import { packPrice, plateGroups, type Overrides } from '../utils/budgetEngine';
import type { Meal, UserPreferences } from '../types/mealPlan';
import Sheet from './Sheet';

export const amount = (id: string, q: number) => {
  const u = BY_ID[id].unit;
  return u === 'pc' ? `${Number(q.toFixed(1))} pc` : `${Math.round(q)} ${u}`;
};

export function PlateCheck({ meal }: { meal: Meal }) {
  const g = plateGroups(meal);
  return (
    <div className="flex flex-wrap gap-1 text-[11px]">
      {([['energy', 'Energy food'], ['protein', 'Protein'], ['veg', 'Vegetables'], ['fruit', 'Fruit']] as const).filter(([k]) => g.has(k)).map(([k, label]) => (
        <span key={k} className="rounded-full bg-green-50 px-2 py-0.5 text-green-800">{label}</span>
      ))}
    </div>
  );
}

export default function RecipeSheet({ meal, prefs, overrides, currency, onClose }: { meal: Meal; prefs: UserPreferences; overrides: Overrides; currency: string; onClose: () => void }) {
  let sum = 0;
  const rows = meal.items.map(([id, q]) => {
    const need = q * prefs.people;
    const cost = (need / BY_ID[id].pack) * packPrice(id, prefs, overrides);
    sum += cost;
    return { id, need, cost };
  });
  return (
    <Sheet title={prefs.lang === 'sw' ? meal.sw : meal.name} onClose={onClose}>
      <p className="mb-2 text-sm text-stone-500">{meal.origin} · {meal.minutes} min · serves {prefs.people}</p>
      <PlateCheck meal={meal} />
      <ul className="my-3 divide-y text-sm">
        {rows.map(r => (
          <li key={r.id} className="flex justify-between py-1">
            <span>{BY_ID[r.id][prefs.lang === 'sw' ? 'sw' : 'name']} · {amount(r.id, r.need)}</span>
            <span>{currency} {Math.round(r.cost).toLocaleString()}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm font-semibold">Ingredients used: about {currency} {Math.round(sum).toLocaleString()}</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">{meal.steps.map(s => <li key={s}>{s}</li>)}</ol>
    </Sheet>
  );
}
