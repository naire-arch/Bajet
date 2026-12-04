export type Country = 'KE' | 'UG' | 'TZ' | 'RW';
export type StoreTier = 'market' | 'supermarket';
export type Aisle = 'Grains & Flours' | 'Roots & Bananas' | 'Vegetables' | 'Fruits' | 'Beans & Nuts' | 'Meat, Fish, Eggs & Dairy' | 'Oil, Spices & Other';
export type FoodGroup = 'energy' | 'protein' | 'veg' | 'fruit' | 'extra';
export type Allergen = 'gluten' | 'dairy' | 'egg' | 'fish' | 'peanut';
export type Slot = 'breakfast' | 'lunch' | 'supper';

export interface Ingredient {
  id: string; name: string; sw: string; aisle: Aisle; group: FoodGroup;
  unit: 'g' | 'ml' | 'pc'; pack: number; packLabel: string;
  market: number; supermarket: number; // KES estimate per pack
  allergens: Allergen[]; animal?: 'meat' | 'fish' | 'dairy' | 'egg';
}
export interface Meal {
  id: string; name: string; sw: string; origin: string; slots: Slot[];
  minutes: number; batch: boolean;
  items: [ingredientId: string, qtyPerPerson: number][];
  steps: string[];
  source?: string; // link the user saved the recipe from
}
export interface DayPlan { breakfast: string; lunch: string; supper: string }
export interface ShoppingItem { ingredient: Ingredient; needed: number; packs: number; unitPrice: number; cost: number }
export interface UserPreferences {
  country: Country; store: string; budget: number; people: number;
  saveGas: boolean; batchCook: boolean; vegetarian: boolean; avoid: Allergen[];
  lang: 'en' | 'sw'; fuel: 'gas' | 'charcoal' | 'electric';
  appliances: string[];
}
