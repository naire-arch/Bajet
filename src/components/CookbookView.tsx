import { BookOpen, ChevronLeft, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import type { Meal, UserPreferences } from '../types/mealPlan';
import { DishArt, mealName } from './common';

export interface Collection { title: string; meals: Meal[] }
const CHIPS = ['All', 'Breakfast', 'Lunch', 'Supper', 'Under 25 min'] as const;

export default function CookbookView({ collections, all, prefs, photos, onOpen, onImport }: { collections: Collection[]; all: Meal[]; prefs: UserPreferences; photos: Record<string, string>; onOpen: (m: Meal) => void; onImport: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [chip, setChip] = useState<(typeof CHIPS)[number]>('All');
  const source = open === 'All recipes' ? all : collections.find(c => c.title === open)?.meals ?? [];
  const shown = source.filter(m =>
    `${m.name} ${m.sw} ${m.origin}`.toLowerCase().includes(q.toLowerCase()) &&
    (chip === 'All' || (chip === 'Under 25 min' ? m.minutes <= 25 : m.slots.includes(chip.toLowerCase() as 'lunch'))));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1 text-3xl font-extrabold">
          {open && <button aria-label="Back to cookbooks" onClick={() => { setOpen(null); setQ(''); setChip('All'); }}><ChevronLeft /></button>}
          <span className={open ? 'text-xl' : ''}>{open ?? 'Cookbooks'}</span>
        </h2>
        <button className="btn flex items-center gap-1 !rounded-full" onClick={onImport}><Plus size={15} /> Import</button>
      </div>
      <label className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5">
        <Search size={16} className="text-stone-400" />
        <input className="w-full bg-transparent text-sm outline-none" placeholder="Search recipes" value={q} onChange={e => { setQ(e.target.value); if (e.target.value && !open) setOpen('All recipes'); }} autoFocus={q !== ''} />
      </label>
      {!open ? (
        <>
          <p className="text-xs text-stone-500">{collections.length + 1} collections</p>
          <div className="grid grid-cols-2 gap-3">
            {[...collections, { title: 'All recipes', meals: all }].map(c => (
              <button key={c.title} className="card !p-2 text-left" onClick={() => setOpen(c.title)}>
                <div className="relative grid h-32 grid-cols-3 grid-rows-2 gap-0.5 overflow-hidden rounded-xl bg-[#eef3e4]">
                  {c.meals.slice(0, 3).map((m, i) => <div key={m.id} className={`min-h-0 ${i === 0 ? 'col-span-2 row-span-2' : ''}`}><DishArt meal={m} photo={photos[m.id]} className="h-full w-full" /></div>)}
                  <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium shadow"><BookOpen size={11} />{c.meals.length}</span>
                </div>
                <p className="mt-2 text-sm font-bold">{c.title}</p>
                <p className="text-xs text-stone-500">{c.meals.length} recipes</p>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CHIPS.map(c => <button key={c} onClick={() => setChip(c)} className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${chip === c ? 'border-[#1f2e1a] bg-[#1f2e1a] text-white' : 'border-stone-200 bg-white'}`}>{c}</button>)}
          </div>
          {shown.length === 0 && <p className="text-sm text-stone-500">No recipes here yet.</p>}
          <div className="grid grid-cols-2 gap-3">
            {shown.map(m => (
              <button key={m.id} className="overflow-hidden rounded-2xl bg-white text-left shadow-md" onClick={() => onOpen(m)}>
                <DishArt meal={m} photo={photos[m.id]} className="h-28 w-full" />
                <p className="p-2 text-xs font-bold">{mealName(m, prefs)}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
