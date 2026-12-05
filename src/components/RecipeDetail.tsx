import { BookOpen, CalendarPlus, Camera, ChevronLeft, ExternalLink, Heart, Share2, ShoppingCart, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { BY_ID } from '../data/eastAfricaPricing';
import { icon } from '../data/icons';
import { headcount, portions, SLOTS, type Overrides } from '../utils/budgetEngine';
import type { Meal, Slot, UserPreferences } from '../types/mealPlan';
import { amount, DishArt, mealName, PlateCheck, servingsCost } from './common';

interface Props {
  meal: Meal; prefs: UserPreferences; overrides: Overrides; currency: string; photo?: string; favourite: boolean;
  onClose: () => void; onFavourite: () => void; onPhoto: (data: string) => void;
  onPlan: (day: number, slot: Slot) => void; onGroceries: () => void; onDelete?: () => void;
}

// Shrink photos before saving so they fit in browser storage.
function readPhoto(e: ChangeEvent<HTMLInputElement>, done: (d: string) => void) {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, 640 / img.width);
    const c = document.createElement('canvas');
    c.width = img.width * scale; c.height = img.height * scale;
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    done(c.toDataURL('image/jpeg', 0.7));
  };
  img.src = url;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function RecipeDetail({ meal, prefs, overrides, currency, photo, favourite, onClose, onFavourite, onPhoto, onPlan, onGroceries, onDelete }: Props) {
  const [day, setDay] = useState(0);
  const [planning, setPlanning] = useState(false);
  const [note, setNote] = useState('');
  const cost = servingsCost(meal, prefs, overrides);
  const share = `https://wa.me/?text=${encodeURIComponent(`${meal.name}\n${meal.items.map(([id, q]) => `• ${BY_ID[id].name} ${amount(id, q * portions(prefs))}`).join('\n')}\n${meal.steps.join('. ')}`)}`;
  const round = 'flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md';
  const action = 'flex flex-col items-center gap-1 text-xs font-medium';

  return (
    <div role="dialog" aria-label={meal.name} className="fixed inset-0 z-30 mx-auto max-w-md overflow-y-auto bg-cream pb-8">
      <div className="relative">
        <DishArt meal={meal} photo={photo} className="h-80 w-full" />
        <button aria-label="Close" className={`${round} absolute left-4 top-4`} onClick={onClose}><ChevronLeft /></button>
        <button aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={favourite} className={`${round} absolute bottom-4 left-4`} onClick={onFavourite}><Heart size={20} className={favourite ? 'fill-red-500 text-red-500' : ''} /></button>
        <label className={`${round} absolute bottom-4 right-4 cursor-pointer`} aria-label="Add your photo"><Camera size={20} /><input type="file" accept="image/*" className="hidden" onChange={e => readPhoto(e, onPhoto)} /></label>
        {onDelete && <button aria-label="Delete dish" className={`${round} absolute right-4 top-4`} onClick={onDelete}><Trash2 size={18} /></button>}
      </div>
      <div className="space-y-4 px-5 pt-4">
        <div><h2 className="text-2xl font-extrabold leading-tight">{mealName(meal, prefs)}</h2><p className="text-xs text-stone-500">{meal.origin}</p></div>
        <div className="grid grid-cols-4">
          <button className={action} onClick={() => { onFavourite(); setNote(favourite ? 'Removed from Favorites' : 'Saved to Favorites'); }}><span className={round}><BookOpen size={18} /></span>Cookbooks</button>
          <button className={action} onClick={() => setPlanning(!planning)}><span className={round}><CalendarPlus size={18} /></span>Meal plan</button>
          <button className={action} onClick={() => { onGroceries(); setNote('Added to your grocery list'); }}><span className={round}><ShoppingCart size={18} /></span>Groceries</button>
          <a className={action} href={share} target="_blank" rel="noreferrer"><span className={round}><Share2 size={18} /></span>Share</a>
        </div>
        {note && <p role="status" className="text-center text-xs font-medium text-leaf">{note}</p>}
        {planning && (
          <div className="card space-y-2">
            <select className="field" aria-label="Day" value={day} onChange={e => setDay(Number(e.target.value))}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select>
            <div className="flex gap-2">{SLOTS.map(s => <button key={s} className="btn-light flex-1 capitalize" onClick={() => { onPlan(day, s); setPlanning(false); setNote(`Added to ${DAYS[day]} ${s}`); }}>{s}</button>)}</div>
          </div>
        )}
        <section className="card"><p className="mb-2 text-xs text-base font-bold text-leaf">On the plate</p><PlateCheck meal={meal} /></section>
        <section className="card text-sm">
          <p className="text-xs text-base font-bold text-leaf">Recipe notes</p>
          <p className="mt-2">Total time: {meal.minutes} min · feeds your {headcount(prefs)}</p>
          <p className="text-stone-500">Cost about {currency} {Math.round(cost / portions(prefs)).toLocaleString()} / adult serving · {currency} {Math.round(cost).toLocaleString()} total</p>
          {meal.source && /^https?:\/\//i.test(meal.source) && <a className="mt-1 flex items-center gap-1 text-leaf" href={meal.source} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Original post</a>}
        </section>
        <section className="card">
          {meal.items.map(([id, q]) => (
            <div key={id} className="flex items-center gap-3 border-b border-stone-100 py-2 last:border-0">
              <span className="text-2xl" aria-hidden>{icon(id, BY_ID[id].aisle)}</span>
              <span className="text-sm font-bold">{amount(id, q * portions(prefs))}</span>
              <span className="text-sm text-stone-500">{BY_ID[id][prefs.lang === 'sw' ? 'sw' : 'name']}</span>
            </div>
          ))}
        </section>
        <ol className="list-decimal space-y-1 pl-5 text-sm">{meal.steps.map(s => <li key={s}>{s}</li>)}</ol>
      </div>
    </div>
  );
}
