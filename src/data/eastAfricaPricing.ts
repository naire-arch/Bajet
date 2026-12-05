import type { Aisle, Allergen, Country, FoodGroup, Ingredient } from '../types/mealPlan';

// Starting ESTIMATES in Kenya shillings, not surveyed prices. Users correct them in the Shop tab.
// Row: id | name | Kiswahili | unit | pack | pack label | market | supermarket | group | flags
const TABLE: Record<Aisle, string> = {
'Grains & Flours': `
maize|Maize flour|Unga wa mahindi|g|1000|1 kg packet|75|90|energy
uji|Millet-sorghum uji flour|Unga wa uji|g|1000|1 kg packet|150|190|energy
millet|Finger millet flour|Unga wa wimbi|g|1000|1 kg packet|160|200|energy
wheat|Wheat flour|Unga wa ngano|g|1000|1 kg packet|90|105|energy|gluten
rice|Rice|Mchele|g|1000|1 kg|160|190|energy
greenmaize|Dry whole maize|Mahindi makavu|g|1000|1 kg|60|90|energy
freshmaize|Green maize|Mahindi mabichi|pc|1|1 cob|20|30|energy
bread|Bread|Mkate|g|400|400 g loaf|65|70|energy|gluten
pasta|Spaghetti|Tambi|g|400|400 g packet|85|100|energy|gluten
oats|Oats|Shayiri ya oats|g|500|500 g|180|200|energy|gluten
teff|Teff flour|Unga wa teff|g|1000|1 kg|350|420|energy
sorghum|Sorghum grain or flour|Mtama|g|1000|1 kg|110|150|energy`,
'Roots & Bananas': `
potato|Irish potatoes|Viazi mviringo|g|1000|1 kg|70|100|energy
sweetpotato|Sweet potatoes|Viazi vitamu|g|1000|1 kg|80|120|energy
cassava|Cassava|Muhogo|g|1000|1 kg|60|100|energy
nduma|Arrowroot|Nduma|g|1000|1 kg|150|200|energy
yam|Yams|Viazi vikuu|g|1000|1 kg|150|220|energy
matoke|Cooking bananas|Matoke|g|1000|1 kg|80|120|energy
plantain|Ripe plantain|Ndizi mzuzu|pc|1|1 piece|15|25|energy`,
'Vegetables': `
sukuma|Collard greens|Sukuma wiki|g|250|1 bunch|20|35|veg
spinach|Spinach|Mchicha wa kizungu|g|250|1 bunch|20|35|veg
managu|African nightshade|Managu|g|250|1 bunch|30|50|veg
terere|Amaranth leaves|Terere|g|250|1 bunch|30|50|veg
kunde|Cowpea leaves|Kunde|g|250|1 bunch|30|50|veg
saga|Spider plant|Saga|g|250|1 bunch|30|50|veg
mrenda|Jute mallow|Mrenda|g|250|1 bunch|30|50|veg
cassavaleaf|Cassava leaves|Kisamvu|g|250|1 bunch|30|50|veg
pumpkinleaf|Pumpkin leaves|Majani ya malenge|g|250|1 bunch|25|45|veg
cabbage|Cabbage|Kabichi|g|1000|1 head|50|80|veg
tomato|Tomatoes|Nyanya|g|500|500 g|50|70|veg
onion|Onions|Vitunguu|g|500|500 g|50|70|veg
carrot|Carrots|Karoti|g|500|500 g|40|60|veg
hoho|Green capsicum|Pilipili hoho|g|250|250 g|30|50|veg
pumpkin|Pumpkin|Malenge|g|1000|1 kg|60|100|veg
eggplant|Eggplant|Biringanya|g|500|500 g|50|75|veg
okra|Okra|Bamia|g|250|250 g|40|60|veg
greenpeas|Fresh peas|Minji|g|250|250 g|60|90|veg
dhania|Coriander|Dhania|g|50|1 bunch|10|20|extra`,
'Fruits': `
banana|Sweet bananas|Ndizi mbivu|pc|1|1 piece|10|15|fruit
mango|Mangoes|Maembe|pc|1|1 piece|20|35|fruit
avocado|Avocado|Parachichi|pc|1|1 piece|20|35|fruit
orange|Oranges|Machungwa|pc|1|1 piece|15|25|fruit
pawpaw|Pawpaw|Papai|g|1000|1 fruit|80|130|fruit
pineapple|Pineapple|Nanasi|g|1000|1 fruit|100|150|fruit
watermelon|Watermelon|Tikiti maji|g|1000|1 kg|60|90|fruit
passion|Passion fruit|Karakara|g|500|500 g|70|110|fruit
lemon|Lemons|Ndimu|pc|1|1 piece|10|15|extra`,
'Beans & Nuts': `
beans|Dry beans|Maharagwe|g|1000|1 kg|150|200|protein
ndengu|Green grams|Ndengu|g|500|500 g|90|120|protein
njahi|Black beans (lablab)|Njahi|g|500|500 g|130|180|protein
cowpea|Cowpeas|Kunde kavu|g|500|500 g|80|120|protein
lentil|Lentils|Kamande|g|500|500 g|100|130|protein
chickpea|Chickpea flour (shiro)|Unga wa dengu|g|500|500 g|170|220|protein
pigeonpea|Pigeon peas|Mbaazi|g|500|500 g|100|150|protein
soya|Soya chunks|Soya|g|200|200 g|55|65|protein|soy
gnut|Groundnut paste|Siagi ya karanga|g|250|250 g|100|130|protein|peanut
simsim|Sesame (simsim)|Ufuta|g|200|200 g|80|110|extra|sesame`,
'Meat, Fish, Eggs & Dairy': `
beef|Beef|Nyama ya ng'ombe|g|500|500 g|325|380|protein|meat
goat|Goat meat|Nyama ya mbuzi|g|500|500 g|375|450|protein|meat
chicken|Chicken|Kuku|g|1000|1 kg|450|550|protein|meat
liver|Liver|Maini|g|500|500 g|325|390|protein|meat
matumbo|Tripe|Matumbo|g|500|500 g|200|260|protein|meat
tilapia|Tilapia|Ngege|g|500|500 g|250|320|protein|fish
omena|Silver cyprinid (dagaa)|Omena|g|250|250 g|100|140|protein|fish
nileperch|Nile perch fillet|Mbuta|g|500|500 g|300|380|protein|fish
egg|Eggs|Mayai|pc|1|1 egg|16|19|protein|egg
milk|Milk|Maziwa|ml|500|500 ml|55|65|protein|dairy
mala|Fermented milk|Maziwa mala|ml|500|500 ml|70|80|protein|dairy`,
'Oil, Spices & Other': `
oil|Cooking oil|Mafuta ya kupikia|ml|500|500 ml|150|175|extra
sugar|Sugar|Sukari|g|500|500 g|85|95|extra
salt|Salt|Chumvi|g|500|500 g|25|30|extra
tea|Tea leaves|Majani ya chai|g|100|100 g|60|70|extra
pilau|Pilau masala|Viungo vya pilau|g|50|50 g|50|70|extra
curry|Curry powder|Bizari|g|50|50 g|40|60|extra
berbere|Berbere spice|Berbere|g|100|100 g|150|200|extra
garlic|Garlic and ginger|Kitunguu saumu na tangawizi|g|100|100 g|40|60|extra
coconut|Coconut milk|Tui la nazi|ml|250|250 ml|90|120|extra
yeast|Yeast|Hamira|g|10|1 sachet|15|20|extra`
};

export const INGREDIENTS: Ingredient[] = Object.entries(TABLE).flatMap(([aisle, rows]) =>
  rows.trim().split('\n').map(row => {
    const [id, name, sw, unit, pack, packLabel, market, supermarket, group, flag] = row.split('|');
    const allergens: Allergen[] = [];
    if (flag === 'gluten' || flag === 'peanut' || flag === 'fish' || flag === 'egg' || flag === 'dairy' || flag === 'sesame' || flag === 'soy') allergens.push(flag);
    return {
      id, name, sw, aisle: aisle as Aisle, unit: unit as Ingredient['unit'], pack: Number(pack), packLabel,
      market: Number(market), supermarket: Number(supermarket), group: group as FoodGroup, allergens,
      animal: ['meat', 'fish', 'egg', 'dairy'].includes(flag) ? (flag as Ingredient['animal']) : undefined
    };
  })
);

export const BY_ID: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map(i => [i.id, i]));

// factor converts a KES estimate to a rough local-currency estimate.
export const COUNTRIES: Record<Country, { name: string; currency: string; factor: number; stores: string[]; budgets: number[] }> = {
  KE: { name: 'Kenya', currency: 'KES', factor: 1, stores: ['Naivas', 'Quickmart', 'Carrefour', 'Mama Mboga / Soko'], budgets: [2000, 3000, 5000, 8000] },
  UG: { name: 'Uganda', currency: 'UGX', factor: 28, stores: ['Capital Shoppers', 'Carrefour', 'Open market'], budgets: [60000, 90000, 150000, 250000] },
  TZ: { name: 'Tanzania', currency: 'TZS', factor: 20, stores: ['Shoppers Plaza', 'Supermarket', 'Sokoni'], budgets: [40000, 60000, 100000, 160000] },
  RW: { name: 'Rwanda', currency: 'RWF', factor: 11, stores: ['Simba', 'Carrefour', 'Local market'], budgets: [22000, 35000, 55000, 90000] }
};

export const isMarket = (store: string) => /mboga|market|soko/i.test(store);
