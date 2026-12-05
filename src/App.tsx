import { BookOpen, ChefHat, Flame, Home, Languages, Link2, List, Plus, Refrigerator, SlidersHorizontal, User, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import logo from '../public/icon.svg';
import Appliances from './components/Appliances';
import Setup from './components/Setup';
import BudgetSetupModal from './components/BudgetSetupModal';
import { DishArt, mealName, servingsCost } from './components/common';
import CookbookView from './components/CookbookView';
import FridgeScanView from './components/FridgeScanView';
import HomeView, { today } from './components/HomeView';
import ListView, { type TopUp } from './components/ListView';
import MoreView, { type Expense } from './components/MoreView';
import RecipeDetail from './components/RecipeDetail';
import Sheet from './components/Sheet';
import { COUNTRIES } from './data/eastAfricaPricing';
import { MEALS } from './data/eastAfricanMeals';
import type { DayPlan, Meal, Slot, UserPreferences } from './types/mealPlan';
import { fuelCost, generatePlan, headcount, planIds, shoppingList, swapOptions, total, type Overrides } from './utils/budgetEngine';
import { useStored } from './utils/storage';

const DEFAULTS: UserPreferences = { country: 'KE', store: 'Naivas', budget: 3000, people: 1, saveGas: false, batchCook: true, vegetarian: false, avoid: [], lang: 'en', fuel: 'gas', appliances: ['gas', 'fridge'], kids5: 0, kids12: 0, pantry: [], dislikes: [], goal: 'balanced' };
const TABS = [
  { id: 'home', en: 'Home', sw: 'Nyumbani', icon: Home },
  { id: 'list', en: 'List', sw: 'Soko', icon: List },
  { id: 'book', en: 'Cookbook', sw: 'Mapishi', icon: BookOpen },
  { id: 'profile', en: 'Profile', sw: 'Wasifu', icon: User }
] as const;
type Panel = 'setup' | 'budget' | 'appliances' | 'add' | 'dish' | 'kitchen' | 'spending' | null;

/** Appliances decide cooking time and whether leftovers can be kept safely. */
const adapt = (meals: Meal[], p: UserPreferences) =>
  p.appliances.includes('pressure') ? meals.map(m => (m.minutes >= 60 ? { ...m, minutes: Math.round(m.minutes / 2) } : m)) : meals;
const effective = (p: UserPreferences): UserPreferences => ({ ...p, batchCook: p.batchCook && p.appliances.includes('fridge') });

export default function App() {
  const [stored, setPrefs] = useStored('prefs', () => DEFAULTS);
  const saved = useMemo(() => ({ ...DEFAULTS, ...stored }), [stored]);
  const prefs = useMemo(() => effective(saved), [saved]);
  const [overrides, setOverrides] = useStored<Overrides>('prices', () => ({}));
  const [custom, setCustom] = useStored<Meal[]>('custom', () => []);
  const [plan, setPlan] = useStored<DayPlan[]>('plan', () => generatePlan(MEALS, DEFAULTS));
  const [seed, setSeed] = useStored('seed', () => 1);
  const [checked, setChecked] = useStored<string[]>('checked', () => []);
  const [expenses, setExpenses] = useStored<Expense[]>('expenses', () => []);
  const [favourites, setFavourites] = useStored<string[]>('favourites', () => []);
  const [photos, setPhotos] = useStored<Record<string, string>>('photos', () => ({}));
  const [extras, setExtras] = useStored<string[]>('extras', () => []);
  const [topUps, setTopUps] = useStored<TopUp[]>('topups', () => []);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('home');
  const [day, setDay] = useState(today);
  const [onboarded, setOnboarded] = useStored('onboarded', () => false);
  const [panel, setPanel] = useState<Panel>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [pick, setPick] = useState<{ day: number; slot: Slot } | null>(null);

  const meals = useMemo(() => adapt([...MEALS, ...custom], prefs), [custom, prefs]);
  const items = useMemo(() => shoppingList([...planIds(plan), ...extras], meals, prefs, overrides), [plan, extras, meals, prefs, overrides]);
  const currency = COUNTRIES[prefs.country].currency;
  const sum = total(items) + topUps.filter(t => t.currency === currency).reduce((s, t) => s + t.price, 0);
  const find = (id: string) => meals.find(m => m.id === id);
  const open = openId ? find(openId) : undefined;
  const setSlot = (d: number, slot: Slot, id: string) => setPlan(plan.map((x, i) => (i === d ? { ...x, [slot]: id } : x)));

  const regenerate = (p: UserPreferences, s: number) => {
    const e = effective(p);
    setSeed(s);
    setPlan(generatePlan(adapt([...MEALS, ...custom], e), e, overrides, s));
    setChecked([]);
  };

  const removeDish = (id: string) => {
    setOpenId(null);
    setCustom(custom.filter(m => m.id !== id));
    setPlan(plan.map(d => ({ breakfast: d.breakfast === id ? '' : d.breakfast, lunch: d.lunch === id ? '' : d.lunch, supper: d.supper === id ? '' : d.supper })));
    setExtras(extras.filter(x => x !== id));
    setFavourites(favourites.filter(x => x !== id));
  };

  const planned = [...new Set(planIds(plan))].map(find).filter(Boolean) as Meal[];
  const collections = [
    { title: 'Favorites', meals: meals.filter(m => favourites.includes(m.id)) },
    { title: "This week's plan", meals: planned },
    { title: 'Quick meals', meals: meals.filter(m => m.minutes <= 25) },
    { title: 'Budget bowls', meals: meals.filter(m => !m.slots.includes('breakfast')).sort((a, b) => servingsCost(a, prefs, overrides) - servingsCost(b, prefs, overrides)).slice(0, 12) },
    { title: 'My dishes', meals: meals.filter(m => m.id.startsWith('custom-')) }
  ];
  const options = pick ? swapOptions(plan, pick.day, pick.slot, meals, prefs, overrides) : [];
  const row = 'card flex w-full items-center gap-3 text-left text-sm font-bold';

  return (
    <div className="mx-auto min-h-screen max-w-md pb-28">
      <main className="p-4">
        {tab === 'home' && (
          <>
            <header className="mb-4 flex items-center justify-between">
              <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight">
                <img src={logo} alt="" className="h-8 w-8 rounded-xl" />Bajet<span className="text-xs font-medium text-stone-400">by Waziri</span>
              </h1>
              <button aria-label="Budget settings" className="rounded-2xl bg-stone-100 p-3" onClick={() => setPanel('budget')}><SlidersHorizontal size={18} /></button>
            </header>
            <button className="mb-3 flex w-full justify-between rounded-2xl bg-mint px-3 py-2 text-xs font-bold" onClick={() => setTab('list')}>
              <span>Week: {currency} {sum.toLocaleString()} of {prefs.budget.toLocaleString()}</span>
              <span className={sum > prefs.budget ? 'text-clay' : 'text-ink'}>{sum > prefs.budget ? 'Over budget' : 'Within budget'} · estimates</span>
            </button>
            {sum > prefs.budget && <p className="mb-3 rounded-xl bg-orange-50 p-3 text-xs text-orange-900">Try a new week, raise the budget or relax a filter. Please do not skip meals to make it fit.</p>}
            <HomeView plan={plan} meals={meals} prefs={prefs} overrides={overrides} currency={currency} photos={photos} day={day} onDay={setDay}
              onOpen={m => setOpenId(m.id)} onPick={(d, slot) => setPick({ day: d, slot })} onShuffle={() => regenerate(saved, seed + 1)} />
          </>
        )}
        {tab === 'list' && <ListView items={items} prefs={prefs} currency={currency} checked={checked} onChecked={setChecked} overrides={overrides} onOverrides={setOverrides}
          topUps={topUps} onTopUps={setTopUps} extraCount={extras.length} onClearExtras={() => setExtras([])} onReview={() => setPanel('budget')} />}
        {tab === 'book' && <CookbookView collections={collections} all={meals} prefs={prefs} photos={photos} onOpen={m => setOpenId(m.id)} onImport={() => setPanel('dish')} />}
        {tab === 'profile' && (
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold">Profile</h2>
            <p className="text-sm text-stone-500">{prefs.store}, {headcount(prefs)} eating. Fuel about {currency} {fuelCost(plan, meals, prefs).toLocaleString()} a week</p>
            <button className={row} onClick={() => setPanel('setup')}><ChefHat className="text-leaf" /> Answer the setup questions again</button>
            <button className={row} onClick={() => setPanel('budget')}><SlidersHorizontal className="text-leaf" /> Budget, household and diet</button>
            <button className={row} onClick={() => setPanel('appliances')}><Flame className="text-leaf" /> My appliances</button>
            <button className={row} onClick={() => setPanel('kitchen')}><Refrigerator className="text-leaf" /> What is in my kitchen?</button>
            <button className={row} onClick={() => setPanel('spending')}><Wallet className="text-leaf" /> What I actually spent</button>
            <button className={row} onClick={() => setPrefs({ ...saved, lang: saved.lang === 'en' ? 'sw' : 'en' })}><Languages className="text-leaf" /> {saved.lang === 'en' ? 'Tumia Kiswahili' : 'Use English'}</button>
            <p className="text-xs text-stone-500">Bajet is a planning tool, not medical nutrition therapy. If you have diabetes or kidney disease, are pregnant, or are feeding an infant or sick person, see a registered dietitian. Your data stays on this device.</p>
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-3 z-20 mx-auto flex max-w-md items-center gap-3 px-3">
        <nav className="flex flex-1 rounded-full border border-stone-100 bg-white px-2 shadow-lg">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id} className={`flex flex-1 flex-col items-center py-2 text-[11px] font-medium ${tab === t.id ? 'text-leaf' : 'text-stone-400'}`}>
              <t.icon size={21} />{t[prefs.lang]}
            </button>
          ))}
        </nav>
        <button aria-label="Add" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-leaf text-white shadow-lg" onClick={() => setPanel('add')}><Plus size={28} /></button>
      </div>

      {(!onboarded || panel === 'setup') && (
        <Setup initial={saved} onSkip={() => { setOnboarded(true); setPanel(null); }} onDone={(p, listOnly) => {
          setPrefs(p); regenerate(p, seed); setOnboarded(true); setPanel(null); setTab(listOnly ? 'list' : 'home');
        }} />
      )}
      {pick && (
        <Sheet title="Choose a dish" onClose={() => setPick(null)}>
          {plan[pick.day][pick.slot] && <button className="btn-light mb-2 w-full" onClick={() => { setSlot(pick.day, pick.slot, ''); setPick(null); }}>Leave this slot empty</button>}
          {options.length === 0 && <p className="text-sm">No dish fits this budget and your filters.</p>}
          <ul className="space-y-2">
            {options.map(o => (
              <li key={o.meal.id}>
                <button className="card flex w-full items-center gap-3 !p-2 text-left text-sm" onClick={() => { setSlot(pick.day, pick.slot, o.meal.id); setPick(null); }}>
                  <DishArt meal={o.meal} photo={photos[o.meal.id]} className="h-14 w-14 shrink-0 rounded-xl" />
                  <span><b>{mealName(o.meal, prefs)}</b><br /><span className="text-xs text-stone-500">{o.meal.minutes} min · week food {currency} {o.total.toLocaleString()}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      {open && <RecipeDetail key={open.id} meal={open} prefs={prefs} overrides={overrides} currency={currency} photo={photos[open.id]} favourite={favourites.includes(open.id)}
        onClose={() => setOpenId(null)} onFavourite={() => setFavourites(favourites.includes(open.id) ? favourites.filter(x => x !== open.id) : [...favourites, open.id])}
        onPhoto={data => setPhotos({ ...photos, [open.id]: data })} onPlan={(d, s) => setSlot(d, s, open.id)} onGroceries={() => setExtras([...extras, open.id])}
        onDelete={open.id.startsWith('custom-') ? () => removeDish(open.id) : undefined} />}
      {panel === 'budget' && <BudgetSetupModal prefs={saved} onClose={() => setPanel(null)} onSave={p => { setPrefs(p); regenerate(p, seed); setPanel(null); }} />}
      {panel === 'appliances' && <Appliances selected={saved.appliances} onClose={() => setPanel(null)} onSave={appliances => {
        const fuel = appliances.includes('gas') ? 'gas' : appliances.includes('jiko') ? 'charcoal' : appliances.includes('electric') ? 'electric' : saved.fuel;
        const p = { ...saved, appliances, fuel } as UserPreferences;
        setPrefs(p); regenerate(p, seed); setPanel(null);
      }} />}
      {panel === 'add' && (
        <Sheet title="Add" onClose={() => setPanel(null)}>
          <div className="space-y-2">
            <button className={row} onClick={() => setPanel('dish')}><Link2 className="text-leaf" /> Save a recipe or my own dish</button>
            <button className={row} onClick={() => setPanel('kitchen')}><Refrigerator className="text-leaf" /> Cook from what I have</button>
          </div>
        </Sheet>
      )}
      {panel === 'kitchen' && <Sheet title="My kitchen" onClose={() => setPanel(null)}><FridgeScanView meals={meals} prefs={prefs} overrides={overrides} currency={currency} onOpen={m => { setPanel(null); setOpenId(m.id); }} /></Sheet>}
      {(panel === 'dish' || panel === 'spending') && (
        <Sheet title={panel === 'dish' ? 'Add a dish' : 'Spending'} onClose={() => setPanel(null)}>
          <MoreView mode={panel} prefs={prefs} currency={currency} budget={prefs.budget} expenses={expenses} onExpenses={setExpenses} custom={custom} onCustom={next => {
            setCustom(next);
            if (next.length > custom.length) { setPanel(null); setOpenId(next[next.length - 1].id); }
          }} />
        </Sheet>
      )}
    </div>
  );
}
