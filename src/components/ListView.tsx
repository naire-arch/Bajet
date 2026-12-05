import { Check, ExternalLink, Leaf, Plus, Share2, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { BY_ID } from '../data/eastAfricaPricing';
import { icon } from '../data/icons';
import { priceKey, total, type Overrides } from '../utils/budgetEngine';
import type { Aisle, ShoppingItem, UserPreferences } from '../types/mealPlan';
import { amount } from './common';

// Links open the service's own site; the list is not sent automatically.
const DELIVERY = {
  KE: [['Naivas', 'https://naivas.online'], ['Carrefour', 'https://www.carrefour.ke/mafken/en'], ['Quickmart', 'https://www.quickmart.co.ke'], ['Glovo', 'https://glovoapp.com/ke/en/delivery_glovo/']],
  UG: [['Vuba Vuba', 'https://www.vubavuba.ug/']],
  TZ: [['Piki (iPhone)', 'https://apps.apple.com/app/id1494331554']],
  RW: [['Vuba Vuba', 'https://www.vubavuba.rw/']]
} as const;

export interface TopUp { id: number; name: string; price: number; done: boolean; currency: string }
const AISLES: Aisle[] = ['Vegetables', 'Fruits', 'Roots & Bananas', 'Grains & Flours', 'Beans & Nuts', 'Meat, Fish, Eggs & Dairy', 'Oil, Spices & Other'];

const Tick = ({ on, label, toggle }: { on: boolean; label: string; toggle: () => void }) => (
  <button role="checkbox" aria-checked={on} aria-label={label} onClick={toggle} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${on ? 'border-leaf bg-leaf text-white' : 'border-stone-300'}`}>{on && <Check size={16} />}</button>
);

interface Props {
  items: ShoppingItem[]; prefs: UserPreferences; currency: string;
  checked: string[]; onChecked: (c: string[]) => void;
  overrides: Overrides; onOverrides: (o: Overrides) => void;
  topUps: TopUp[]; onTopUps: (t: TopUp[]) => void;
  extraCount: number; onClearExtras: () => void; onReview: () => void;
}

export default function ListView({ items, prefs, currency, checked, onChecked, overrides, onOverrides, topUps, onTopUps, extraCount, onClearExtras, onReview }: Props) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const mine = topUps.filter(t => t.currency === currency);
  const sum = total(items) + mine.reduce((s, t) => s + t.price, 0);
  const left = prefs.budget - sum;
  const label = (i: ShoppingItem) => i.ingredient[prefs.lang === 'sw' ? 'sw' : 'name'];
  const text = [
    `Bajet by Waziri: shopping list (${prefs.store})`,
    ...items.filter(i => !checked.includes(i.ingredient.id)).map(i => `• ${label(i)}: ${i.packs} × ${i.ingredient.packLabel}`),
    ...mine.filter(t => !t.done).map(t => `• ${t.name}`),
    `Estimate: ${currency} ${sum.toLocaleString()}`
  ].join('\n');

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onTopUps([...topUps, { id: Date.now(), name: name.trim(), price: Math.max(0, Number(price) || 0), done: false, currency }]);
    setName(''); setPrice(''); setAdding(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div><h2 className="text-3xl font-extrabold">{prefs.lang === 'sw' ? 'Orodha ya soko' : 'Grocery list'}</h2><p className="text-xs text-stone-500">1 weekly shop</p></div>
        <button className="flex items-center gap-1 rounded-full bg-mint px-3 py-1.5 text-xs font-bold text-leaf" onClick={() => setAdding(!adding)}><Plus size={14} /> Top-up item</button>
      </div>
      {adding && (
        <form onSubmit={add} className="card flex gap-2">
          <input className="field" placeholder="Item" value={name} onChange={e => setName(e.target.value)} />
          <input className="field w-24" type="number" min={0} placeholder={currency} value={price} onChange={e => setPrice(e.target.value)} />
          <button className="btn">Add</button>
        </form>
      )}
      <section className="rounded-3xl bg-forest p-5 text-white shadow-lg">
        <p className="text-[11px]">Budget of {currency} {prefs.budget.toLocaleString()}</p>
        <p className={`text-4xl font-extrabold ${left < 0 ? 'text-orange-400' : 'text-lime'}`}>{currency} {sum.toLocaleString()}</p>
        <div className="my-3 h-2 overflow-hidden rounded-full bg-white/15"><div className={`h-full ${left < 0 ? 'bg-orange-400' : 'bg-lime'}`} style={{ width: `${Math.min(100, prefs.budget ? (sum / prefs.budget) * 100 : 100)}%` }} /></div>
        <div className="flex items-center justify-between text-xs">
          <span>{left < 0 ? `${currency} ${(-left).toLocaleString()} over` : `${currency} ${left.toLocaleString()} under`}</span>
          <button className="rounded-full bg-white px-4 py-1.5 font-bold text-stone-900" onClick={onReview}>Review</button>
        </div>
      </section>
      <div className="flex gap-3 rounded-2xl bg-mint p-3 text-xs">
        <Leaf size={18} className="shrink-0 text-leaf" />
        <p>Duplicate ingredients are combined into whole packs. Prices are estimates: tap one and type what you pay.</p>
      </div>
      {extraCount > 0 && <button className="btn-light w-full" onClick={onClearExtras}>Remove {extraCount} extra recipe(s) from list</button>}
      {AISLES.map(aisle => {
        const rows = items.filter(i => i.ingredient.aisle === aisle);
        if (!rows.length) return null;
        return (
          <section key={aisle} className="card">
            <div className="flex justify-between text-sm"><h3 className="text-base font-bold text-leaf">{aisle}</h3><span className="text-stone-400">{rows.length} items</span></div>
            {rows.map(i => {
              const id = i.ingredient.id;
              const done = checked.includes(id);
              return (
                <div key={id} className="flex items-center gap-3 border-b border-stone-100 py-2.5 last:border-0">
                  <Tick on={done} label={`Bought ${label(i)}`} toggle={() => onChecked(done ? checked.filter(x => x !== id) : [...checked, id])} />
                  <span className="text-2xl" aria-hidden>{icon(id, aisle)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{label(i)}</p>
                    <p className="text-xs text-stone-400">{i.packs} × {i.ingredient.packLabel} · need {amount(id, i.needed)}</p>
                  </div>
                  <label className="text-right text-[10px] text-stone-400">{currency}/pack
                    <input className="block w-20 bg-transparent text-right text-sm font-medium text-stone-800" type="number" min={0} value={i.unitPrice} onChange={e => onOverrides({ ...overrides, [priceKey(prefs, id)]: Math.max(0, Number(e.target.value)) })} />
                  </label>
                </div>
              );
            })}
          </section>
        );
      })}
      {mine.length > 0 && (
        <section className="card">
          <h3 className="text-sm text-base font-bold text-leaf">Top-up</h3>
          {mine.map(t => (
            <div key={t.id} className="flex items-center gap-3 py-2 text-sm">
              <Tick on={t.done} label={`Bought ${t.name}`} toggle={() => onTopUps(topUps.map(x => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
              <span className="flex-1 font-bold">{t.name}</span><span>{currency} {t.price.toLocaleString()}</span>
              <button aria-label={`Delete ${t.name}`} onClick={() => onTopUps(topUps.filter(x => x.id !== t.id))}><Trash2 size={15} /></button>
            </div>
          ))}
        </section>
      )}
      <section className="card">
        <h3 className="text-base font-bold">Get it delivered</h3>
        <p className="mb-2 text-xs text-stone-500">Share or copy your list first. Bajet does not place the order or send your list to these services.</p>
        <div className="grid grid-cols-2 gap-2">
          {DELIVERY[prefs.country].map(([name, url]) => <a key={name} className="btn-light flex items-center justify-between" href={url} target="_blank" rel="noreferrer">{name}<ExternalLink size={14} /></a>)}
        </div>
      </section>
      {prefs.pantry.length > 0 && <p className="text-xs text-stone-500">Left off because you have them: {prefs.pantry.map(id => BY_ID[id][prefs.lang === 'sw' ? 'sw' : 'name']).join(', ')}. Change this in Profile.</p>}
      <a className="btn flex items-center justify-center gap-2" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><Share2 size={16} /> Share to WhatsApp</a>
    </div>
  );
}
