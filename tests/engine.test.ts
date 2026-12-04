import assert from 'node:assert/strict';
import { BY_ID, COUNTRIES, INGREDIENTS } from '../src/data/eastAfricaPricing';
import { MEALS } from '../src/data/eastAfricanMeals';
import { allowed, generatePlan, planIds, planTotal, shoppingList, total } from '../src/utils/budgetEngine';
import type { Country, UserPreferences } from '../src/types/mealPlan';

const base: UserPreferences = { country: 'KE', store: 'Naivas', budget: 3000, people: 1, saveGas: false, batchCook: true, vegetarian: false, avoid: [], lang: 'en', fuel: 'gas', appliances: ['gas', 'fridge'] };

assert.equal(new Set(INGREDIENTS.map(i => i.id)).size, INGREDIENTS.length, 'unique ingredient ids');
assert.equal(new Set(MEALS.map(m => m.id)).size, MEALS.length, 'unique meal ids');
for (const m of MEALS) {
  assert.ok(m.slots.every(Boolean) && m.minutes > 0 && m.steps.length > 0, m.id);
  for (const [id, q] of m.items) assert.ok(BY_ID[id] && q > 0, `${m.id}: ${id}`);
}

const plan = generatePlan(MEALS, base);
assert.equal(planIds(plan).length, 21);
assert.deepEqual(plan, generatePlan(MEALS, base), 'deterministic');
const list = shoppingList(planIds(plan), MEALS, base);
assert.equal(total(list), list.reduce((s, i) => s + i.packs * i.unitPrice, 0));
assert.ok(list.every(i => i.packs * i.ingredient.pack >= i.needed - 1e-6), 'enough packs');

for (const country of Object.keys(COUNTRIES) as Country[]) {
  const p = { ...base, country, store: COUNTRIES[country].stores[0], budget: COUNTRIES[country].budgets[1] };
  const cost = planTotal(generatePlan(MEALS, p), MEALS, p);
  console.log(country, 'one person:', cost, '/', p.budget);
  assert.ok(cost <= p.budget, `${country} default within budget`);
}

const strict: UserPreferences = { ...base, vegetarian: true, avoid: ['gluten', 'dairy', 'egg', 'fish', 'peanut'], budget: 5000, saveGas: true };
const ids = planIds(generatePlan(MEALS, strict));
assert.equal(ids.length, 21, 'strict diet still fills the week');
assert.ok(ids.every(id => allowed(MEALS.find(m => m.id === id)!, strict)), 'restrictions respected');

console.log(`All engine tests passed: ${INGREDIENTS.length} foods, ${MEALS.length} dishes`);
