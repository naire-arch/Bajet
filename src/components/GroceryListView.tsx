import { Share2 } from 'lucide-react';
import { priceKey, total, type Overrides } from '../utils/budgetEngine';
import type { Aisle, ShoppingItem, UserPreferences } from '../types/mealPlan';
import { amount } from './RecipeSheet';

const AISLES: Aisle[] = ['Grains & Flours', 'Roots & Bananas', 'Vegetables', 'Fruits', 'Beans & Nuts', 'Meat, Fish, Eggs & Dairy', 'Oil, Spices & Other'];

interface Props {
  items: ShoppingItem[]; prefs: UserPreferences; currency: string;
  checked: string[]; onChecked: (c: string[]) => void;
  overrides: Overrides; onOverrides: (o: Overrides) => void;
}

export default function GroceryListView({ items, prefs, currency, checked, onChecked, overrides, onOverrides }: Props) {
  const name = (i: ShoppingItem) => i.ingredient[prefs.lang === 'sw' ? 'sw' : 'name'];
  const sum = total(items);
  const text = [
    `Bajet by Waziri: shopping list (${prefs.store})`,
    ...items.filter(i => !checked.includes(i.ingredient.id)).map(i => `• ${name(i)}: ${i.packs} × ${i.ingredient.packLabel} (${currency} ${i.cost.toLocaleString()})`),
    `Week estimate: ${currency} ${sum.toLocaleString()}`
  ].join('\n');

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-orange-50 p-3 text-xs text-orange-900">Prices are starting estimates, not live shop prices. Type what you actually pay and Bajet remembers it.</p>
      <a className="btn flex items-center justify-center gap-2" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><Share2 size={16} /> Share to WhatsApp</a>
      {AISLES.map(aisle => {
        const rows = items.filter(i => i.ingredient.aisle === aisle);
        if (!rows.length) return null;
        return (
          <section key={aisle} className="card">
            <h3 className="mb-2 font-bold">{aisle}</h3>
            {rows.map(i => {
              const id = i.ingredient.id;
              const done = checked.includes(id);
              return (
                <div key={id} className="flex items-center gap-2 border-t border-stone-100 py-2 text-sm">
                  <input type="checkbox" aria-label={`Bought ${name(i)}`} checked={done} onChange={() => onChecked(done ? checked.filter(x => x !== id) : [...checked, id])} />
                  <div className={`flex-1 ${done ? 'text-stone-400 line-through' : ''}`}>
                    <p className="font-medium">{name(i)}</p>
                    <p className="text-xs text-stone-500">{i.packs} × {i.ingredient.packLabel} · need {amount(id, i.needed)}</p>
                  </div>
                  <label className="text-right text-xs text-stone-500">per pack
                    <input className="field w-24 text-right" type="number" min={0} value={i.unitPrice} onChange={e => onOverrides({ ...overrides, [priceKey(prefs, id)]: Math.max(0, Number(e.target.value)) })} />
                  </label>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
