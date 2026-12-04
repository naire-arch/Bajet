# Bajet by Waziri

East African meal planner and grocery budget. Works offline as a PWA. No account, no server; data stays on the device.

## Features
- 7-day breakfast, lunch and supper plan fitted to a weekly budget, with swaps
- Dishes from across East Africa, English and Kiswahili
- Kenya (KES), Uganda (UGX), Tanzania (TZS), Rwanda (RWF)
- Whole-pack shopping list, editable prices, WhatsApp share
- "What is in my kitchen?", own dishes, spending log, fuel estimate
- Food-group check on each dish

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
