import { BY_ID, COUNTRIES, isMarket } from '../data/eastAfricaPricing';
import type { DayPlan, FoodGroup, Meal, ShoppingItem, Slot, UserPreferences } from '../types/mealPlan';

export const SLOTS: Slot[] = ['breakfast', 'lunch', 'supper'];
export type Overrides = Record<string, number>; // `${country}:${tier}:${ingredientId}` -> price per pack

export const priceKey = (p: UserPreferences, id: string) => `${p.country}:${isMarket(p.store) ? 'market' : 'supermarket'}:${id}`;

export function packPrice(id: string, p: UserPreferences, o: Overrides = {}): number {
  const own = o[priceKey(p, id)];
  if (own !== undefined) return own;
  const base = BY_ID[id][isMarket(p.store) ? 'market' : 'supermarket'];
  return Math.round(base * COUNTRIES[p.country].factor);
}

/** Adult-portion equivalents. The child factors are planning assumptions for a dietitian to adjust. */
export const portions = (p: UserPreferences) => p.people + p.kids5 * 0.5 + p.kids12 * 0.75;
export const headcount = (p: UserPreferences) => p.people + p.kids5 + p.kids12;

export function allowed(meal: Meal, p: UserPreferences): boolean {
  return meal.items.every(([id]) => {
    const i = BY_ID[id];
    if (p.dislikes.includes(id)) return false;
    if (p.vegetarian && (i.animal === 'meat' || i.animal === 'fish')) return false;
    return !i.allergens.some(a => p.avoid.includes(a));
  });
}

export function shoppingList(mealIds: string[], meals: Meal[], p: UserPreferences, o: Overrides = {}): ShoppingItem[] {
  const need: Record<string, number> = {};
  for (const mid of mealIds) {
    const meal = meals.find(m => m.id === mid);
    if (!meal) continue;
    for (const [id, qty] of meal.items) need[id] = (need[id] ?? 0) + qty * portions(p);
  }
  // Foods already at home are assumed to be enough for the week.
  return Object.entries(need).filter(([id]) => !p.pantry.includes(id)).map(([id, needed]) => {
    const ingredient = BY_ID[id];
    const packs = Math.ceil(needed / ingredient.pack - 1e-9);
    const unitPrice = packPrice(id, p, o);
    return { ingredient, needed, packs, unitPrice, cost: packs * unitPrice };
  });
}

export const total = (items: ShoppingItem[]) => items.reduce((s, i) => s + i.cost, 0);
export const planIds = (plan: DayPlan[]) => plan.flatMap(d => SLOTS.map(s => d[s])).filter(Boolean);
export const planTotal = (plan: DayPlan[], meals: Meal[], p: UserPreferences, o: Overrides = {}) =>
  total(shoppingList(planIds(plan), meals, p, o));

export function plateGroups(meal: Meal): Set<FoodGroup> {
  return new Set(meal.items.map(([id]) => BY_ID[id].group));
}

/** Candidates for a slot; "save gas" is relaxed only if nothing quick exists. */
export function pool(slot: Slot, meals: Meal[], p: UserPreferences): Meal[] {
  const ok = meals.filter(m => m.slots.includes(slot) && allowed(m, p));
  const quick = ok.filter(m => m.minutes <= 25);
  return p.saveGas && quick.length ? quick : ok;
}

// Small seeded generator so the same inputs always give the same plan.
function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const missingGroups = (m: Meal) => ['energy', 'protein', 'veg'].filter(g => !plateGroups(m).has(g as FoodGroup)).length;
const sameDayRepeat = (plan: DayPlan[]) => plan.some(d => { const ids = planIds([d]); return new Set(ids).size < ids.length; });

/**
 * Greedy plan favouring variety, balanced plates and reused packs. If it exceeds the budget,
 * it repeatedly makes the swap that saves the most. The caller checks the final total.
 */
export function generatePlan(meals: Meal[], p: UserPreferences, o: Overrides = {}, seed = 1): DayPlan[] {
  const rnd = random(seed);
  const plan: DayPlan[] = Array.from({ length: 7 }, () => ({ breakfast: '', lunch: '', supper: '' }));
  const used: Record<string, number> = {};
  const share = p.budget / 21;

  for (let day = 0; day < 7; day++) {
    for (const slot of SLOTS) {
      // Cook once, eat twice: tomorrow's lunch is tonight's supper.
      if (slot === 'lunch' && p.batchCook && day > 0) {
        const last = meals.find(m => m.id === plan[day - 1].supper);
        if (last?.batch && last.slots.includes('lunch')) { plan[day].lunch = last.id; continue; }
      }
      const before = planTotal(plan, meals, p, o);
      let best = '', bestScore = Infinity;
      for (const m of pool(slot, meals, p)) {
        plan[day][slot] = m.id;
        const extra = planTotal(plan, meals, p, o) - before;
        const gaps = slot === 'breakfast' ? 0 : missingGroups(m);
        const repeat = SLOTS.some(s => s !== slot && plan[day][s] === m.id) ? 6 : 0;
        const batchBonus = p.batchCook && slot === 'supper' && m.batch ? 0.3 : 0;
        const has = plateGroups(m);
        const goal =
          p.goal === 'veg' ? (has.has('veg') || has.has('fruit') ? 0 : 2) :
          p.goal === 'protein' ? (has.has('protein') ? 0 : 2) :
          p.goal === 'quick' ? m.minutes / 30 :
          p.goal === 'save' ? extra / share : gaps;
        const score = goal + extra / share + (used[m.id] ?? 0) * 1.5 + gaps * 1.5 + repeat - batchBonus + rnd() * 0.8;
        if (score < bestScore) { bestScore = score; best = m.id; }
      }
      plan[day][slot] = best;
      if (best) used[best] = (used[best] ?? 0) + 1;
    }
  }

  let cost = planTotal(plan, meals, p, o);
  // Keep variety and plate balance while cutting cost; relax only if the budget cannot be met otherwise.
  for (const strictSwaps of [true, false]) {
    for (let round = 0; round < 60 && cost > p.budget; round++) {
      let move: { trial: DayPlan[]; cost: number } | null = null;
      for (const slot of SLOTS) {
        for (let day = 0; day < 7; day++) {
          const from = meals.find(m => m.id === plan[day][slot]);
          if (!from) continue;
          for (const m of pool(slot, meals, p)) {
            if (m.id === from.id) continue;
            // Strict pass changes one meal at a time; relaxed pass replaces every serving of a dish.
            const trial = plan.map((d, i) => (d[slot] === from.id && (!strictSwaps || i === day) ? { ...d, [slot]: m.id } : d));
            if (strictSwaps) {
              if (sameDayRepeat(trial) || planIds(trial).filter(id => id === m.id).length > 3) continue;
              if (slot !== 'breakfast' && missingGroups(m) > missingGroups(from)) continue;
            }
            const c = planTotal(trial, meals, p, o);
            if (c < (move?.cost ?? cost)) move = { trial, cost: c };
          }
        }
      }
      if (!move) break;
      plan.splice(0, 7, ...move.trial);
      cost = move.cost;
    }
  }
  return plan;
}

/** Alternatives for one slot, cheapest resulting week first, with the new weekly total. */
export function swapOptions(plan: DayPlan[], day: number, slot: Slot, meals: Meal[], p: UserPreferences, o: Overrides = {}) {
  const now = planTotal(plan, meals, p, o);
  return pool(slot, meals, p)
    .filter(m => m.id !== plan[day][slot])
    .map(meal => ({ meal, total: planTotal(plan.map((d, i) => (i === day ? { ...d, [slot]: meal.id } : d)), meals, p, o) }))
    .filter(x => x.total <= Math.max(p.budget, now))
    .sort((a, b) => a.total - b.total);
}

const FUEL_KES_PER_MIN = { gas: 1.4, charcoal: 1.1, electric: 2.1 };

/** Rough cooking-fuel estimate. A batch dish reused the next day is cooked once. */
export function fuelCost(plan: DayPlan[], meals: Meal[], p: UserPreferences): number {
  let minutes = 0;
  plan.forEach((d, i) => SLOTS.forEach(slot => {
    const m = meals.find(x => x.id === d[slot]);
    if (!m || (p.batchCook && slot === 'lunch' && i > 0 && m.batch && plan[i - 1].supper === m.id)) return;
    minutes += m.minutes;
  }));
  return Math.round(minutes * FUEL_KES_PER_MIN[p.fuel] * COUNTRIES[p.country].factor);
}
