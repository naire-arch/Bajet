import { ChevronLeft, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { COUNTRIES, INGREDIENTS } from '../data/eastAfricaPricing';
import { icon } from '../data/icons';
import { headcount } from '../utils/budgetEngine';
import type { Allergen, Country, UserPreferences } from '../types/mealPlan';
import { LIST as APPLIANCES } from './Appliances';

const ALLERGIES: Allergen[] = ['gluten', 'dairy', 'egg', 'fish', 'peanut', 'sesame', 'soy'];
const GOALS = [
  ['balanced', '🍽️', 'Balanced plates', 'Energy food, protein and vegetables'],
  ['save', '🪙', 'Spend less', 'Favour the cheapest dishes'],
  ['veg', '🥬', 'More vegetables and fruit', 'Put greens and fruit first'],
  ['protein', '🫘', 'More protein foods', 'Beans, eggs, milk, fish or meat'],
  ['quick', '⏱️', 'Cook quickly', 'Favour shorter cooking times']
] as const;
const TITLES = ['Who is eating?', 'Your money and shop', 'What can you cook with?', 'What is already at home?', 'Anything to leave out?', 'What matters this week?'];

const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter(v => v !== x) : [...list, x]);

function Counter({ label, hint, value, min, onChange }: { label: string; hint: string; value: number; min: number; onChange: (n: number) => void }) {
  return (
    <div className="card flex items-center gap-3">
      <div className="flex-1"><p className="text-lg font-bold">{label}</p><p className="text-xs text-stone-500">{hint}</p></div>
      <button className="btn-light" aria-label={`Fewer ${label}`} onClick={() => onChange(Math.max(min, value - 1))}><Minus size={16} /></button>
      <output className="w-8 text-center text-2xl font-extrabold">{value}</output>
      <button className="btn-light" aria-label={`More ${label}`} onClick={() => onChange(Math.min(12, value + 1))}><Plus size={16} /></button>
    </div>
  );
}

function Foods({ selected, onChange, lang }: { selected: string[]; onChange: (s: string[]) => void; lang: 'en' | 'sw' }) {
  const [q, setQ] = useState('');
  const shown = INGREDIENTS.filter(i => selected.includes(i.id) || `${i.name} ${i.sw}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <input className="field" placeholder="Search foods in English or Kiswahili" value={q} onChange={e => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {shown.map(i => <button key={i.id} className="chip" aria-pressed={selected.includes(i.id)} onClick={() => onChange(toggle(selected, i.id))}><span aria-hidden>{icon(i.id, i.aisle)} </span>{i[lang === 'sw' ? 'sw' : 'name']}</button>)}
      </div>
    </div>
  );
}

export default function Setup({ initial, onDone, onSkip }: { initial: UserPreferences; onDone: (p: UserPreferences, listOnly: boolean) => void; onSkip: () => void }) {
  const [p, setP] = useState(initial);
  const [step, setStep] = useState(0);
  const set = (patch: Partial<UserPreferences>) => setP(old => ({ ...old, ...patch }));
  const country = COUNTRIES[p.country];
  const finish = (listOnly: boolean) => {
    const a = p.appliances;
    const fuel = a.includes('gas') ? 'gas' : a.includes('jiko') ? 'charcoal' : a.includes('electric') ? 'electric' : p.fuel;
    onDone({ ...p, fuel }, listOnly);
  };

  return (
    <div role="dialog" aria-label="Set up your week" className="fixed inset-0 z-40 mx-auto flex max-w-md flex-col bg-cream">
      <div className="flex items-center gap-3 px-5 pt-3">
        {step > 0 && <button aria-label="Back" onClick={() => setStep(step - 1)}><ChevronLeft /></button>}
        <div className="flex flex-1 gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={TITLES.length} aria-valuenow={step + 1}>
          {TITLES.map((t, i) => <span key={t} className={`h-2 flex-1 rounded-sm ${i <= step ? 'bg-leaf' : 'bg-stone-200'}`} />)}
        </div>
        <button className="text-sm font-bold text-leaf underline" onClick={onSkip}>Skip</button>
      </div>
      <div key={step} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        <h2 className="text-3xl font-extrabold leading-tight">{TITLES[step]}</h2>
        {step === 0 && (
          <>
            <Counter label="Adults" hint="Include teenagers" value={p.people} min={1} onChange={people => set({ people })} />
            <Counter label="Children 6–12" hint="Planned as ¾ of an adult portion" value={p.kids12} min={0} onChange={kids12 => set({ kids12 })} />
            <Counter label="Children 2–5" hint="Planned as ½ of an adult portion" value={p.kids5} min={0} onChange={kids5 => set({ kids5 })} />
            <p className="text-xs text-stone-500">Babies under 2 have their own feeding needs and are not covered. Ask a dietitian or your clinic.</p>
          </>
        )}
        {step === 1 && (
          <>
            <label className="block text-sm font-bold">Country
              <select className="field" value={p.country} onChange={e => { const c = e.target.value as Country; set({ country: c, store: COUNTRIES[c].stores[0], budget: COUNTRIES[c].budgets[1] }); }}>
                {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            </label>
            <p className="text-sm font-bold">Where do you shop?</p>
            <div className="flex flex-wrap gap-2">{country.stores.map(s => <button key={s} className="chip" aria-pressed={p.store === s} onClick={() => set({ store: s })}>{s}</button>)}</div>
            <label className="block text-sm font-bold">Food budget for one week ({country.currency})
              <input className="field !text-3xl font-extrabold" type="number" inputMode="numeric" min={0} value={p.budget || ''} onChange={e => set({ budget: Math.max(0, Number(e.target.value)) })} />
            </label>
            <div className="flex flex-wrap gap-2">{country.budgets.map(b => <button key={b} className="chip" aria-pressed={p.budget === b} onClick={() => set({ budget: b })}>{b.toLocaleString()}</button>)}</div>
            <p className="text-xs text-stone-500">{headcount(p)} eating. Prices in Bajet are estimates you can correct.</p>
          </>
        )}
        {step === 2 && (
          <div className="grid grid-cols-2 gap-3">
            {APPLIANCES.map(([id, emoji, name, hint]) => (
              <button key={id} className="chip !py-4 text-center" aria-pressed={p.appliances.includes(id)} onClick={() => set({ appliances: toggle(p.appliances, id as string) })}>
                <span className="block text-4xl" aria-hidden>{emoji}</span><span className="block">{name}</span><span className="block text-[11px] font-medium opacity-70">{hint}</span>
              </button>
            ))}
          </div>
        )}
        {step === 3 && (
          <>
            <p className="text-sm">Tap what you have enough of for the week. It stays off your shopping list.</p>
            <Foods selected={p.pantry} onChange={pantry => set({ pantry })} lang={p.lang} />
          </>
        )}
        {step === 4 && (
          <>
            <p className="text-sm font-bold">Allergies and intolerances</p>
            <div className="flex flex-wrap gap-2">{ALLERGIES.map(a => <button key={a} className="chip capitalize" aria-pressed={p.avoid.includes(a)} onClick={() => set({ avoid: toggle(p.avoid, a) })}>{a}</button>)}</div>
            <p className="text-xs text-stone-500">Check packet labels too. Bajet only knows the listed ingredients.</p>
            <button className="chip" aria-pressed={p.vegetarian} onClick={() => set({ vegetarian: !p.vegetarian })}>We are vegetarian</button>
            <p className="text-sm font-bold">Foods you do not want</p>
            <Foods selected={p.dislikes} onChange={dislikes => set({ dislikes })} lang={p.lang} />
          </>
        )}
        {step === 5 && (
          <div className="space-y-2">
            {GOALS.map(([id, emoji, name, hint]) => (
              <button key={id} className="chip flex w-full items-center gap-3 !py-3 text-left" aria-pressed={p.goal === id} onClick={() => set({ goal: id })}>
                <span className="text-3xl" aria-hidden>{emoji}</span><span><span className="block text-base font-bold">{name}</span><span className="block text-xs font-medium opacity-70">{hint}</span></span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-2 border-t-2 border-stone-100 px-5 py-4">
        {step < TITLES.length - 1
          ? <button className="btn w-full !py-3 !text-base" onClick={() => setStep(step + 1)}>Next</button>
          : <>
              <button className="btn w-full !py-3 !text-base" onClick={() => finish(false)}>Make my meal plan and list</button>
              <button className="w-full text-sm font-bold text-leaf underline" onClick={() => finish(true)}>Just show me the shopping list</button>
            </>}
      </div>
    </div>
  );
}
