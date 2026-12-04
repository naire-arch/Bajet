import type { Meal, Slot } from '../types/mealPlan';

// Row: id | name | Kiswahili | origin | slots(b,l,s) | minutes | batch(1/0) | ingredient:qty per adult | steps separated by ;
const ROWS = `
uji|Millet uji with milk|Uji wa wimbi|East Africa|b|20|0|millet:50,milk:100,sugar:10|Mix flour with a little cold water;Stir into boiling water;Simmer 15 minutes, add milk and sugar
ujimix|Sorghum-millet uji and banana|Uji na ndizi|East Africa|b|20|0|uji:50,sugar:10,banana:1|Make a smooth paste with cold water;Cook while stirring for 15 minutes;Serve with banana
chaimkate|Chai, bread and egg|Chai, mkate na yai|Kenya|b|15|0|tea:3,milk:150,sugar:10,bread:100,egg:1|Boil tea with milk and water;Fry or boil the egg thoroughly;Serve with bread
mandazi|Mandazi and chai|Mandazi na chai|Swahili coast|b|45|1|wheat:80,sugar:20,oil:20,yeast:1,tea:3,milk:100|Knead flour, sugar, yeast and water;Rest until risen;Cut and fry until golden;Serve with chai
chapatichai|Chapati and chai|Chapati na chai|East Africa|b|35|1|wheat:80,oil:15,salt:2,tea:3,milk:120,sugar:10|Knead dough and rest;Roll and cook each chapati with a little oil;Serve with chai
sweetpotatochai|Sweet potato and milk tea|Ngwaci na chai|Kenya|b|25|1|sweetpotato:200,tea:3,milk:150,sugar:8|Boil sweet potatoes until soft;Make milk tea;Serve together
ndumaegg|Arrowroot and egg|Nduma na yai|Kenya|b|30|1|nduma:200,egg:1,tea:3,milk:100,sugar:8|Boil nduma until soft;Cook egg thoroughly;Serve with tea
cassavachai|Boiled cassava and tea|Muhogo na chai|East Africa|b|35|1|cassava:200,tea:3,milk:150,sugar:8|Peel cassava and discard the water used for soaking;Boil in plenty of water until fully soft;Serve with tea
yambreak|Yam and fruit|Viazi vikuu na tunda|Uganda|b|35|1|yam:200,mala:200,orange:1|Peel and boil yam;Serve with fermented milk and orange
oats|Oats with banana|Oats na ndizi|East Africa|b|10|0|oats:50,milk:150,banana:1|Cook oats in water and milk;Top with sliced banana
rolex|Rolex|Rolex|Uganda|b,l|20|0|wheat:80,oil:15,egg:2,tomato:50,onion:30,cabbage:40|Cook a chapati;Fry a vegetable omelette until set;Roll together
katlesi|Boiled maize and mala|Mahindi na mala|East Africa|b|30|1|freshmaize:2,mala:200|Boil maize until tender;Serve with fermented milk
fruitbowl|Fruit bowl with mala|Saladi ya matunda na mala|East Africa|b|10|0|pawpaw:150,banana:1,mango:1,mala:200|Wash and chop fruit;Serve with fermented milk
chechebsa|Chechebsa|Chechebsa|Ethiopia|b|25|0|wheat:90,oil:15,berbere:4,mala:150|Cook flat bread and tear into pieces;Toss with warm oil and berbere;Serve with fermented milk
ugalisukuma|Ugali, sukuma wiki and egg|Ugali, sukuma na yai|Kenya|l,s|25|0|maize:125,sukuma:200,tomato:60,onion:40,oil:10,salt:3,egg:1|Cook ugali in boiling water until firm;Fry onion and tomato;Add sukuma and cook briefly;Serve with a well-cooked egg
ugalimanagu|Ugali, managu and mala|Ugali, managu na mala|Kenya|l,s|30|0|maize:125,managu:200,onion:40,oil:10,salt:3,mala:150|Boil or steam managu;Fry with onion;Serve with ugali and mala
ugaliomena|Ugali, omena and terere|Ugali, omena na terere|Lake Victoria|l,s|35|0|maize:125,omena:60,terere:150,tomato:80,onion:40,oil:10,salt:3|Clean and rinse omena well;Fry with onion and tomato;Cook terere;Serve with ugali
ugalibeef|Ugali, beef stew and greens|Ugali, nyama na mboga|Kenya|l,s|60|1|maize:125,beef:110,sukuma:120,tomato:80,onion:40,oil:10,salt:3|Brown beef and onion;Add tomato and water, simmer until tender;Serve with ugali and greens
ugalitilapia|Ugali, tilapia and greens|Ugali na samaki|Lake Victoria|l,s|40|0|maize:125,tilapia:200,managu:120,tomato:80,onion:40,oil:20,salt:3|Clean and season fish;Fry then simmer with tomato until cooked through;Serve with ugali and greens
ugalimrenda|Ugali, mrenda and saga|Ugali na mrenda|Western Kenya|l,s|30|0|millet:60,maize:70,mrenda:150,saga:100,milk:100,salt:3|Simmer greens until soft;Stir in milk and salt;Serve with brown ugali
ugalimatumbo|Ugali, matumbo and cabbage|Ugali na matumbo|East Africa|s|75|1|maize:125,matumbo:140,cabbage:120,tomato:80,onion:40,oil:10,salt:3|Clean tripe thoroughly;Boil until tender;Fry with onion and tomato;Serve with ugali and cabbage
githeri|Githeri with greens|Githeri na mboga|Kenya|l,s|120|1|greenmaize:80,beans:70,potato:80,tomato:60,onion:40,spinach:80,oil:10,salt:3|Soak maize and beans overnight;Boil until soft;Fry with onion, tomato and potato;Stir in greens
mukimo|Mukimo with bean stew|Mukimo na maharagwe|Central Kenya|l,s|90|1|potato:250,freshmaize:1,pumpkinleaf:80,beans:60,tomato:60,onion:40,oil:10,salt:3|Boil beans until soft;Boil potatoes, maize and leaves;Mash together;Stew the beans and serve
irio|Irio with beef|Irio na nyama|Central Kenya|s|60|1|potato:250,greenpeas:60,freshmaize:1,beef:100,tomato:60,onion:40,oil:10,salt:3|Boil potatoes, peas and maize;Mash;Stew beef until tender and serve
njahi|Njahi with sweet potato|Njahi na ngwaci|Central Kenya|l,s|110|1|njahi:80,sweetpotato:200,onion:40,tomato:60,oil:10,salt:3,orange:1|Soak and boil njahi until soft;Fry with onion and tomato;Serve with sweet potato and orange
chapatindengu|Chapati, ndengu and spinach|Chapati na ndengu|East Africa|l,s|60|1|wheat:100,ndengu:80,spinach:80,tomato:60,onion:40,oil:20,salt:3|Boil ndengu until soft;Fry with onion and tomato;Cook chapati;Serve with greens
chapatibeans|Chapati and beans|Chapati maharagwe|East Africa|l,s|45|1|wheat:100,beans:80,tomato:60,onion:40,carrot:40,oil:20,salt:3|Use pre-boiled beans;Stew with vegetables;Serve with chapati
maharagwenazi|Coconut beans and rice|Maharagwe ya nazi|Swahili coast|l,s|45|1|rice:90,beans:80,coconut:60,tomato:60,onion:40,spinach:80,salt:3|Boil beans until soft;Simmer in coconut milk;Cook rice;Serve with greens
riceBeansCabbage|Rice, beans and cabbage|Wali, maharagwe na kabichi|East Africa|l,s|45|1|rice:90,beans:80,cabbage:120,tomato:60,onion:40,carrot:30,oil:10,salt:3|Boil beans until soft;Stew with tomato and onion;Cook rice and cabbage
pilaubeef|Beef pilau with kachumbari|Pilau ya nyama|Swahili coast|l,s|60|1|rice:100,beef:100,pilau:4,garlic:6,onion:80,tomato:80,oil:15,salt:3,lemon:0.5|Brown onions, then beef with spices;Add water and cook beef;Add rice and cook covered;Serve with tomato-onion salad and lemon
pilauchicken|Chicken pilau|Pilau ya kuku|Swahili coast|s|60|1|rice:100,chicken:180,pilau:4,garlic:6,onion:80,tomato:80,oil:15,salt:3|Brown onions and chicken with spices;Add water and rice;Cook covered until chicken is cooked through;Serve with salad
biryani|Chicken biryani|Biriani ya kuku|Swahili coast|s|75|1|rice:100,chicken:200,mala:60,pilau:4,garlic:8,onion:100,tomato:80,oil:25,salt:3|Marinate chicken in mala and spices;Fry onions and cook the sauce;Cook rice separately;Layer and steam
walisamaki|Coconut fish and rice|Wali na samaki wa nazi|Tanzania|l,s|45|0|rice:90,nileperch:130,coconut:70,tomato:80,onion:40,okra:60,curry:3,salt:3|Simmer tomato, onion and curry in coconut milk;Add fish and okra until cooked;Serve with rice
chipsmayai|Chips mayai with salad|Chips mayai|Tanzania|l,s|25|0|potato:250,egg:2,oil:25,tomato:80,onion:30,cabbage:60,salt:2|Fry potato chips;Pour beaten egg over and cook until set;Serve with fresh salad
ndizinyama|Ndizi nyama|Ndizi na nyama|Tanzania|l,s|60|1|matoke:300,beef:100,tomato:60,onion:40,carrot:40,oil:10,salt:3|Cook beef until nearly tender;Add peeled bananas and vegetables;Simmer until soft
mchemsho|Fish and banana soup|Mchemsho wa samaki|Tanzania|s|35|0|nileperch:130,matoke:200,potato:100,carrot:50,tomato:60,onion:40,lemon:0.5,salt:3|Boil bananas, potato and carrot;Add fish, tomato and onion;Simmer until fish is cooked
kisamvu|Cassava leaves, coconut and rice|Kisamvu na wali|Tanzania|l,s|90|1|rice:90,cassavaleaf:200,coconut:60,gnut:20,onion:40,salt:3|Pound the leaves;Boil thoroughly for at least an hour;Add coconut and groundnut;Serve with rice
dagaa|Dagaa, rice and mchicha|Dagaa na wali|Tanzania|l,s|35|0|rice:90,omena:50,terere:150,tomato:80,onion:40,oil:15,salt:3|Clean dagaa well;Fry with tomato and onion;Serve with rice and greens
matokegnut|Matoke in groundnut sauce|Matoke ya karanga|Uganda|l,s|40|1|matoke:300,gnut:40,tomato:60,onion:40,spinach:100,salt:3|Steam matoke;Make a sauce with tomato, onion and groundnut;Serve with greens
katogo|Katogo with beans|Katogo|Uganda|b,l|45|1|matoke:250,beans:60,tomato:60,onion:40,oil:10,salt:3|Use pre-boiled beans;Cook bananas and beans together with tomato and onion
luwombo|Chicken luwombo style stew|Luwombo wa kuku|Uganda|s|90|0|chicken:200,gnut:30,matoke:250,tomato:80,onion:50,salt:3|Brown chicken;Add vegetables and groundnut;Steam covered until fully cooked;Serve with matoke
posho|Posho and beans|Posho na maharagwe|Uganda|l,s|40|1|maize:125,beans:80,tomato:60,onion:40,eggplant:60,oil:10,salt:3|Use pre-boiled beans;Stew with vegetables;Serve with posho
kalo|Millet bread and chicken|Kalo na kuku|Uganda|s|60|0|millet:100,cassava:40,chicken:180,tomato:80,onion:40,okra:50,salt:3|Cook chicken stew with vegetables;Stir flours into boiling water into a firm dough;Serve together
malakwang|Simsim greens and sweet potato|Mboga za ufuta na viazi|Northern Uganda|l,s|45|1|sweetpotato:250,kunde:200,simsim:25,gnut:20,salt:3|Boil greens;Stir in simsim and groundnut paste;Serve with sweet potato
isombe|Isombe with rice|Isombe|Rwanda|l,s|100|1|cassavaleaf:200,gnut:30,eggplant:80,onion:40,spinach:60,rice:90,oil:10,salt:3|Pound cassava leaves;Boil thoroughly for at least an hour;Add vegetables and groundnut;Serve with rice
agatogo|Agatogo|Agatogo|Rwanda|l,s|45|1|matoke:300,beef:80,tomato:60,onion:40,spinach:80,carrot:40,salt:3|Cook beef until tender;Add bananas and vegetables;Simmer until soft
ibiharage|Beans, plantain and greens|Maharagwe na ndizi|Rwanda and Burundi|l,s|45|1|beans:80,plantain:1,sweetpotato:120,spinach:100,onion:40,oil:10,salt:3|Use pre-boiled beans;Fry with onion;Serve with boiled plantain, sweet potato and greens
ubugari|Cassava ugali and fish|Ubugari na samaki|Burundi|s|40|0|cassava:200,maize:50,tilapia:200,terere:150,tomato:60,onion:40,oil:15,salt:3|Boil cassava thoroughly and mash with flour into a firm dough;Stew fish;Serve with greens
shiro|Shiro wat with injera|Shiro wat na injera|Ethiopia and Eritrea|l,s|35|0|chickpea:60,teff:100,berbere:6,onion:60,tomato:60,garlic:5,oil:15,spinach:80,salt:3|Ferment teff batter ahead and cook injera;Fry onion with berbere;Whisk in chickpea flour and water;Serve with greens
misir|Misir wat with injera|Kamande na injera|Ethiopia and Eritrea|l,s|45|1|lentil:80,teff:100,berbere:6,onion:70,garlic:5,oil:15,cabbage:100,salt:3|Cook onion with berbere;Add lentils and water, simmer until soft;Serve with injera and cabbage
sombirice|Somali rice with goat|Bariis na hilib|Somalia|l,s|75|1|rice:100,goat:110,pilau:3,onion:70,tomato:70,carrot:40,hoho:30,oil:15,banana:1,salt:3|Cook goat until tender;Fry vegetables and spices;Cook rice in the stock;Serve with banana
sambusalentil|Lentil sambusa and fruit|Sambusa za kamande|Horn and coast|l|60|1|wheat:70,lentil:50,onion:40,dhania:5,oil:30,watermelon:200,salt:2|Cook lentils and season;Fill dough pockets;Fry until crisp;Serve with watermelon
kisra|Kisra with okra stew|Kisra na bamia|South Sudan|l,s|45|0|sorghum:110,okra:120,beef:70,tomato:70,onion:40,oil:10,salt:3|Cook thin sorghum flatbread;Stew beef until tender;Add okra and tomato
goatmatoke|Goat stew and sweet potato|Mbuzi na viazi vitamu|East Africa|s|75|1|goat:130,sweetpotato:250,sukuma:120,tomato:60,onion:40,salt:3|Brown goat meat;Simmer until tender;Serve with sweet potato and greens
liverchapati|Liver, rice and greens|Maini, wali na mboga|East Africa|l,s|30|0|liver:90,rice:90,spinach:100,tomato:60,onion:50,oil:10,salt:3|Cook liver through without overcooking;Cook rice;Serve with greens
pastasoya|Spaghetti and soya stew|Tambi na soya|East Africa|l,s|25|0|pasta:100,soya:35,tomato:100,onion:40,carrot:40,hoho:30,oil:10,salt:3|Soak and drain soya;Fry with vegetables;Boil spaghetti and combine
cowpeasrice|Coconut cowpeas and rice|Kunde na wali|Coast|l,s|50|1|cowpea:80,rice:90,coconut:50,onion:40,tomato:60,pumpkin:100,salt:3|Boil cowpeas until soft;Simmer in coconut with pumpkin;Serve with rice
mbaazi|Mbaazi and mahamri-style bread|Mbaazi|Coast|b,l|60|1|pigeonpea:60,coconut:50,wheat:70,oil:15,yeast:1,sugar:8,salt:2|Boil pigeon peas until soft;Simmer in coconut;Fry yeast dough and serve
avocadogitheri|Githeri and avocado|Githeri na parachichi|Kenya|l|15|0|greenmaize:70,beans:60,avocado:0.5,tomato:60,onion:30,salt:2|Use pre-boiled githeri;Warm with onion and tomato;Serve with avocado
`;

const SLOT: Record<string, Slot> = { b: 'breakfast', l: 'lunch', s: 'supper' };

export const MEALS: Meal[] = ROWS.trim().split('\n').map(row => {
  const [id, name, sw, origin, slots, minutes, batch, items, steps] = row.split('|');
  return {
    id, name, sw, origin,
    slots: slots.split(',').map(s => SLOT[s]),
    minutes: Number(minutes),
    batch: batch === '1',
    items: items.split(',').map(p => { const [i, q] = p.split(':'); return [i, Number(q)] as [string, number]; }),
    steps: steps.split(';')
  };
});
