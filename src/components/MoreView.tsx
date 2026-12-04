import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { BY_ID, INGREDIENTS } from '../data/eastAfricaPricing';
import type { Meal, Slot, UserPreferences } from '../types/mealPlan';

export interface Expense { id: number; item: string; amount: number; date: string; currency: string }

interface Props {
  prefs: UserPreferences; currency: string; budget: number;
  expenses: Expense[]; onExpenses: (e: Expense[]) => void;
  custom: Meal[]; onCustom: (m: Meal[]) => void;
}

export default function MoreView({ prefs, currency, budget, expenses, onExpenses, custom, onCustom }: Props) {
  const [item, setItem] = useState('');
  const [spent, setSpent] = useState('');
  const [name, setName] = useState('');
  const [slot, setSlot] = useState<Slot>('supper');
  const [parts, setParts] = useState<[string, number][]>([]);
  const [food, setFood] = useState(INGREDIENTS[0].id);
  const [qty, setQty] = useState('');
  const mine = expenses.filter(e => e.currency === currency);
  const sum = mine.reduce((s, e) => s + e.amount, 0);

  const addExpense = (e: FormEvent) => {
    e.preventDefault();
    if (!item.trim() || !(Number(spent) > 0)) return;
    onExpenses([{ id: Date.now(), item: item.trim(), amount: Number(spent), currency, date: new Date().toLocaleDateString() }, ...expenses]);
    setItem(''); setSpent('');
  };
  const addPart = () => {
    if (!(Number(qty) > 0)) return;
    setParts([...parts.filter(p => p[0] !== food), [food, Number(qty)]]);
    setQty('');
  };
  const saveDish = () => {
    if (!name.trim() || !parts.length) return;
    onCustom([...custom, { id: `custom-${Date.now()}`, name: name.trim(), sw: name.trim(), origin: 'My kitchen', slots: [slot], minutes: 30, batch: false, items: parts, steps: ['Cook your own way.'] }]);
    setName(''); setParts([]);
  };
  const unit = (id: string) => ({ g: 'grams', ml: 'ml', pc: 'pieces' })[BY_ID[id].unit];

  return (
    <div className="space-y-3 text-sm">
      <section className="card space-y-2">
        <h2 className="font-bold">What I actually spent</h2>
        <p>Spent {currency} {sum.toLocaleString()} · left {currency} {(budget - sum).toLocaleString()}</p>
        <form className="flex gap-2" onSubmit={addExpense}>
          <input className="field" placeholder="Item (e.g. M-Pesa at soko)" value={item} onChange={e => setItem(e.target.value)} />
          <input className="field w-24" type="number" min={1} placeholder={currency} value={spent} onChange={e => setSpent(e.target.value)} />
          <button className="btn">Add</button>
        </form>
        {mine.map(e => (
          <div key={e.id} className="flex justify-between border-t pt-1">
            <span>{e.item} <span className="text-stone-400">{e.date}</span></span>
            <span className="flex items-center gap-2">{e.amount.toLocaleString()}<button aria-label="Delete" onClick={() => onExpenses(expenses.filter(x => x.id !== e.id))}><Trash2 size={14} /></button></span>
          </div>
        ))}
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Add my own dish</h2>
        <input className="field" placeholder="Dish name" value={name} onChange={e => setName(e.target.value)} />
        <select className="field" aria-label="Meal time" value={slot} onChange={e => setSlot(e.target.value as Slot)}>
          <option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="supper">Supper</option>
        </select>
        <div className="flex gap-2">
          <select className="field" aria-label="Food" value={food} onChange={e => setFood(e.target.value)}>
            {INGREDIENTS.map(i => <option key={i.id} value={i.id}>{i[prefs.lang === 'sw' ? 'sw' : 'name']}</option>)}
          </select>
          <input className="field w-28" type="number" min={0} placeholder={unit(food)} value={qty} onChange={e => setQty(e.target.value)} />
          <button className="btn-light" onClick={addPart}>+</button>
        </div>
        <p className="text-xs text-stone-500">Amounts are per person. {parts.map(([id, q]) => `${BY_ID[id].name} ${q} ${unit(id)}`).join(', ')}</p>
        <button className="btn" onClick={saveDish} disabled={!name.trim() || !parts.length}>Save dish</button>
        {custom.map(m => (
          <div key={m.id} className="flex justify-between border-t pt-1">
            <span>{m.name}</span>
            <button aria-label={`Delete ${m.name}`} onClick={() => onCustom(custom.filter(x => x.id !== m.id))}><Trash2 size={14} /></button>
          </div>
        ))}
      </section>
      <p className="text-xs text-stone-500">Bajet is a planning tool, not medical nutrition therapy. If you have diabetes, kidney disease, are pregnant, or are feeding an infant or sick person, see a registered dietitian. Your data stays on this device.</p>
    </div>
  );
}
