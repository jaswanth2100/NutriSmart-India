/* ==========================================
   NUTRISMART INDIA — CURATED MEAL TEMPLATES FOR FEATURE 5
   Every food item links directly to a verified foodSlug in data/foods-verified.js.
   Nutrients are NEVER hardcoded here — they are computed mathematically
   from verified food_nutrients per 100g * quantity_g / 100.
   ========================================== */

"use strict";

(function () {
    const MEAL_TEMPLATES = {
        breakfast: [
            {
                id: "bf-idli-sambar-banana",
                name: "Steamed Idli, Sambar & Banana",
                regions: ["South", "West", "Pan-India"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Parboiled rice & urad dal idlis", "Toor dal vegetable sambar", "Ripe banana"],
                prep: "Steam fermented idlis for 10–12 minutes; serve hot with light vegetable sambar and 1 small banana.",
                items: [
                    { foodSlug: "idli-steamed", quantity_g: 150, label: "3 medium idlis (150 g)" },
                    { foodSlug: "sambar-veg", quantity_g: 150, label: "1 bowl sambar (150 g)" },
                    { foodSlug: "banana-ripe", quantity_g: 100, label: "1 medium banana (100 g)" }
                ]
            },
            {
                id: "bf-kanda-poha-peanuts",
                name: "Vegetable Poha with Groundnuts & Guava",
                regions: ["West", "Central", "North"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Flattened rice poha", "Roasted groundnuts", "Onion & spices", "Fresh guava"],
                prep: "Rinse poha briefly, sauté mustard seeds, onion, and peanuts in minimal oil, toss poha and finish with fresh guava.",
                items: [
                    { foodSlug: "poha-dish", quantity_g: 180, label: "1 generous plate poha (180 g)" },
                    { foodSlug: "groundnut-peanut", quantity_g: 20, label: "20 g roasted peanuts" },
                    { foodSlug: "guava-white", quantity_g: 100, label: "1 medium guava (100 g)" }
                ]
            },
            {
                id: "bf-roti-methi-curd",
                name: "Whole Wheat Roti, Moong Dal & Curd",
                regions: ["North", "Central", "West"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Whole wheat chapatis", "Light moong dal", "Fresh curd/dahi"],
                prep: "Prepare soft phulkas on tawa without excess ghee; serve with light tempered moong dal and a bowl of curd.",
                items: [
                    { foodSlug: "chapati-wheat", quantity_g: 80, label: "2 medium chapatis (80 g)" },
                    { foodSlug: "moong-dal", quantity_g: 30, label: "30 g raw moong dal (1 katori cooked)" },
                    { foodSlug: "curd-dahi", quantity_g: 100, label: "100 g fresh curd" }
                ]
            },
            {
                id: "bf-dosa-sambar-tomato",
                name: "Plain Dosa with Sambar & Papaya",
                regions: ["South", "West"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Fermented rice-urad dosa", "Vegetable sambar", "Ripe papaya"],
                prep: "Spread fermented batter on a hot tawa with minimal oil; pair with sambar and fresh papaya cubes.",
                items: [
                    { foodSlug: "dosa-plain", quantity_g: 140, label: "2 plain dosas (140 g)" },
                    { foodSlug: "sambar-veg", quantity_g: 150, label: "1 bowl sambar (150 g)" },
                    { foodSlug: "papaya-ripe", quantity_g: 120, label: "1 bowl papaya (120 g)" }
                ]
            },
            {
                id: "bf-oats-milk-banana",
                name: "Rolled Oats Porridge with Milk & Almonds",
                regions: ["North", "West", "South", "East"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Rolled oats", "Toned milk", "Ripe banana", "Almonds"],
                prep: "Simmer rolled oats in toned milk for 5 minutes; top with sliced banana and chopped almonds.",
                items: [
                    { foodSlug: "oats-rolled", quantity_g: 45, label: "45 g rolled oats" },
                    { foodSlug: "toned-milk", quantity_g: 200, label: "200 ml toned milk" },
                    { foodSlug: "banana-ripe", quantity_g: 100, label: "1 banana (100 g)" },
                    { foodSlug: "almond", quantity_g: 10, label: "10 g almonds (~8 nuts)" }
                ]
            },
            {
                id: "bf-egg-roti-tomato",
                name: "Whole Wheat Roti, Boiled Eggs & Tomato",
                regions: ["North", "East", "South", "North-East"],
                diets: ["eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Whole wheat chapatis", "Whole hen's eggs", "Fresh tomato"],
                prep: "Boil 2 eggs (8–10 min); serve with warm chapatis and sliced ripe tomato with a pinch of black pepper.",
                items: [
                    { foodSlug: "chapati-wheat", quantity_g: 80, label: "2 medium chapatis (80 g)" },
                    { foodSlug: "hens-egg-whole", quantity_g: 100, label: "2 boiled eggs (100 g)" },
                    { foodSlug: "tomato-ripe", quantity_g: 80, label: "1 tomato (80 g)" }
                ]
            },
            {
                id: "bf-dhokla-chana",
                name: "Steamed Dhokla, Sprouted Moong & Sweet Lime",
                regions: ["West", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Steamed khaman dhokla", "Whole green gram sprouts", "Sweet lime"],
                prep: "Serve steamed khaman dhokla alongside lightly steamed green gram sprouts and a fresh mosambi.",
                items: [
                    { foodSlug: "dhokla-steamed", quantity_g: 120, label: "3 pieces dhokla (120 g)" },
                    { foodSlug: "green-gram-whole", quantity_g: 30, label: "30 g dry moong (sprouted)" },
                    { foodSlug: "sweet-lime", quantity_g: 120, label: "1 sweet lime (120 g)" }
                ]
            },
            {
                id: "bf-ragi-porridge-peanut",
                name: "Ragi Malt / Porridge with Groundnuts & Banana",
                regions: ["South", "West", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Finger millet (Ragi)", "Roasted groundnuts", "Ripe banana"],
                prep: "Whisk ragi flour in water and simmer until smooth; serve warm with a banana and roasted groundnuts.",
                items: [
                    { foodSlug: "ragi-finger-millet", quantity_g: 60, label: "60 g ragi flour" },
                    { foodSlug: "groundnut-peanut", quantity_g: 25, label: "25 g roasted groundnuts" },
                    { foodSlug: "banana-ripe", quantity_g: 100, label: "1 banana (100 g)" }
                ]
            }
        ],

        lunch: [
            {
                id: "ln-rice-toor-palak-curd",
                name: "Parboiled Rice, Toor Dal, Spinach Palak & Curd",
                regions: ["South", "East", "Pan-India"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Parboiled rice", "Toor dal", "Spinach leaves", "Fresh curd"],
                prep: "Cook rice and pressure-cook toor dal with turmeric; lightly sauté palak with garlic and serve with curd.",
                items: [
                    { foodSlug: "rice-parboiled", quantity_g: 90, label: "90 g raw rice (~2 katori cooked)" },
                    { foodSlug: "toor-dal", quantity_g: 35, label: "35 g raw toor dal" },
                    { foodSlug: "spinach-palak", quantity_g: 100, label: "100 g palak" },
                    { foodSlug: "curd-dahi", quantity_g: 100, label: "100 g curd" }
                ]
            },
            {
                id: "ln-roti-rajma-carrot",
                name: "Whole Wheat Chapati, Rajma Curry & Carrot Salad",
                regions: ["North", "Central", "West"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Whole wheat atta", "Rajma kidney beans", "Tomato & onion base", "Fresh carrot"],
                prep: "Soak rajma overnight and simmer with onion-tomato gravy; serve with 2 whole wheat rotis and raw carrot sticks.",
                items: [
                    { foodSlug: "wheat-whole-flour", quantity_g: 75, label: "75 g whole wheat atta (~2.5 rotis)" },
                    { foodSlug: "rajma-kidney-bean", quantity_g: 45, label: "45 g dry rajma" },
                    { foodSlug: "tomato-ripe", quantity_g: 75, label: "75 g tomato" },
                    { foodSlug: "carrot-orange", quantity_g: 80, label: "80 g carrot salad" }
                ]
            },
            {
                id: "ln-rice-rohu-parwal",
                name: "Rice, Rohu Fish Curry & Pointed Gourd (Parwal)",
                regions: ["East", "North-East", "North"],
                diets: ["non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Raw/parboiled rice", "Rohu fish", "Pointed gourd (Parwal)", "Masoor dal"],
                prep: "Simmer rohu fish in light mustard/turmeric gravy; pair with steamed rice, masoor dal, and sautéed parwal.",
                items: [
                    { foodSlug: "rice-parboiled", quantity_g: 80, label: "80 g raw rice" },
                    { foodSlug: "rohu-fish", quantity_g: 100, label: "100 g rohu fish" },
                    { foodSlug: "pointed-gourd", quantity_g: 100, label: "100 g parwal" },
                    { foodSlug: "masoor-dal", quantity_g: 25, label: "25 g masoor dal" }
                ]
            },
            {
                id: "ln-jowar-chana-amaranth",
                name: "Jowar Bhakri, Kala Chana & Amaranth Greens",
                regions: ["West", "South", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Sorghum (Jowar) flour", "Kala chana", "Amaranth leafy greens"],
                prep: "Prepare jowar bhakri on tawa; serve with spiced kala chana curry and steamed/sautéed amaranth leaves.",
                items: [
                    { foodSlug: "jowar-sorghum", quantity_g: 70, label: "70 g jowar (~1.5 bhakri)" },
                    { foodSlug: "kala-chana", quantity_g: 45, label: "45 g dry kala chana" },
                    { foodSlug: "amaranth-leaves", quantity_g: 100, label: "100 g amaranth leaves" }
                ]
            },
            {
                id: "ln-rice-chicken-bhindi",
                name: "Rice, Skinless Chicken Curry & Bhindi",
                regions: ["North", "South", "East", "West"],
                diets: ["non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Raw rice", "Chicken breast", "Ladies finger (Bhindi)", "Onion & tomato"],
                prep: "Cook lean chicken breast in onion-tomato gravy with whole spices; pair with steamed rice and bhindi stir-fry.",
                items: [
                    { foodSlug: "rice-raw-milled", quantity_g: 80, label: "80 g raw rice" },
                    { foodSlug: "chicken-breast", quantity_g: 100, label: "100 g chicken breast" },
                    { foodSlug: "okra-bhindi", quantity_g: 100, label: "100 g bhindi" }
                ]
            },
            {
                id: "ln-bajra-chana-dal-methi",
                name: "Bajra Roti, Chana Dal & Fenugreek (Methi) Sabzi",
                regions: ["West", "North", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Bajra flour", "Chana dal", "Fenugreek leaves", "Curd/tomato"],
                prep: "Bake bajra rotis on tawa; cook chana dal with methi leaves and tomato.",
                items: [
                    { foodSlug: "bajra-pearl-millet", quantity_g: 70, label: "70 g bajra flour" },
                    { foodSlug: "chana-dal", quantity_g: 40, label: "40 g raw chana dal" },
                    { foodSlug: "fenugreek-leaves", quantity_g: 75, label: "75 g methi leaves" }
                ]
            },
            {
                id: "ln-ragi-kollu-moringa",
                name: "Ragi Mudde / Balls, Horse Gram & Drumstick Leaves",
                regions: ["South"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Finger millet (Ragi)", "Horse gram (Kollu)", "Drumstick leaves"],
                prep: "Cook ragi into soft mudde/balls; serve with spiced horse gram saaru and sautéed moringa leaves.",
                items: [
                    { foodSlug: "ragi-finger-millet", quantity_g: 75, label: "75 g ragi flour" },
                    { foodSlug: "horse-gram-whole", quantity_g: 40, label: "40 g dry horse gram" },
                    { foodSlug: "drumstick-leaves", quantity_g: 60, label: "60 g moringa leaves" }
                ]
            },
            {
                id: "ln-brown-rice-mackerel-coconut",
                name: "Brown Rice, Coastal Mackerel Curry & Beetroot",
                regions: ["South", "West"],
                diets: ["non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Brown rice", "Indian mackerel", "Fresh coconut", "Beetroot"],
                prep: "Simmer mackerel in light coconut-tamarind gravy; serve with brown rice and beetroot thoran.",
                items: [
                    { foodSlug: "rice-brown", quantity_g: 80, label: "80 g brown rice" },
                    { foodSlug: "indian-mackerel", quantity_g: 100, label: "100 g mackerel" },
                    { foodSlug: "coconut-fresh", quantity_g: 20, label: "20 g grated coconut" },
                    { foodSlug: "beetroot", quantity_g: 80, label: "80 g beetroot" }
                ]
            }
        ],

        evening_snack: [
            {
                id: "sn-kala-chana-chaat",
                name: "Boiled Kala Chana & Tomato Chaat",
                regions: ["North", "West", "East", "South"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Boiled kala chana", "Chopped onion", "Fresh tomato"],
                prep: "Toss boiled kala chana with finely chopped onion, tomato, cumin, and lemon juice.",
                items: [
                    { foodSlug: "kala-chana", quantity_g: 35, label: "35 g dry kala chana (boiled)" },
                    { foodSlug: "tomato-ripe", quantity_g: 50, label: "50 g tomato" },
                    { foodSlug: "onion-big", quantity_g: 40, label: "40 g onion" }
                ]
            },
            {
                id: "sn-peanuts-guava",
                name: "Roasted Groundnuts & Fresh Guava",
                regions: ["North", "West", "South", "East", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Roasted groundnuts", "Fresh guava"],
                prep: "Pair a small handful of dry-roasted unsalted peanuts with 1 fresh sliced guava.",
                items: [
                    { foodSlug: "groundnut-peanut", quantity_g: 25, label: "25 g roasted groundnuts" },
                    { foodSlug: "guava-white", quantity_g: 100, label: "1 medium guava (100 g)" }
                ]
            },
            {
                id: "sn-chaas-banana",
                name: "Spiced Buttermilk (Chaas) & Banana",
                regions: ["West", "South", "North"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Buttermilk (Chaas)", "Ripe banana"],
                prep: "Whisk fresh buttermilk with roasted jeera and curry leaves; pair with 1 banana.",
                items: [
                    { foodSlug: "buttermilk-chaas", quantity_g: 200, label: "200 ml chaas" },
                    { foodSlug: "banana-ripe", quantity_g: 100, label: "1 banana (100 g)" }
                ]
            },
            {
                id: "sn-moong-sprouts-amla",
                name: "Green Gram Sprouts & Amla",
                regions: ["West", "South", "North", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Sprouted whole moong", "Fresh amla slices"],
                prep: "Steam sprouted green gram for 3 minutes and pair with finely chopped amla for vitamin C boost.",
                items: [
                    { foodSlug: "green-gram-whole", quantity_g: 35, label: "35 g dry moong (sprouted)" },
                    { foodSlug: "amla-gooseberry", quantity_g: 30, label: "30 g fresh amla" }
                ]
            },
            {
                id: "sn-boiled-egg-mosambi",
                name: "Boiled Egg & Sweet Lime",
                regions: ["North", "South", "East", "West"],
                diets: ["eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Boiled hen's egg", "Sweet lime (Mosambi)"],
                prep: "Serve 1 hard-boiled egg with black pepper alongside fresh sweet lime segments.",
                items: [
                    { foodSlug: "hens-egg-whole", quantity_g: 50, label: "1 boiled egg (50 g)" },
                    { foodSlug: "sweet-lime", quantity_g: 120, label: "1 sweet lime (120 g)" }
                ]
            },
            {
                id: "sn-sesame-pomegranate",
                name: "Roasted Sesame & Pomegranate Bowl",
                regions: ["West", "South", "North"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Roasted sesame seeds", "Pomegranate arils"],
                prep: "Sprinkle lightly toasted sesame seeds over fresh pomegranate arils.",
                items: [
                    { foodSlug: "sesame-seeds", quantity_g: 15, label: "15 g toasted sesame seeds" },
                    { foodSlug: "pomegranate", quantity_g: 100, label: "100 g pomegranate arils" }
                ]
            },
            {
                id: "sn-pumpkin-seeds-apple",
                name: "Pumpkin Seeds & Sliced Apple",
                regions: ["North", "West", "South"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Dried pumpkin seeds", "Fresh apple"],
                prep: "Pair lightly toasted pumpkin seeds with crisp apple slices.",
                items: [
                    { foodSlug: "pumpkin-seeds", quantity_g: 20, label: "20 g pumpkin seeds" },
                    { foodSlug: "apple-big", quantity_g: 120, label: "1 medium apple (120 g)" }
                ]
            },
            {
                id: "sn-dhokla-snack",
                name: "Steamed Dhokla & Tomato",
                regions: ["West", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Steamed khaman dhokla", "Tomato"],
                prep: "Enjoy 2 light steamed dhokla squares with fresh tomato slices.",
                items: [
                    { foodSlug: "dhokla-steamed", quantity_g: 90, label: "2 pieces dhokla (90 g)" },
                    { foodSlug: "tomato-ripe", quantity_g: 60, label: "60 g tomato" }
                ]
            }
        ],

        dinner: [
            {
                id: "dn-roti-paneer-cauliflower",
                name: "Whole Wheat Chapati, Paneer & Cauliflower Sabzi",
                regions: ["North", "Central", "West"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Whole wheat chapatis", "Fresh paneer", "Cauliflower florets", "Tomato"],
                prep: "Stir-fry cauliflower with tomato and spices; fold in paneer cubes and serve with warm chapatis.",
                items: [
                    { foodSlug: "chapati-wheat", quantity_g: 80, label: "2 medium chapatis (80 g)" },
                    { foodSlug: "paneer", quantity_g: 50, label: "50 g paneer" },
                    { foodSlug: "cauliflower", quantity_g: 120, label: "120 g cauliflower" },
                    { foodSlug: "tomato-ripe", quantity_g: 60, label: "60 g tomato" }
                ]
            },
            {
                id: "dn-moong-khichdi-curd",
                name: "Moong Dal Khichdi, Brinjal & Curd",
                regions: ["West", "North", "East", "Central", "South"],
                diets: ["vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Moong dal khichdi", "Roasted/sautéed brinjal", "Fresh curd"],
                prep: "Simmer comfort moong dal khichdi; pair with simple brinjal bharta/poriyal and a bowl of curd.",
                items: [
                    { foodSlug: "khichdi-moong", quantity_g: 250, label: "250 g cooked khichdi" },
                    { foodSlug: "brinjal", quantity_g: 100, label: "100 g brinjal" },
                    { foodSlug: "curd-dahi", quantity_g: 100, label: "100 g curd" }
                ]
            },
            {
                id: "dn-foxtail-millet-sambar-okra",
                name: "Foxtail Millet Rice, Sambar & Bhindi",
                regions: ["South", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Foxtail millet", "Vegetable sambar", "Okra (Bhindi)"],
                prep: "Cook foxtail millet fluffy like rice; serve with hot vegetable sambar and dry-roasted bhindi.",
                items: [
                    { foodSlug: "foxtail-millet", quantity_g: 70, label: "70 g raw foxtail millet" },
                    { foodSlug: "sambar-veg", quantity_g: 160, label: "160 g sambar" },
                    { foodSlug: "okra-bhindi", quantity_g: 100, label: "100 g bhindi" }
                ]
            },
            {
                id: "dn-makki-sarson-moong",
                name: "Makki Roti, Mustard Saag & Moong Dal",
                regions: ["North"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Maize flour (Makki)", "Mustard leaves (Sarson)", "Moong dal"],
                prep: "Cook mustard leaves with spinach/ginger-garlic; serve with makki roti and light moong dal.",
                items: [
                    { foodSlug: "maize-dry", quantity_g: 70, label: "70 g maize flour" },
                    { foodSlug: "mustard-leaves", quantity_g: 120, label: "120 g sarson leaves" },
                    { foodSlug: "moong-dal", quantity_g: 30, label: "30 g moong dal" }
                ]
            },
            {
                id: "dn-roti-masoor-gavar",
                name: "Whole Wheat Roti, Masoor Dal & Cluster Beans",
                regions: ["West", "East", "North", "Central"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Whole wheat flour", "Red lentil (Masoor dal)", "Cluster beans (Gavar)"],
                prep: "Pressure-cook masoor dal with cumin-garlic tadka; pair with chapatis and gavar sabzi.",
                items: [
                    { foodSlug: "wheat-whole-flour", quantity_g: 75, label: "75 g whole wheat atta" },
                    { foodSlug: "masoor-dal", quantity_g: 35, label: "35 g masoor dal" },
                    { foodSlug: "cluster-beans", quantity_g: 100, label: "100 g cluster beans" }
                ]
            },
            {
                id: "dn-rice-catla-spinach",
                name: "Parboiled Rice, Catla Fish & Spinach Greens",
                regions: ["East", "South", "North"],
                diets: ["non-vegetarian"],
                budgetTier: "medium",
                ingredients: ["Parboiled rice", "Catla fish", "Spinach leaves"],
                prep: "Stew catla fish in light turmeric-tomato gravy; serve with steamed rice and sautéed spinach.",
                items: [
                    { foodSlug: "rice-parboiled", quantity_g: 75, label: "75 g raw rice" },
                    { foodSlug: "catla-fish", quantity_g: 100, label: "100 g catla fish" },
                    { foodSlug: "spinach-palak", quantity_g: 100, label: "100 g spinach" }
                ]
            },
            {
                id: "dn-dosa-sambar-potato",
                name: "Plain Dosa, Sambar & Light Potato Palya",
                regions: ["South", "West"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Plain dosa", "Vegetable sambar", "Boiled potato"],
                prep: "Serve warm crisp dosas with sambar and mildly spiced potato-onion masala.",
                items: [
                    { foodSlug: "dosa-plain", quantity_g: 140, label: "2 plain dosas (140 g)" },
                    { foodSlug: "sambar-veg", quantity_g: 150, label: "150 g sambar" },
                    { foodSlug: "potato-brown", quantity_g: 80, label: "80 g potato palya" }
                ]
            },
            {
                id: "dn-roti-kabuli-chana-beetroot",
                name: "Whole Wheat Roti, Kabuli Chana & Beetroot",
                regions: ["North", "West", "East"],
                diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
                budgetTier: "low",
                ingredients: ["Whole wheat atta", "Kabuli chana", "Beetroot"],
                prep: "Simmer soaked kabuli chana with tomato-ginger spices; serve with rotis and grated beetroot.",
                items: [
                    { foodSlug: "wheat-whole-flour", quantity_g: 75, label: "75 g whole wheat atta" },
                    { foodSlug: "kabuli-chana", quantity_g: 45, label: "45 g dry kabuli chana" },
                    { foodSlug: "beetroot", quantity_g: 80, label: "80 g beetroot" }
                ]
            }
        ]
    };

    window.NUTRISMART_MEAL_TEMPLATES = MEAL_TEMPLATES;
})();
