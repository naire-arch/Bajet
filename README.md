# Bajet by Waziri

East African meal planner and grocery budget. Works offline as a PWA. No account, no server; data stays on the device.

## Features
- Setup questions before the first plan: household with children, budget, shop, appliances, food at home, allergies, dislikes, goal
- Links to delivery services on the shopping list (orders are not sent automatically)
- Home: week grid of breakfast, lunch and supper, day cards, swaps and empty slots
- Grocery list: budget card, whole packs, editable prices, top-up items, WhatsApp share
- Cookbooks: favourites, this week, quick meals, budget bowls, own dishes, search and filters
- Recipe page: your own photo, favourite, add to plan or groceries, share, food-group check
- Appliances (gas, jiko, electric, pressure cooker, fridge) shape cooking time, leftovers and fuel estimate
- Save a recipe link with its ingredients (typed by you), kitchen matching, spending log
- English and Kiswahili for the main labels; KES, UGX, TZS, RWF

## Run
    npm install
    npm run dev
    npm test
    npm run build

## Deploy
**GitHub Pages:** push everything (including `package-lock.json` and `.github`) to `main`, then set Settings → Pages → Source to **GitHub Actions**.
**Vercel:** import the repository; the Vite preset needs no changes.

## Data and limits
- All prices are hand-set starting estimates, not surveyed. Other currencies are scaled from KES by a rough fixed factor. Both supermarket and market prices are generic, not specific to any named store.
- Recipes and portions are starting points and have not been validated by testing.
- No calorie or nutrient figures yet. Add them only from a published source such as the Kenya Food Composition Tables (2018).
- The food list is broad but not complete. Add foods in `src/data/eastAfricaPricing.ts` and dishes in `src/data/eastAfricanMeals.ts`.
