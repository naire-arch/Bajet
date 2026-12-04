import { useState } from 'react';
import { BY_ID, INGREDIENTS } from '../data/eastAfricaPricing';
import { allowed, packPrice, type Overrides } from '../utils/budgetEngine';
import type { Meal, UserPreferences } from '../types/mealPlan';

export default function FridgeScanView({ meals, prefs, overrides, currency, onOpen }: { meals: Meal[]; prefs: UserPreferences; overrides: Overrides; currency: string; onOpen: (m: Meal) => void }) {
  const [have, setHave] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const label = (id: string) => BY_ID[id][prefs.lang === 'sw' ? 'sw' : 'name'];
  const shown = INGREDIENTS.filter(i => have.includes(i.id) || `${i.name} ${i.sw}`.toLowerCase().includes(q.toLowerCase()));

  const matches = meals.filter(m => allowed(m, prefs)).map(meal => {
    const missing = meal.items.filter(([id]) => !have.includes(id));
    const cost = missing.reduce((s, [id, qty]) => s + Math.ceil((qty * prefs.people) / BY_ID[id].pack) * packPrice(id, prefs, overrides), 0);
    return { meal, missing, cost, used: meal.items.length - missing.length };
  }).filter(m => m.used > 0).sort((a, b) => a.missing.length - b.missing.length || a.cost - b.cost).slice(0, 12);

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">What is in my kitchen?</h2>
      <input className="field" placeholder="Search foods (English or Kiswahili)" value={q} onChange={e => setQ(e.target.value)} />
      <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto">
        {shown.map(i => {
          const on = have.includes(i.id);
          return <button key={i.id} aria-pressed={on} className={`rounded-full border px-3 py-1 text-sm ${on ? 'border-leaf bg-leaf text-white' : 'border-stone-300 bg-white'}`} onClick={() => setHave(on ? have.filter(x => x !== i.id) : [...have, i.id])}>{label(i.id)}</button>;
        })}
      </div>
      {have.length === 0 && <p className="text-sm text-stone-500">Tap what you have to see dishes you can cook.</p>}
      {matches.map(m => (
        <button key={m.meal.id} className="card w-full text-left text-sm" onClick={() => onOpen(m.meal)}>
          <p className="font-semibold">{prefs.lang === 'sw' ? m.meal.sw : m.meal.name}</p>
          {m.missing.length === 0
            ? <p className="text-leaf">You have everything.</p>
            : <p className="text-stone-600">Buy: {m.missing.map(([id]) => label(id)).join(', ')} ({currency} {m.cost.toLocaleString()} in whole packs)</p>}
        </button>
      ))}
    </div>
  );
}
