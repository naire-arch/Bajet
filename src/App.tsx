import { CalendarDays, ChefHat, ListChecks, MoreHorizontal, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import BudgetSetupModal from './components/BudgetSetupModal';
import FridgeScanView from './components/FridgeScanView';
import GroceryListView from './components/GroceryListView';
import MealPlanView from './components/MealPlanView';
import MoreView, { type Expense } from './components/MoreView';
import RecipeSheet from './components/RecipeSheet';
import { COUNTRIES } from './data/eastAfricaPricing';
import { MEALS } from './data/eastAfricanMeals';
import type { DayPlan, Meal, UserPreferences } from './types/mealPlan';
import { fuelCost, generatePlan, planIds, shoppingList, total, type Overrides } from './utils/budgetEngine';
import { useStored } from './utils/storage';

const DEFAULTS: UserPreferences = { country: 'KE', store: 'Naivas', budget: 3000, people: 1, saveGas: false, batchCook: true, vegetarian: false, avoid: [], lang: 'en', fuel: 'gas' };
const TABS = [
  { id: 'plan', en: 'Plan', sw: 'Mpango', icon: CalendarDays },
  { id: 'shop', en: 'Shop', sw: 'Soko', icon: ListChecks },
  { id: 'kitchen', en: 'Kitchen', sw: 'Jikoni', icon: ChefHat },
  { id: 'more', en: 'More', sw: 'Zaidi', icon: MoreHorizontal }
] as const;

export default function App() {
  const [prefs, setPrefs] = useStored('prefs', () => DEFAULTS);
  const [overrides, setOverrides] = useStored<Overrides>('prices', () => ({}));
  const [custom, setCustom] = useStored<Meal[]>('custom', () => []);
  const [plan, setPlan] = useStored<DayPlan[]>('plan', () => generatePlan(MEALS, DEFAULTS));
  const [seed, setSeed] = useStored('seed', () => 1);
  const [checked, setChecked] = useStored<string[]>('checked', () => []);
  const [expenses, setExpenses] = useStored<Expense[]>('expenses', () => []);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('plan');
  const [setup, setSetup] = useState(false);
  const [open, setOpen] = useState<Meal | null>(null);

  const meals = useMemo(() => [...MEALS, ...custom], [custom]);
  const items = useMemo(() => shoppingList(planIds(plan), meals, prefs, overrides), [plan, meals, prefs, overrides]);
  const currency = COUNTRIES[prefs.country].currency;
  const sum = total(items);
  const left = prefs.budget - sum;

  const regenerate = (p: UserPreferences, s: number) => {
    setSeed(s);
    setPlan(generatePlan(meals, p, overrides, s));
    setChecked([]);
  };

  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-cream/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-leaf">Bajet <span className="text-sm font-medium text-clay">by Waziri</span></h1>
            <p className="text-xs text-stone-500">{prefs.store} · {prefs.people} {prefs.people === 1 ? 'person' : 'people'}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-light" onClick={() => setPrefs({ ...prefs, lang: prefs.lang === 'en' ? 'sw' : 'en' })}>{prefs.lang === 'en' ? 'Kiswahili' : 'English'}</button>
            <button className="btn-light" aria-label="Budget settings" onClick={() => setSetup(true)}><SlidersHorizontal size={16} /></button>
          </div>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
          <div className={`h-full ${left < 0 ? 'bg-clay' : 'bg-leaf'}`} style={{ width: `${Math.min(100, prefs.budget ? (sum / prefs.budget) * 100 : 100)}%` }} />
        </div>
        <p className="mt-1 flex justify-between text-xs font-medium">
          <span>Food: {currency} {sum.toLocaleString()} of {prefs.budget.toLocaleString()}</span>
          <span className={left < 0 ? 'text-clay' : 'text-leaf'}>{left < 0 ? `Over by ${(-left).toLocaleString()}` : `Left ${left.toLocaleString()}`}</span>
        </p>
        <p className="text-[11px] text-stone-500">Estimated prices · cooking fuel extra, about {currency} {fuelCost(plan, meals, prefs).toLocaleString()}</p>
      </header>

      <main className="p-4">
        {tab === 'plan' && left < 0 && <p className="mb-3 rounded-xl bg-orange-50 p-3 text-sm text-orange-900">This week does not fit your budget. Try "New week", raise the budget, or relax a filter. Please do not skip meals to make it fit.</p>}
        {tab === 'plan' && <MealPlanView plan={plan} meals={meals} prefs={prefs} overrides={overrides} currency={currency} onPlan={setPlan} onShuffle={() => regenerate(prefs, seed + 1)} onOpen={setOpen} />}
        {tab === 'shop' && <GroceryListView items={items} prefs={prefs} currency={currency} checked={checked} onChecked={setChecked} overrides={overrides} onOverrides={setOverrides} />}
        {tab === 'kitchen' && <FridgeScanView meals={meals} prefs={prefs} overrides={overrides} currency={currency} onOpen={setOpen} />}
        {tab === 'more' && <MoreView prefs={prefs} currency={currency} budget={prefs.budget} expenses={expenses} onExpenses={setExpenses} custom={custom} onCustom={next => {
          setCustom(next);
          const ids = new Set([...MEALS, ...next].map(m => m.id));
          setPlan(plan.map(d => ({ breakfast: ids.has(d.breakfast) ? d.breakfast : '', lunch: ids.has(d.lunch) ? d.lunch : '', supper: ids.has(d.supper) ? d.supper : '' })));
        }} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md border-t border-stone-200 bg-white">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex flex-1 flex-col items-center py-2 text-xs ${tab === t.id ? 'text-leaf' : 'text-stone-500'}`}>
            <t.icon size={20} />{t[prefs.lang]}
          </button>
        ))}
      </nav>

      {setup && <BudgetSetupModal prefs={prefs} onClose={() => setSetup(false)} onSave={p => { setPrefs(p); regenerate(p, seed); setSetup(false); }} />}
      {open && <RecipeSheet meal={open} prefs={prefs} overrides={overrides} currency={currency} onClose={() => setOpen(null)} />}
    </div>
  );
}
