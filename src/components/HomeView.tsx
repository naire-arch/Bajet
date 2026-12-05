import { ArrowUpDown, Plus, Shuffle } from 'lucide-react';
import { SLOTS, type Overrides } from '../utils/budgetEngine';
import type { DayPlan, Meal, Slot, UserPreferences } from '../types/mealPlan';
import { DishArt, mealName, servingsCost } from './common';

const NAMES = { en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], sw: ['Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi', 'Jumapili'] };
const SLOT = { en: { breakfast: 'Breakfast', lunch: 'Lunch', supper: 'Supper' }, sw: { breakfast: 'Kiamsha kinywa', lunch: 'Mchana', supper: 'Jioni' } };

export const today = () => (new Date().getDay() + 6) % 7;
const dateOf = (i: number) => { const d = new Date(); d.setDate(d.getDate() - today() + i); return d; };

interface Props {
  plan: DayPlan[]; meals: Meal[]; prefs: UserPreferences; overrides: Overrides; currency: string; photos: Record<string, string>;
  day: number; onDay: (d: number) => void; onOpen: (m: Meal) => void; onPick: (day: number, slot: Slot) => void; onShuffle: () => void;
}

export default function HomeView({ plan, meals, prefs, overrides, currency, photos, day, onDay, onOpen, onPick, onShuffle }: Props) {
  const find = (id: string) => meals.find(m => m.id === id);
  const chosen = SLOTS.map(s => find(plan[day][s])).filter(Boolean) as Meal[];
  const dayCost = chosen.reduce((s, m) => s + servingsCost(m, prefs, overrides), 0);

  const typical = (slot: Slot) => {
    const costs = meals.filter(m => m.slots.includes(slot)).map(m => servingsCost(m, prefs, overrides)).sort((a, b) => a - b);
    return Math.round(costs[Math.floor(costs.length / 2)] ?? 0);
  };

  return (
    <div>
      <div className="grid grid-cols-[14px_repeat(7,1fr)] items-center gap-1">
        <span />
        {NAMES.en.map((n, i) => (
          <button key={n} onClick={() => onDay(i)} aria-label={n} aria-pressed={day === i} className="flex flex-col items-center">
            <span className="text-[10px] text-stone-400">{NAMES[prefs.lang][i].replace('Juma', '')[0]}</span>
            <span className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${day === i ? 'bg-leaf text-white shadow-md' : ''}`}>{dateOf(i).getDate()}</span>
            <span className="mt-0.5 h-1 w-1 rounded-full bg-leaf" style={{ opacity: SLOTS.some(s => plan[i][s]) ? 1 : 0 }} />
          </button>
        ))}
        {SLOTS.map(slot => [
          <span key={slot} className="text-[10px] text-stone-400">{SLOT[prefs.lang][slot][0]}</span>,
          ...plan.map((d, i) => {
            const m = find(d[slot]);
            return (
              <button key={slot + i} aria-label={`${NAMES.en[i]} ${slot}`} onClick={() => (m ? onOpen(m) : onPick(i, slot))}
                className={`flex aspect-square items-center justify-center overflow-hidden rounded-xl ${m ? 'shadow-md' : 'border border-dashed border-stone-300'} ${i === day ? '' : 'opacity-90'}`}>
                {m ? <DishArt meal={m} photo={photos[m.id]} className="h-full w-full" /> : <Plus size={14} className="text-leaf" />}
              </button>
            );
          })
        ])}
      </div>

      <div className="mb-3 mt-5 flex items-center justify-between text-xs text-stone-500">
        <span>{NAMES[prefs.lang][day]}, {dateOf(day).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}{day === today() ? ' · today' : ''}</span>
        <span>{chosen.length} meals · ~{currency} {Math.round(dayCost).toLocaleString()}</span>
      </div>

      <div className="space-y-3">
        {SLOTS.map(slot => {
          const m = find(plan[day][slot]);
          if (!m) return (
            <button key={slot} onClick={() => onPick(day, slot)} className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-stone-300 p-3 text-sm text-stone-500">
              <Plus size={18} className="text-leaf" /> Add {SLOT[prefs.lang][slot].toLowerCase()} · ~{currency} {typical(slot).toLocaleString()}
            </button>
          );
          const leftover = slot === 'lunch' && day > 0 && prefs.batchCook && m.batch && plan[day - 1].supper === m.id;
          return (
            <div key={slot} className="card flex items-center gap-3 !p-2.5">
              <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => onOpen(m)}>
                <DishArt meal={m} photo={photos[m.id]} className="h-20 w-20 shrink-0 rounded-xl" />
                <div className="min-w-0">
                  <p className="text-[10px] tracking-wide text-stone-400">{SLOT[prefs.lang][slot]}{leftover ? ' · prepped last night' : ''}</p>
                  <p className="truncate text-sm font-bold">{mealName(m, prefs)}</p>
                  <p className="mt-1 text-xs text-stone-500">~{currency} {Math.round(servingsCost(m, prefs, overrides)).toLocaleString()} · {m.minutes} min</p>
                </div>
              </button>
              <button aria-label={`Swap ${slot}`} className="rounded-xl bg-stone-100 p-2" onClick={() => onPick(day, slot)}><ArrowUpDown size={16} /></button>
            </div>
          );
        })}
      </div>
      <button className="btn-light mx-auto mt-4 flex items-center gap-2" onClick={onShuffle}><Shuffle size={15} /> New week</button>
    </div>
  );
}
