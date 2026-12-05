import { useState } from 'react';
import { COUNTRIES } from '../data/eastAfricaPricing';
import type { Allergen, Country, UserPreferences } from '../types/mealPlan';
import Sheet from './Sheet';

const ALLERGENS: Allergen[] = ['gluten', 'dairy', 'egg', 'fish', 'peanut', 'sesame', 'soy'];

export default function BudgetSetupModal({ prefs, onClose, onSave }: { prefs: UserPreferences; onClose: () => void; onSave: (p: UserPreferences) => void }) {
  const [p, setP] = useState(prefs);
  const c = COUNTRIES[p.country];
  const set = (patch: Partial<UserPreferences>) => setP({ ...p, ...patch });
  const max = c.budgets[3] * 3;

  return (
    <Sheet title="Your budget" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <label className="block">Country
          <select className="field" value={p.country} onChange={e => {
            const country = e.target.value as Country;
            set({ country, store: COUNTRIES[country].stores[0], budget: COUNTRIES[country].budgets[1] });
          }}>
            {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v.name} ({v.currency})</option>)}
          </select>
        </label>
        <label className="block">Where you shop
          <select className="field" value={p.store} onChange={e => set({ store: e.target.value })}>
            {c.stores.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block">Weekly budget ({c.currency})
          <input className="field" type="number" min={0} value={p.budget} onChange={e => set({ budget: Math.max(0, Number(e.target.value)) })} />
          <input className="w-full accent-green-600" type="range" min={0} max={max} step={max / 100} value={p.budget} onChange={e => set({ budget: Math.round(Number(e.target.value)) })} aria-label="Budget slider" />
        </label>
        <div className="flex flex-wrap gap-2">
          {c.budgets.map(b => <button key={b} className="btn-light" onClick={() => set({ budget: b })}>{b.toLocaleString()}</button>)}
        </div>
        <label className="block">Adults and teenagers
          <select className="field" value={p.people} onChange={e => set({ people: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="block">Cooking fuel
          <select className="field" value={p.fuel} onChange={e => set({ fuel: e.target.value as UserPreferences['fuel'] })}>
            <option value="gas">LPG gas</option><option value="charcoal">Charcoal</option><option value="electric">Electricity</option>
          </select>
        </label>
        {([['saveGas', 'Save gas (25 minutes or less)'], ['batchCook', 'Cook once, eat twice (needs a fridge)'], ['vegetarian', 'Vegetarian']] as const).map(([k, label]) => (
          <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={p[k]} onChange={e => set({ [k]: e.target.checked })} />{label}</label>
        ))}
        <fieldset>
          <legend>Leave out</legend>
          <div className="flex flex-wrap gap-3">
            {ALLERGENS.map(a => (
              <label key={a} className="flex items-center gap-1">
                <input type="checkbox" checked={p.avoid.includes(a)} onChange={e => set({ avoid: e.target.checked ? [...p.avoid, a] : p.avoid.filter(x => x !== a) })} />{a}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-stone-500">Filters use the listed ingredients only. Check packet labels for a real allergy.</p>
        </fieldset>
        <button className="btn w-full" onClick={() => onSave(p)}>Make my week</button>
      </div>
    </Sheet>
  );
}
