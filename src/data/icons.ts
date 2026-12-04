import type { Aisle } from '../types/mealPlan';

const OWN: Record<string, string> = {
  maize: '🌽', greenmaize: '🌽', freshmaize: '🌽', rice: '🍚', bread: '🍞', pasta: '🍝', wheat: '🫓', oats: '🥣', uji: '🥣',
  potato: '🥔', sweetpotato: '🍠', cassava: '🍠', nduma: '🍠', yam: '🍠', matoke: '🍌', plantain: '🍌', banana: '🍌',
  tomato: '🍅', onion: '🧅', carrot: '🥕', hoho: '🫑', eggplant: '🍆', greenpeas: '🫛', pumpkin: '🎃', cabbage: '🥬',
  mango: '🥭', avocado: '🥑', orange: '🍊', pineapple: '🍍', watermelon: '🍉', pawpaw: '🍈', passion: '🟣', lemon: '🍋',
  gnut: '🥜', beef: '🥩', goat: '🍖', chicken: '🍗', liver: '🥩', matumbo: '🍲', tilapia: '🐟', omena: '🐟', nileperch: '🐟',
  egg: '🥚', milk: '🥛', mala: '🥛', oil: '🫗', sugar: '🍬', salt: '🧂', tea: '🍵', coconut: '🥥', garlic: '🧄'
};
const BY_AISLE: Record<Aisle, string> = {
  'Grains & Flours': '🌾', 'Roots & Bananas': '🍠', 'Vegetables': '🥬', 'Fruits': '🍎', 'Beans & Nuts': '🫘',
  'Meat, Fish, Eggs & Dairy': '🥚', 'Oil, Spices & Other': '🌿'
};
export const icon = (id: string, aisle: Aisle) => OWN[id] ?? BY_AISLE[aisle];
