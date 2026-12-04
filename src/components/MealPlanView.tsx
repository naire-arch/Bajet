import { RefreshCw, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { SLOTS, swapOptions, type Overrides } from '../utils/budgetEngine';
import type { DayPlan, Meal, Slot, UserPreferences } from '../types/mealPlan';
import { PlateCheck } from './RecipeSheet';
import Sheet from './Sheet';

const DAYS = { en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], sw: ['Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi', 'Jumapili'] };
const SLOT_NAMES = { en: { breakfast: 'Breakfast', lunch: 'Lunch', supper: 'Supper' }, sw: { breakfast: 'Kiamsha kinywa', lunch: 'Chakula cha mchana', supper: 'Chakula cha jioni' } };

interface Props {
  plan: DayPlan[]; meals: Meal[]; prefs: UserPreferences; overrides: Overrides; currency: string;
  onPlan: (p: DayPlan[]) => void; onShuffle: () => void; onOpen: (m: Meal) => void;
}

export default function MealPlanView({ plan, meals, prefs, overrides, currency, onPlan, onShuffle, onOpen }: Props) {
  const [swap, setSwap] = useState<{ day: number; slot: Slot } | null>(null);
  const find = (id: string) => meals.find(m => m.id === id);
  const put = (id: string) => {
    if (!swap) return;
    onPlan(plan.map((d, i) => (i === swap.day ? { ...d, [swap.slot]: id } : d)));
    setSwap(null);
  };
  const options = swap ? swapOptions(plan, swap.day, swap.slot, meals, prefs, overrides) : [];

  return (
    <div className="space-y-3">
      <button className="btn-light flex items-center gap-2" onClick={onShuffle}><Shuffle size={16} /> New week</button>
      {plan.map((day, i) => (
        <section key={i} className="card">
          <h3 className="mb-2 font-bold">{DAYS[prefs.lang][i]}</h3>
          {SLOTS.map(slot => {
            const meal = find(day[slot]);
            const leftover = slot === 'lunch' && i > 0 && meal?.batch && plan[i - 1].supper === meal.id && prefs.batchCook;
            return (
              <div key={slot} className="flex items-center gap-2 border-t border-stone-100 py-2">
                <button className="min-w-0 flex-1 text-left" disabled={!meal} onClick={() => meal && onOpen(meal)}>
                  <p className="text-[11px] uppercase tracking-wide text-clay">{SLOT_NAMES[prefs.lang][slot]}</p>
                  <p className="text-sm font-medium">{meal ? (prefs.lang === 'sw' ? meal.sw : meal.name) : 'No matching dish'}</p>
                  {meal && <PlateCheck meal={meal} />}
                  {leftover && <p className="text-[11px] font-semibold text-clay">Prepped last night</p>}
                </button>
                <button className="btn-light" aria-label={`Swap ${slot}`} onClick={() => setSwap({ day: i, slot })}><RefreshCw size={14} /></button>
              </div>
            );
          })}
        </section>
      ))}
      {swap && (
        <Sheet title="Swap meal" onClose={() => setSwap(null)}>
          {options.length === 0 && <p className="text-sm">No other dish fits this budget and your filters.</p>}
          <ul className="space-y-2">
            {options.map(o => (
              <li key={o.meal.id}>
                <button className="card w-full text-left text-sm" onClick={() => put(o.meal.id)}>
                  <p className="font-medium">{prefs.lang === 'sw' ? o.meal.sw : o.meal.name}</p>
                  <p className="text-stone-500">{o.meal.minutes} min · week becomes {currency} {o.total.toLocaleString()}</p>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  );
}
