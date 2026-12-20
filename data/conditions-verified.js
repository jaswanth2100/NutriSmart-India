/* ==========================================
   NUTRISMART INDIA — NUTRITION CONDITIONS LIBRARY (32 CONDITIONS)
   Educational nutrition information only.
   Primary Guidance: ICMR-NIN Dietary Guidelines for Indians 2024
   Secondary Reference: ICMR-NIN Nutrient Requirements 2020 & WHO
   Never diagnoses, prescribes medicines, or gives clinical dosages.
   ========================================== */

"use strict";

(function () {
    const DISCLAIMER = "Educational information only. NutriSmart India does not diagnose medical conditions, prescribe medicines, or recommend treatment dosages. Consult a qualified doctor or registered dietitian for personal medical care.";

    const CONDITION_CATEGORIES = [
        { slug: "micronutrient-mineral", key: "cond_cat_mineral", name: "Micronutrient & Mineral Deficiencies" },
        { slug: "vitamin-deficiency", key: "cond_cat_vitamin", name: "Vitamin Deficiencies" },
        { slug: "macronutrient-hydration", key: "cond_cat_macro", name: "Undernutrition & Hydration" },
        { slug: "metabolic-cardio", key: "cond_cat_metabolic", name: "Metabolic & Cardiovascular Nutrition" },
        { slug: "digestive-gut", key: "cond_cat_digestive", name: "Digestive & Gut Health" },
        { slug: "bone-joint-oral", key: "cond_cat_bone", name: "Bone, Joint & Oral Nutrition" },
        { slug: "lifestage-hepatic", key: "cond_cat_lifestage", name: "Hormonal & Liver Nutrition" }
    ];

    const VERIFIED_CONDITIONS = [
        // 1. MICRONUTRIENT & MINERAL DEFICIENCIES (6)
        {
            slug: "iron-deficiency-anaemia",
            name: "Iron-Deficiency Anaemia (Nutritional Iron Depletion)",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Low haemoglobin and reduced oxygen transport often linked to inadequate bioavailable dietary iron.",
            what_is_condition: "Iron-deficiency anaemia occurs when body iron stores become too low to support normal haemoglobin production in red blood cells, reducing oxygen delivery to tissues.",
            why_it_happens: "Common dietary contributors in India include low intake of iron-rich foods, reliance on predominantly plant-based non-haem iron paired with inhibitors like tea/coffee tannins right after meals, and increased iron demands during growth or menstruation.",
            common_signs_symptoms: "Persistent tiredness, weakness, pale skin or lower eyelids, shortness of breath on light exertion, dizziness, cold hands and feet, and reduced concentration.",
            how_nutrition_helps: "Pairing plant iron sources (millets, pulses, leafy greens) with vitamin C-rich foods (amla, guava, lemon, tomato) improves non-haem iron absorption. Keeping tea and coffee at least 1 hour away from main meals avoids tannin-mediated inhibition.",
            foods_to_include: [
                { label: "Bajra (Pearl millet)", foodSlug: "bajra-pearl-millet" },
                { label: "Horse gram (Kollu)", foodSlug: "horse-gram-whole" },
                { label: "Amaranth leaves & Drumstick leaves", foodSlug: "amaranth-leaves" },
                { label: "Amla & Guava (Vitamin C pairing)", foodSlug: "amla-gooseberry" },
                { label: "Sesame seeds (Til)", foodSlug: "sesame-seeds" }
            ],
            foods_to_limit: ["Tea or coffee immediately with or within 1 hour of iron-rich meals", "Unfortified low-nutrient refined snacks replacing whole grains"],
            prevention_info: "Include a vitamin C source alongside daily dal/green vegetables, use soaked or sprouted pulses to reduce phytates, and maintain dietary diversity.",
            when_to_consult: "Consult a qualified doctor if you experience persistent fatigue, breathlessness, rapid heartbeat, dizziness, or suspect anaemia — laboratory blood testing is required before any supplementation.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024; ICMR-NIN IFCT 2017",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "vitamin-b12-insufficiency",
            name: "Vitamin B12 Insufficiency",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Low vitamin B12 levels affecting red blood cell formation and nervous system maintenance.",
            what_is_condition: "Vitamin B12 (cobalamin) insufficiency occurs when intake or gut absorption of B12 falls short, affecting nerve myelin maintenance and red blood cell maturation.",
            why_it_happens: "Natural active vitamin B12 is found primarily in animal-source foods (dairy, eggs, fish, meat). Strictly plant-based diets without dairy or fortified foods, or reduced gastric intrinsic factor/absorption with age, commonly contribute.",
            common_signs_symptoms: "Fatigue, tingling or numbness in hands and feet, memory fog, pale complexion, sore tongue, and low mood.",
            how_nutrition_helps: "For lacto-vegetarians, regular intake of milk, curd/dahi, buttermilk, and paneer provides bioavailable B12. Non-vegetarians obtain B12 from eggs, fish, and lean meats. Vegans require appropriately fortified foods or medical guidance.",
            foods_to_include: [
                { label: "Cow's milk & Buffalo milk", foodSlug: "cow-milk-whole" },
                { label: "Curd / Dahi", foodSlug: "curd-dahi" },
                { label: "Hen's egg (whole)", foodSlug: "hens-egg-whole" },
                { label: "Rohu & Indian mackerel fish", foodSlug: "indian-mackerel" }
            ],
            foods_to_limit: ["Relying on unverified fermented claims as sole B12 sources in strict vegan diets"],
            prevention_info: "Include daily dairy servings for vegetarians or verified fortified foods/eggs/fish as appropriate to dietary preference.",
            when_to_consult: "Seek medical evaluation promptly for tingling/numbness in limbs, balance difficulty, or persistent weakness to confirm B12 status via blood tests.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "folate-deficiency",
            name: "Folate (Vitamin B9) Deficiency",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Insufficient vitamin B9 intake impacting DNA synthesis and healthy red blood cell production.",
            what_is_condition: "Folate deficiency develops when dietary intake of vitamin B9 does not meet the body's needs for cell division, tissue growth, and red blood cell formation.",
            why_it_happens: "Low intake of fresh green leafy vegetables and pulses, or prolonged overcooking/discarding cooking water (folate is heat-sensitive and water-soluble), commonly reduces folate intake.",
            common_signs_symptoms: "Fatigue, weakness, irritability, mouth ulcers or glossitis, and megaloblastic changes detected in clinical blood tests.",
            how_nutrition_helps: "Include dark leafy greens (palak, methi, amaranth), pulses (rajma, chana dal, moong dal), and fresh fruits daily. Steam or lightly sauté greens rather than prolonged boiling.",
            foods_to_include: [
                { label: "Rajma (Red kidney bean)", foodSlug: "rajma-kidney-bean" },
                { label: "Spinach (Palak)", foodSlug: "spinach-palak" },
                { label: "Bengal gram dal (Chana dal)", foodSlug: "chana-dal" },
                { label: "Beetroot", foodSlug: "beetroot" }
            ],
            foods_to_limit: ["Excessive alcohol intake (interferes with folate metabolism)", "Overcooking vegetables and discarding cooking water"],
            prevention_info: "Eat fresh uncooked fruits or lightly cooked greens and soaked pulses daily.",
            when_to_consult: "Consult a healthcare provider for persistent fatigue, mouth sores, or preconception/pregnancy nutrition planning.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN IFCT 2017; ICMR-NIN Dietary Guidelines 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "iodine-deficiency",
            name: "Iodine Deficiency & Goitre Prevention",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Inadequate iodine intake affecting thyroid hormone production and metabolism.",
            what_is_condition: "Iodine is an essential trace mineral required by the thyroid gland to produce thyroid hormones that regulate metabolism, energy, and brain development.",
            why_it_happens: "Soil iodine depletion in many inland and hilly regions means local crops contain very little iodine; using non-iodized salt or improperly stored salt causes deficiency.",
            common_signs_symptoms: "Neck swelling (goitre), unexplained sluggishness, weight fluctuations, sensitivity to cold, and dry skin.",
            how_nutrition_helps: "Consistent household use of properly stored iodized salt (in airtight, opaque containers away from stove heat) along with dairy or marine fish where consumed helps maintain adequate iodine.",
            foods_to_include: [
                { label: "Iodized salt (in moderation within <5 g/day total salt)", foodSlug: null },
                { label: "Indian mackerel (marine fish)", foodSlug: "indian-mackerel" },
                { label: "Cow's milk & Curd", foodSlug: "cow-milk-whole" },
                { label: "Hen's egg", foodSlug: "hens-egg-whole" }
            ],
            foods_to_limit: ["Unverified non-iodized rock/sea salts as the sole household salt", "Excessive total salt intake (>5 g/day)"],
            prevention_info: "Use FSSAI-certified iodized salt added near the end of cooking and store it in a closed jar.",
            when_to_consult: "See a doctor if you notice a visible swelling in the front of the neck, difficulty swallowing, or persistent fatigue/weight changes.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024; WHO IDD Guidance",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "zinc-insufficiency",
            name: "Zinc Insufficiency",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Low zinc status affecting immune function, wound healing, taste, and protein synthesis.",
            what_is_condition: "Zinc insufficiency occurs when absorbed dietary zinc is inadequate for immune defence, enzyme activity, tissue repair, and normal growth.",
            why_it_happens: "High-phytate cereal-heavy diets without soaking/fermentation can bind zinc in the gut and reduce absorption, while low intake of seeds, pulses, nuts, or animal foods limits total zinc.",
            common_signs_symptoms: "Slow wound healing, frequent minor infections, hair thinning, reduced appetite or altered taste, and dry skin.",
            how_nutrition_helps: "Soaking, sprouting, and fermenting grains/pulses (idli, dosa, sprouted moong) lowers phytates and boosts zinc bioavailability alongside sesame seeds, pumpkin seeds, groundnuts, and pulses.",
            foods_to_include: [
                { label: "Sesame seeds (Til)", foodSlug: "sesame-seeds" },
                { label: "Pumpkin seeds", foodSlug: "pumpkin-seeds" },
                { label: "Chana dal & Kala chana", foodSlug: "kala-chana" },
                { label: "Groundnut & Cashew nut", foodSlug: "groundnut-peanut" },
                { label: "Goat meat (lean)", foodSlug: "goat-meat-lean" }
            ],
            foods_to_limit: ["Unsoaked high-phytate bran supplements taken indiscriminately"],
            prevention_info: "Include soaked/sprouted legumes, whole grains, and a small handful of seeds or nuts regularly.",
            when_to_consult: "Consult a clinician if you have chronic diarrhoea, non-healing wounds, or unexplained hair loss/appetite loss.",
            source_code: "ICMR_NIN_IFCT_2017",
            source_note: "ICMR-NIN IFCT 2017; ICMR-NIN Nutrient Requirements 2020",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "calcium-deficiency",
            name: "Calcium & Dietary Mineral Insufficiency",
            category_slug: "micronutrient-mineral",
            category: "Micronutrient & Mineral Deficiencies",
            short_summary: "Low calcium intake affecting bone density, muscle contraction, and nerve signalling.",
            what_is_condition: "Calcium insufficiency arises when long-term dietary calcium fails to cover daily turnover, prompting the body to draw calcium from bone reserves.",
            why_it_happens: "Skipping milk/curd without plant calcium alternatives (ragi, sesame, amaranth leaves), high sodium intake increasing urinary calcium loss, and low vitamin D status.",
            common_signs_symptoms: "Early stages often have no clear signs; prolonged shortfall may present with muscle cramps, brittle nails, tooth sensitivity, or reduced bone strength.",
            how_nutrition_helps: "Combine dairy (milk, curd, paneer) or affordable Indian non-dairy sources (ragi, sesame seeds, amaranth leaves, drumstick leaves, horse gram) with safe sunlight exposure for vitamin D.",
            foods_to_include: [
                { label: "Finger millet (Ragi)", foodSlug: "ragi-finger-millet" },
                { label: "Sesame seeds (Til)", foodSlug: "sesame-seeds" },
                { label: "Amaranth & Drumstick leaves", foodSlug: "amaranth-leaves" },
                { label: "Curd / Dahi & Paneer", foodSlug: "curd-dahi" }
            ],
            foods_to_limit: ["Excessive salty packaged snacks and sugary carbonated colas"],
            prevention_info: "Include 2–3 calcium-rich servings daily across dairy, millets, sesame, or green leafy vegetables.",
            when_to_consult: "Consult a physician for frequent muscle spasms, numbness around the mouth/fingers, or unexplained fractures.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },

        // 2. VITAMIN DEFICIENCIES (7)
        {
            slug: "vitamin-d-insufficiency",
            name: "Vitamin D Insufficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Widespread low vitamin D status impairing calcium absorption and bone/muscle health.",
            what_is_condition: "Vitamin D insufficiency occurs when skin synthesis from sunlight and dietary intake are insufficient to maintain adequate blood vitamin D levels needed for calcium absorption.",
            why_it_happens: "Predominantly indoor college/office schedules, air pollution, dark skin melanin requiring slightly longer safe sun exposure, and very few natural unfortified vegetarian dietary sources.",
            common_signs_symptoms: "Deep bone or lower-back ache, muscle weakness, general fatigue, and increased risk of bone softening.",
            how_nutrition_helps: "Combine regular safe midday outdoor sunlight (when possible) with calcium-rich foods, eggs, fatty marine fish (mackerel), and fortified milk/oils where available.",
            foods_to_include: [
                { label: "Indian mackerel (Bangda)", foodSlug: "indian-mackerel" },
                { label: "Hen's egg (whole)", foodSlug: "hens-egg-whole" },
                { label: "Fortified toned/cow milk (check FSSAI +F mark)", foodSlug: "cow-milk-whole" }
            ],
            foods_to_limit: ["Sedentary indoor routines with zero outdoor daylight exposure"],
            prevention_info: "Aim for safe outdoor physical activity during daylight and ensure adequate dietary calcium.",
            when_to_consult: "Consult a healthcare professional for persistent bone pain, muscle weakness, or before taking high-dose vitamin D products (excess vitamin D can be harmful).",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "vitamin-a-deficiency",
            name: "Vitamin A & Beta-Carotene Deficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Low vitamin A status affecting low-light vision, skin integrity, and mucosal immunity.",
            what_is_condition: "Vitamin A deficiency develops when dietary preformed vitamin A or plant provitamin A carotenoids (beta-carotene) are insufficient to support vision and immune barrier tissues.",
            why_it_happens: "Diets low in colourful fruits/vegetables and green leafy vegetables, or very low-fat diets that reduce absorption of fat-soluble vitamin A.",
            common_signs_symptoms: "Difficulty seeing in dim light (night blindness), dry eyes, dry rough skin, and lowered resistance to infections.",
            how_nutrition_helps: "Eat orange/yellow produce (carrot, ripe mango, papaya) and dark leafy greens (spinach, amaranth, drumstick leaves) cooked with a small amount of healthy fat/oil so carotenoids absorb efficiently.",
            foods_to_include: [
                { label: "Carrot (orange)", foodSlug: "carrot-orange" },
                { label: "Spinach, Amaranth & Drumstick leaves", foodSlug: "drumstick-leaves" },
                { label: "Papaya & Ripe Mango", foodSlug: "papaya-ripe" },
                { label: "Hen's egg & Whole milk", foodSlug: "hens-egg-whole" }
            ],
            foods_to_limit: ["Completely fat-free preparation of carotenoid vegetables (reduces absorption)"],
            prevention_info: "Include a serving of dark green leafy or orange-yellow produce cooked with a teaspoon of oil daily.",
            when_to_consult: "Seek prompt eye/medical examination for any night vision difficulty or dry, irritated eyes.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "vitamin-c-deficiency",
            name: "Vitamin C Insufficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Inadequate ascorbic acid intake impacting gum health, collagen, and plant-iron absorption.",
            what_is_condition: "Vitamin C deficiency arises from prolonged lack of fresh fruits and raw/lightly cooked vegetables, weakening connective tissue repair and antioxidant protection.",
            why_it_happens: "Skipping fresh seasonal fruits and destroying heat-sensitive vitamin C through long boiling or reheating.",
            common_signs_symptoms: "Bleeding or swollen gums, easy bruising, slow wound healing, dry skin, and fatigue.",
            how_nutrition_helps: "Affordable Indian fruits like amla and guava provide abundant vitamin C; squeeze fresh lemon over cooked dal/poha right before eating (after turning off heat).",
            foods_to_include: [
                { label: "Amla (Indian gooseberry)", foodSlug: "amla-gooseberry" },
                { label: "Guava", foodSlug: "guava-white" },
                { label: "Sweet lime (Mosambi)", foodSlug: "sweet-lime" },
                { label: "Tomato & Drumstick leaves", foodSlug: "tomato-ripe" }
            ],
            foods_to_limit: ["Prolonged high-heat cooking of all vegetables without any fresh/raw produce"],
            prevention_info: "Include at least one fresh seasonal fruit or raw salad item daily.",
            when_to_consult: "Consult a dentist or physician for persistently bleeding gums, unexplained bruising, or poor wound healing.",
            source_code: "ICMR_NIN_IFCT_2017",
            source_note: "ICMR-NIN IFCT 2017; ICMR-NIN Dietary Guidelines 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "thiamin-b1-deficiency",
            name: "Thiamin (Vitamin B1) Deficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Low vitamin B1 levels affecting carbohydrate energy metabolism and nerve function.",
            what_is_condition: "Thiamin is a water-soluble B-vitamin required to convert dietary carbohydrates into cellular energy and support nerve and heart muscle function.",
            why_it_happens: "Heavy reliance on heavily polished white rice as the main calorie source without whole grains, parboiled rice, millets, pulses, or nuts, or excessive alcohol use.",
            common_signs_symptoms: "Fatigue, irritability, poor appetite, leg heaviness, or pins-and-needles sensations.",
            how_nutrition_helps: "Switch part of daily staples to parboiled/brown rice, whole wheat atta, millets, pulses, and groundnuts/sunflower/sesame seeds.",
            foods_to_include: [
                { label: "Parboiled or Brown rice", foodSlug: "rice-parboiled" },
                { label: "Whole wheat flour (Atta)", foodSlug: "wheat-whole-flour" },
                { label: "Groundnut & Sesame seeds", foodSlug: "groundnut-peanut" },
                { label: "Moong & Toor dal", foodSlug: "moong-dal" }
            ],
            foods_to_limit: ["Diets composed almost exclusively of polished white rice and sugar", "Alcohol consumption"],
            prevention_info: "Choose minimally processed whole grains, millets, and pulses alongside daily meals.",
            when_to_consult: "Seek urgent medical care for leg swelling, shortness of breath, confusion, or progressive nerve weakness.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "riboflavin-b2-deficiency",
            name: "Riboflavin (Vitamin B2) Deficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Insufficient vitamin B2 intake often seen as lip corner cracks and sore tongue.",
            what_is_condition: "Riboflavin deficiency develops when intake of vitamin B2 falls short, impairing cellular energy reactions and skin/mucous membrane renewal.",
            why_it_happens: "Low intake of milk, curd, eggs, leafy greens, and whole grains/millets.",
            common_signs_symptoms: "Cracks at the corners of the mouth (angular cheilitis), sore magenta tongue, dry chapped lips, and eye sensitivity to light.",
            how_nutrition_helps: "Daily milk or curd/buttermilk, eggs, almonds, and green leafy vegetables supply riboflavin reliably.",
            foods_to_include: [
                { label: "Cow's milk & Curd", foodSlug: "cow-milk-whole" },
                { label: "Hen's egg", foodSlug: "hens-egg-whole" },
                { label: "Spinach & Amaranth leaves", foodSlug: "spinach-palak" },
                { label: "Almonds", foodSlug: "almond" }
            ],
            foods_to_limit: ["Storing milk in clear bottles exposed to bright sunlight (light destroys riboflavin)"],
            prevention_info: "Include dairy or leafy greens and whole/fermented grains daily.",
            when_to_consult: "Consult a healthcare provider if lip cracks or mouth soreness persist despite improved diet.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "niacin-b3-deficiency",
            name: "Niacin (Vitamin B3) Deficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Low niacin and tryptophan intake affecting energy release, skin, and digestion.",
            what_is_condition: "Niacin deficiency occurs when dietary vitamin B3 and the amino acid tryptophan (which the body can partly convert to niacin) are insufficient.",
            why_it_happens: "Monotonous diets lacking protein diversity (pulses, groundnuts, dairy, poultry/fish) or heavy dependence on untreated single cereals.",
            common_signs_symptoms: "Fatigue, rough sun-exposed skin patches, digestive upset, and poor appetite.",
            how_nutrition_helps: "Include groundnuts, pulses, whole wheat, millets, chicken/fish, and dairy so both niacin and tryptophan are covered.",
            foods_to_include: [
                { label: "Groundnut / Peanut", foodSlug: "groundnut-peanut" },
                { label: "Chicken breast & Rohu fish", foodSlug: "chicken-breast" },
                { label: "Whole wheat flour & Bajra", foodSlug: "wheat-whole-flour" },
                { label: "Toor & Moong dal", foodSlug: "toor-dal" }
            ],
            foods_to_limit: ["Very low-protein, single-grain diets", "Alcohol excess"],
            prevention_info: "Pair cereals with pulses, peanuts, or animal proteins daily.",
            when_to_consult: "Seek medical evaluation if you develop symmetrical rash on sun-exposed skin, persistent diarrhoea, or confusion.",
            source_code: "ICMR_NIN_IFCT_2017",
            source_note: "ICMR-NIN IFCT 2017; ICMR-NIN Nutrient Requirements 2020",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "vitamin-e-insufficiency",
            name: "Vitamin E & Lipid Antioxidant Insufficiency",
            category_slug: "vitamin-deficiency",
            category: "Vitamin Deficiencies",
            short_summary: "Low dietary vitamin E reducing cellular antioxidant protection of cell membranes.",
            what_is_condition: "Vitamin E (alpha-tocopherol) is a fat-soluble antioxidant protecting cell membranes and polyunsaturated fatty acids from oxidative damage.",
            why_it_happens: "Very low intake of nuts, seeds, whole grains, and cold-pressed/unrefined vegetable oils, or fat-malabsorption issues.",
            common_signs_symptoms: "Usually subtle; severe long-term deficiency in clinical malabsorption may cause muscle weakness or nerve coordination issues.",
            how_nutrition_helps: "Include moderate portions of nuts/seeds (almonds, groundnuts, sunflower/sesame seeds) and leafy greens with normal healthy cooking oils.",
            foods_to_include: [
                { label: "Almonds", foodSlug: "almond" },
                { label: "Groundnut & Sesame seeds", foodSlug: "groundnut-peanut" },
                { label: "Spinach & Mustard leaves", foodSlug: "spinach-palak" }
            ],
            foods_to_limit: ["Reusing deeply oxidized frying oil repeatedly", "Overly restrictive fat-free diets"],
            prevention_info: "Rotate healthy cooking oils and include a small handful of nuts or seeds regularly.",
            when_to_consult: "Consult a doctor if you have chronic fat-malabsorption conditions or unexplained balance/vision changes.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },

        // 3. UNDERNUTRITION & HYDRATION (4)
        {
            slug: "protein-energy-undernutrition",
            name: "Protein-Energy Undernutrition (Adults & Students)",
            category_slug: "macronutrient-hydration",
            category: "Undernutrition & Hydration",
            short_summary: "Insufficient total calories and protein leading to low energy, muscle loss, and reduced immunity.",
            what_is_condition: "Protein-energy undernutrition occurs when daily food intake fails to supply enough calories and quality protein to maintain body weight, muscle mass, and immune resilience.",
            why_it_happens: "Skipping meals (common among hostel/college students), tight food budgets spent on low-protein snacks, or recovery after illness without adequate food intake.",
            common_signs_symptoms: "Unintended weight loss, fatigue, muscle thinning, slow recovery from illness, and difficulty concentrating.",
            how_nutrition_helps: "Combine cereals and pulses in a ~3:1 or 4:1 ratio (dal-chawal, khichdi, idli-sambar) to achieve complete amino acid balance affordably; add groundnuts, eggs, milk/curd, or soya/chana.",
            foods_to_include: [
                { label: "Moong dal khichdi & Toor dal", foodSlug: "khichdi-moong" },
                { label: "Groundnut & Kala chana", foodSlug: "groundnut-peanut" },
                { label: "Hen's egg & Paneer", foodSlug: "hens-egg-whole" },
                { label: "Curd / Milk", foodSlug: "cow-milk-whole" }
            ],
            foods_to_limit: ["Skipping breakfast/lunch and replacing meals with tea, biscuits, or instant noodles alone"],
            prevention_info: "Eat regular balanced meals pairing a grain, a pulse/dairy/egg/fish protein, and vegetables.",
            when_to_consult: "Consult a healthcare professional for rapid unintended weight loss, persistent swelling, or chronic poor appetite.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "chronic-underweight",
            name: "Chronic Underweight & Low Energy Intake",
            category_slug: "macronutrient-hydration",
            category: "Undernutrition & Hydration",
            short_summary: "Low body weight relative to height (BMI < 18.5 kg/m² in adults) needing nutrient-dense meals.",
            what_is_condition: "Being underweight means energy expenditure or poor absorption exceeds calorie intake over time, leaving limited reserves for illness or physical stress.",
            why_it_happens: "Small meal portions, skipped meals, high physical activity without extra calories, or underlying digestive/thyroid issues.",
            common_signs_symptoms: "Low BMI (< 18.5), feeling cold easily, low stamina, and frequent fatigue.",
            how_nutrition_helps: "Increase calorie and nutrient density calmly using wholesome Indian foods: add a spoon of peanut/sesame chutney, banana with milk, thick dal, paneer, or eggs rather than junk sweets.",
            foods_to_include: [
                { label: "Banana & Buffalo/Cow milk", foodSlug: "banana-ripe" },
                { label: "Groundnut & Sesame seeds", foodSlug: "groundnut-peanut" },
                { label: "Paneer & Chana dal", foodSlug: "paneer" },
                { label: "Potato & Parboiled rice", foodSlug: "potato-brown" }
            ],
            foods_to_limit: ["Sugary drinks or deep-fried fast food (add empty calories without micronutrients)", "Excessive caffeine curbing appetite"],
            prevention_info: "Eat 3 balanced meals plus 1–2 wholesome snacks (roasted chana-peanuts, fruit, curd) daily.",
            when_to_consult: "See a doctor if weight remains low despite adequate eating, or if accompanied by chronic diarrhoea, fever, or cough.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "sarcopenia-muscle-loss",
            name: "Age-Related Muscle Loss (Sarcopenia Awareness)",
            category_slug: "macronutrient-hydration",
            category: "Undernutrition & Hydration",
            short_summary: "Gradual loss of skeletal muscle mass and strength when protein intake and movement decline.",
            what_is_condition: "Sarcopenia is the progressive decline in muscle mass and strength, increasingly seen with ageing or prolonged sedentary habits paired with low-protein meals.",
            why_it_happens: "Many Indian diets skew heavily toward carbohydrates with minimal protein at breakfast and dinner, combined with low resistance/strength activity.",
            common_signs_symptoms: "Reduced grip strength, difficulty rising from a chair or climbing stairs, and slower walking speed.",
            how_nutrition_helps: "Distribute quality protein evenly across breakfast, lunch, and dinner (dal, curd/paneer, eggs, fish, soy/chana, millets) paired with safe regular muscle-strengthening movement.",
            foods_to_include: [
                { label: "Chicken breast & Rohu fish", foodSlug: "chicken-breast" },
                { label: "Paneer & Curd", foodSlug: "paneer" },
                { label: "Moong dal & Rajma", foodSlug: "moong-dal" },
                { label: "Hen's egg", foodSlug: "hens-egg-whole" }
            ],
            foods_to_limit: ["Protein-poor tea-and-toast breakfasts or skip-dinner habits"],
            prevention_info: "Include a clear protein food in every meal and practice regular age-appropriate resistance exercise.",
            when_to_consult: "Consult a doctor or physiotherapist for sudden weakness, repeated falls, or severe functional decline.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "dehydration-electrolyte-loss",
            name: "Mild Dehydration & Electrolyte Loss",
            category_slug: "macronutrient-hydration",
            category: "Undernutrition & Hydration",
            short_summary: "Inadequate fluid and electrolyte replacement during hot Indian summers or physical exertion.",
            what_is_condition: "Dehydration happens when fluid and mineral losses (via sweat, heat, or mild gut upset) exceed water and electrolyte intake.",
            why_it_happens: "Busy schedules ignoring thirst, hot humid weather, outdoor work/commuting, and replacing water with sugary sodas or excess caffeine.",
            common_signs_symptoms: "Dry mouth, dark yellow urine, headache, dizziness, muscle cramps, and fatigue.",
            how_nutrition_helps: "Drink safe water consistently throughout the day; use traditional cooling fluids like buttermilk (chaas), lemon water with a pinch of salt, coconut water, and hydrating fruits like watermelon.",
            foods_to_include: [
                { label: "Buttermilk (Chaas)", foodSlug: "buttermilk-chaas" },
                { label: "Watermelon", foodSlug: "watermelon" },
                { label: "Sweet lime (Mosambi)", foodSlug: "sweet-lime" },
                { label: "Tomato & Bottle gourd/vegetables", foodSlug: "tomato-ripe" }
            ],
            foods_to_limit: ["Sugary aerated sodas and energy drinks", "Excessive alcohol or very strong diuretic beverages in peak heat"],
            prevention_info: "Carry a water bottle and sip fluids regularly rather than waiting for intense thirst.",
            when_to_consult: "Seek immediate medical attention for persistent vomiting/diarrhoea, inability to keep fluids down, confusion, fainting, or very little urine.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },

        // 4. METABOLIC & CARDIOVASCULAR NUTRITION (5)
        {
            slug: "type-2-diabetes-nutrition",
            name: "Type 2 Diabetes (Nutritional Considerations)",
            category_slug: "metabolic-cardio",
            category: "Metabolic & Cardiovascular Nutrition",
            short_summary: "Managing blood glucose patterns through fibre-rich, balanced Indian meals and portion awareness.",
            what_is_condition: "Type 2 diabetes involves persistently elevated blood glucose due to insulin resistance and/or reduced insulin response over time.",
            why_it_happens: "Genetic predisposition combined with central weight gain, sedentary lifestyle, and frequent intake of refined carbohydrates, sugary drinks, and ultra-processed foods.",
            common_signs_symptoms: "Increased thirst, frequent urination, unexplained tiredness, blurred vision, and slow-healing cuts (often silent in early stages).",
            how_nutrition_helps: "ICMR-NIN recommends limiting refined grains/added sugars, prioritizing whole grains/millets (ragi, jowar, bajra, foxtail millet), pairing carbs with pulses/fibre/protein, and eating plenty of non-starchy vegetables.",
            foods_to_include: [
                { label: "Foxtail millet, Jowar & Ragi", foodSlug: "foxtail-millet" },
                { label: "Kala chana & Whole green gram", foodSlug: "kala-chana" },
                { label: "Okra (Bhindi), Fenugreek & Spinach", foodSlug: "okra-bhindi" },
                { label: "Guava (whole fruit, moderate portion)", foodSlug: "guava-white" }
            ],
            foods_to_limit: ["Sugary beverages, fruit juices, sweets, and deep-fried refined-flour snacks", "Large unbalanced heaps of polished white rice without dal/vegetables"],
            prevention_info: "Fill half the plate with non-starchy vegetables, one-quarter with pulses/protein, and one-quarter with whole grains/millets, plus daily walking.",
            when_to_consult: "Always work with your physician for blood glucose testing, personalized meal targets, and medication management — never alter prescribed medicines based on diet articles.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "prediabetes-insulin-resistance",
            name: "Prediabetes & Insulin Sensitivity Support",
            category_slug: "metabolic-cardio",
            category: "Metabolic & Cardiovascular Nutrition",
            short_summary: "Borderline elevated blood sugar where early diet and activity changes strongly support reversal.",
            what_is_condition: "Prediabetes is a metabolic stage where blood glucose is higher than normal but below the threshold for diabetes, signalling reduced insulin sensitivity.",
            why_it_happens: "High intake of refined starches/sugars, irregular meal timings, inadequate sleep, and low physical activity.",
            common_signs_symptoms: "Usually has no obvious symptoms; some people notice darkened skin creases (acanthosis nigricans) or post-meal sluggishness.",
            how_nutrition_helps: "Replacing refined snacks with high-fibre pulses, whole millets, vegetables, and nuts/seeds slows glucose absorption and supports healthy insulin response.",
            foods_to_include: [
                { label: "Sorghum (Jowar) & Whole wheat", foodSlug: "jowar-sorghum" },
                { label: "Bengal gram (Kala chana) & Masoor dal", foodSlug: "masoor-dal" },
                { label: "Cluster beans & Cauliflower", foodSlug: "cluster-beans" },
                { label: "Flaxseed & Almonds", foodSlug: "flaxseed" }
            ],
            foods_to_limit: ["Sweetened tea/coffee multiples times daily, sugary sodas, bakery biscuits, and refined white-flour snacks"],
            prevention_info: "Adopt regular meal times, daily brisk walking, and whole-food snacks.",
            when_to_consult: "Get periodic fasting/HbA1c screening with a physician, especially with family history or abdominal weight gain.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "hypertension-salt-balance",
            name: "High Blood Pressure (Hypertension Dietary Habits)",
            category_slug: "metabolic-cardio",
            category: "Metabolic & Cardiovascular Nutrition",
            short_summary: "Lowering excess sodium and boosting potassium-rich vegetables and fruits to support vascular health.",
            what_is_condition: "Hypertension is persistently elevated force of blood against artery walls, increasing long-term heart, kidney, and stroke risk.",
            why_it_happens: "Excessive salt (sodium) from pickles, papads, packaged namkeen, and table salt; low potassium intake from vegetables/fruits; stress; and overweight.",
            common_signs_symptoms: "Often called a 'silent' condition with no early symptoms; very high readings can accompany headache or blurred vision.",
            how_nutrition_helps: "WHO & ICMR-NIN advise limiting total salt to under 5 g (~1 teaspoon) per day, avoiding hidden sodium in processed snacks/pickles, and emphasizing potassium- and magnesium-rich vegetables, fruits, and dals.",
            foods_to_include: [
                { label: "Spinach & Beetroot", foodSlug: "beetroot" },
                { label: "Banana & Sweet lime", foodSlug: "banana-ripe" },
                { label: "Rajma & Toor dal (cooked low-salt)", foodSlug: "rajma-kidney-bean" },
                { label: "Curd / Buttermilk (unsalted)", foodSlug: "curd-dahi" }
            ],
            foods_to_limit: ["Pickles (achar), papads, salted namkeen, instant noodles, chutneys with heavy salt, and processed sauces"],
            prevention_info: "Flavour meals with herbs, lemon, garlic, jeera, and spices instead of extra salt.",
            when_to_consult: "Regular blood pressure checks and medical supervision are essential; seek urgent care for chest pain, severe headache, or breathlessness.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines 2024; WHO Sodium Guidelines",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "dyslipidaemia-high-cholesterol",
            name: "Dyslipidaemia & Cholesterol Balance",
            category_slug: "metabolic-cardio",
            category: "Metabolic & Cardiovascular Nutrition",
            short_summary: "Supporting healthy blood lipid profiles with soluble fibre, omega-3 sources, and reduced trans/saturated fats.",
            what_is_condition: "Dyslipidaemia refers to imbalanced blood fats—such as elevated LDL cholesterol or triglycerides, or low HDL cholesterol.",
            why_it_happens: "Frequent deep-fried foods, reheated cooking oils, vanaspati/trans fats, excess refined sugars (raising triglycerides), and low soluble fibre.",
            common_signs_symptoms: "Typically has no physical symptoms and is identified only via a fasting lipid profile blood test.",
            how_nutrition_helps: "Soluble fibre from oats, pulses, okra, and fruits binds bile acids in the gut; omega-3 sources (flaxseed, Indian mackerel) and moderate unsaturated fats support healthier lipid balance.",
            foods_to_include: [
                { label: "Rolled oats & Whole grains", foodSlug: "oats-rolled" },
                { label: "Flaxseed (ground Alsi)", foodSlug: "flaxseed" },
                { label: "Indian mackerel / Rohu fish", foodSlug: "indian-mackerel" },
                { label: "Okra (Bhindi) & Pulses", foodSlug: "okra-bhindi" }
            ],
            foods_to_limit: ["Vanaspati/hydrogenated fats, bakery pastries, repeatedly reheated street-fried oils, and excess sweets/alcohol"],
            prevention_info: "Use moderate fresh vegetable oils, bake/steam/sauté instead of deep-frying, and eat fibre-rich foods daily.",
            when_to_consult: "Consult your physician to interpret lipid tests and manage overall cardiovascular risk.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "overweight-obesity-balance",
            name: "Overweight & Obesity (Balanced Meal Habits)",
            category_slug: "metabolic-cardio",
            category: "Metabolic & Cardiovascular Nutrition",
            short_summary: "Sustainable weight balance using high-satiety whole Indian foods rather than crash dieting.",
            what_is_condition: "Overweight and obesity reflect excess body fat accumulation relative to height/health risk (in Indian adults, BMI >= 23 kg/m² is often flagged as overweight risk).",
            why_it_happens: "Calorie surplus driven by liquid sugars, refined snacks, large late dinners, oversized oil pours, and low daily movement.",
            common_signs_symptoms: "Increased waist circumference, breathlessness on stairs, joint strain, and higher fatigue.",
            how_nutrition_helps: "Prioritize high-volume, high-fibre vegetables, dals, sprouts, buttermilk, and whole millets that keep you full on moderate calories—avoiding extreme starvation diets that lose muscle.",
            foods_to_include: [
                { label: "Whole green gram sprouts & Masoor dal", foodSlug: "green-gram-whole" },
                { label: "Cauliflower, Brinjal & Pointed gourd", foodSlug: "pointed-gourd" },
                { label: "Guava & Papaya", foodSlug: "guava-white" },
                { label: "Buttermilk (Chaas)", foodSlug: "buttermilk-chaas" }
            ],
            foods_to_limit: ["Sugary beverages, packaged chips, sweets, and heavy late-night fried meals"],
            prevention_info: "Measure cooking oil (~3–4 tsp/person/day), eat slowly, and combine balanced meals with regular walking.",
            when_to_consult: "Consult a doctor or registered dietitian if weight gain is sudden, accompanied by snoring/sleep apnoea, or paired with blood sugar/BP concerns.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },

        // 5. DIGESTIVE & GUT HEALTH (5)
        {
            slug: "dietary-constipation",
            name: "Dietary Constipation & Low Fibre Intake",
            category_slug: "digestive-gut",
            category: "Digestive & Gut Health",
            short_summary: "Infrequent or hard stools often improved by gradual dietary fibre and adequate hydration.",
            what_is_condition: "Constipation involves infrequent, difficult, or incomplete bowel movements, frequently linked to low dietary fibre and insufficient water.",
            why_it_happens: "Refined maida-based foods, skipping vegetables and whole fruits, low water intake, and prolonged sitting.",
            common_signs_symptoms: "Hard dry stools, straining, abdominal bloating, and a feeling of incomplete evacuation.",
            how_nutrition_helps: "Gradually increase soluble and insoluble fibre from whole pulses, millets, vegetables (cluster beans, okra, greens), and fruits (papaya, guava) alongside ample water.",
            foods_to_include: [
                { label: "Papaya & Guava", foodSlug: "papaya-ripe" },
                { label: "Cluster beans (Gavar) & Okra", foodSlug: "cluster-beans" },
                { label: "Kala chana & Whole wheat", foodSlug: "kala-chana" },
                { label: "Flaxseed & Water", foodSlug: "flaxseed" }
            ],
            foods_to_limit: ["Refined maida snacks, deep-fried fast food, and low-fluid diets"],
            prevention_info: "Increase fibre gradually over 1–2 weeks with plenty of water and daily walking.",
            when_to_consult: "See a doctor promptly for blood in stool, severe abdominal pain, unintended weight loss, or persistent sudden bowel changes.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "acidity-gerd-habits",
            name: "Acidity & Reflux (GERD Dietary Habits)",
            category_slug: "digestive-gut",
            category: "Digestive & Gut Health",
            short_summary: "Upper abdominal burning or sour reflux often aggravated by meal timing and trigger foods.",
            what_is_condition: "Acid reflux occurs when stomach acid flows upward into the food pipe (oesophagus), causing heartburn or irritation.",
            why_it_happens: "Long gaps between meals followed by heavy spicy/oily dinners, lying down right after eating, excess tea/coffee on an empty stomach, and carbonated drinks.",
            common_signs_symptoms: "Burning sensation behind the breastbone (heartburn), sour belching, upper stomach discomfort, and throat irritation.",
            how_nutrition_helps: "Smaller, regular meals, lighter low-oil evening dinners, soothing curd/buttermilk or banana/oat meals, and staying upright 2–3 hours after dinner reduce reflux episodes.",
            foods_to_include: [
                { label: "Rolled oats & Moong dal khichdi", foodSlug: "khichdi-moong" },
                { label: "Banana & Papaya", foodSlug: "banana-ripe" },
                { label: "Buttermilk (mild, non-spicy)", foodSlug: "buttermilk-chaas" },
                { label: "Pointed gourd & Soft cooked rice", foodSlug: "pointed-gourd" }
            ],
            foods_to_limit: ["Very oily, heavily spiced late-night meals", "Strong coffee/tea on an empty stomach, carbonated sodas, and smoking"],
            prevention_info: "Eat dinner at least 2–3 hours before bedtime and avoid overeating in one sitting.",
            when_to_consult: "Seek urgent medical care if chest pain radiates to arm/jaw, or if you have trouble swallowing, persistent vomiting, or black stools.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines 2024; Clinical Nutrition Education",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "lactose-intolerance",
            name: "Lactose Intolerance",
            category_slug: "digestive-gut",
            category: "Digestive & Gut Health",
            short_summary: "Digestive discomfort after consuming milk sugar (lactose) due to low lactase enzyme activity.",
            what_is_condition: "Lactose intolerance is reduced ability to digest lactose (natural milk sugar) in the small intestine, causing fermentation by gut bacteria.",
            why_it_happens: "Natural decline in lactase enzyme levels after childhood (very common across adults) or temporary gut irritation after an infection.",
            common_signs_symptoms: "Bloating, gas, stomach cramps, or loose stools within 30 minutes to 2 hours of drinking milk.",
            how_nutrition_helps: "Many lactose-intolerant people tolerate fermented dairy like curd/dahi (where bacteria pre-break down lactose) and low-lactose paneer in small amounts, plus non-dairy calcium foods like ragi and sesame.",
            foods_to_include: [
                { label: "Curd / Dahi (often better tolerated than milk)", foodSlug: "curd-dahi" },
                { label: "Finger millet (Ragi) for calcium", foodSlug: "ragi-finger-millet" },
                { label: "Sesame seeds & Amaranth leaves", foodSlug: "sesame-seeds" },
                { label: "Fortified soy/plant options where available", foodSlug: null }
            ],
            foods_to_limit: ["Large glasses of plain milk on an empty stomach if they trigger symptoms"],
            prevention_info: "Test small fermented dairy portions or replace milk calcium with ragi, sesame, and leafy greens.",
            when_to_consult: "Consult a doctor if symptoms occur with all foods, involve weight loss, or to rule out milk allergy or coeliac disease.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "coeliac-gluten-sensitivity",
            name: "Coeliac Disease & Gluten Awareness",
            category_slug: "digestive-gut",
            category: "Digestive & Gut Health",
            short_summary: "Autoimmune reaction to wheat/barley/rye gluten requiring strict lifelong gluten avoidance once medically diagnosed.",
            what_is_condition: "Coeliac disease is an immune-mediated condition in which gluten (a protein in wheat, barley, and rye) damages the small intestine lining and impairs nutrient absorption.",
            why_it_happens: "Genetic susceptibility triggered by gluten intake; seen notably in North and Central India where wheat is a staple.",
            common_signs_symptoms: "Chronic diarrhoea or bloating, unexplained iron/folate anaemia, fatigue, mouth ulcers, and poor weight maintenance.",
            how_nutrition_helps: "For medically diagnosed individuals, naturally gluten-free Indian grains—rice, ragi, jowar, bajra, maize, and all pulses/vegetables/fruits—form a complete, affordable diet while preventing cross-contamination.",
            foods_to_include: [
                { label: "Rice (raw/parboiled/brown)", foodSlug: "rice-brown" },
                { label: "Jowar, Bajra, Ragi & Maize", foodSlug: "jowar-sorghum" },
                { label: "All plain dals & legumes (check mill contamination)", foodSlug: "toor-dal" },
                { label: "Fresh fruits, vegetables, milk & eggs", foodSlug: "apple-big" }
            ],
            foods_to_limit: ["Wheat (atta, maida, suji/rava, dalia), barley, rye, and foods milled in shared wheat flour mills"],
            prevention_info: "Never start a strict gluten-free diet BEFORE medical blood/biopsy testing if coeliac disease is suspected, as it can mask test accuracy.",
            when_to_consult: "Consult a gastroenterologist/physician for diagnostic testing before eliminating gluten permanently.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines 2024; Gastroenterology Nutrition Guidance",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "ibs-dietary-triggers",
            name: "Irritable Bowel Symptoms (General Dietary Triggers)",
            category_slug: "digestive-gut",
            category: "Digestive & Gut Health",
            short_summary: "Sensitive gut motility patterns where meal regularity and trigger tracking ease bloating and discomfort.",
            what_is_condition: "Irritable bowel patterns involve recurrent abdominal discomfort paired with alternating constipation, loose stools, or bloating without structural bowel damage.",
            why_it_happens: "Gut-brain sensitivity, irregular meal hours, high stress, excess caffeine/chilli, or sudden large loads of gas-producing foods.",
            common_signs_symptoms: "Cramping, bloating, gas, and irregular bowel habits often linked to stress or specific meals.",
            how_nutrition_helps: "Keep a simple food-and-symptom diary, eat smaller unhurried meals on time, favour cooked gentle foods (moong dal khichdi, curd rice, ripe banana, oats), and adjust fibre smoothly.",
            foods_to_include: [
                { label: "Moong dal khichdi (gentle protein-carb)", foodSlug: "khichdi-moong" },
                { label: "Curd / Dahi & Buttermilk", foodSlug: "curd-dahi" },
                { label: "Rolled oats & Ripe banana", foodSlug: "oats-rolled" },
                { label: "Pointed gourd & Carrot", foodSlug: "carrot-orange" }
            ],
            foods_to_limit: ["Excess coffee, carbonated drinks, deep-fried street foods, and very heavy onion-chilli meals when flaring"],
            prevention_info: "Stay hydrated, manage stress, and avoid skipping meals.",
            when_to_consult: "Seek medical evaluation for blood in stool, nocturnal symptoms waking you up, fever, or unintended weight loss.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },

        // 6. BONE, JOINT & ORAL NUTRITION (3)
        {
            slug: "osteopenia-osteoporosis",
            name: "Osteopenia & Osteoporosis Prevention",
            category_slug: "bone-joint-oral",
            category: "Bone, Joint & Oral Nutrition",
            short_summary: "Supporting lifelong bone mineral density through calcium, protein, vitamin D, and weight-bearing activity.",
            what_is_condition: "Osteopenia (mildly reduced bone mineral density) and osteoporosis (fragile bones) occur when bone breakdown outpaces bone rebuilding.",
            why_it_happens: "Peak bone mass is built up to ~30 years of age; chronic low calcium/protein, vitamin D insufficiency, smoking, excess salt, and sedentary habits accelerate bone loss.",
            common_signs_symptoms: "Usually silent until a minor fall causes a wrist, hip, or spine fracture, or gradual height loss/stooped posture appears.",
            how_nutrition_helps: "Adequate daily calcium (milk, curd, ragi, sesame, amaranth), sufficient protein for bone matrix, vitamin D via safe sunlight, and low excess salt help protect bone density.",
            foods_to_include: [
                { label: "Finger millet (Ragi)", foodSlug: "ragi-finger-millet" },
                { label: "Sesame seeds (Til)", foodSlug: "sesame-seeds" },
                { label: "Paneer, Curd & Milk", foodSlug: "paneer" },
                { label: "Amaranth & Drumstick leaves", foodSlug: "drumstick-leaves" }
            ],
            foods_to_limit: ["Excessive salt, fizzy colas, smoking, and heavy alcohol"],
            prevention_info: "Build peak bone mass in college/young adulthood with weight-bearing movement and daily calcium + protein.",
            when_to_consult: "Consult a physician for bone mineral density (DEXA) screening if postmenopausal, older, or after a low-trauma fracture.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "hyperuricaemia-gout",
            name: "Hyperuricaemia & Gout (Purine Awareness)",
            category_slug: "bone-joint-oral",
            category: "Bone, Joint & Oral Nutrition",
            short_summary: "Managing elevated uric acid through hydration and limiting high-purine and sugary fructose triggers.",
            what_is_condition: "Hyperuricaemia is elevated uric acid in the blood, which can sometimes form sharp crystals in joints (most commonly the big toe), causing painful gout flares.",
            why_it_happens: "Reduced kidney uric acid clearance combined with diets high in organ meats, certain seafood, beer/alcohol, and fructose-sweetened drinks, plus dehydration.",
            common_signs_symptoms: "Sudden intense pain, redness, warmth, and swelling in a single joint (such as the base of the big toe or ankle).",
            how_nutrition_helps: "Drink ample water daily, include low-fat dairy (curd/toned milk, which aids uric acid excretion) and vitamin C-rich fruits, and moderate high-purine meats/seafood.",
            foods_to_include: [
                { label: "Toned milk & Curd", foodSlug: "toned-milk" },
                { label: "Guava & Amla (Vitamin C)", foodSlug: "guava-white" },
                { label: "Whole grains & Vegetables", foodSlug: "cauliflower" }
            ],
            foods_to_limit: ["Organ meats, excessive red meat/anchovies/sardines during flares", "Beer/alcohol and high-fructose sugary sodas/juices"],
            prevention_info: "Stay well hydrated and maintain gradual healthy weight rather than crash fasting (crash dieting can spike uric acid).",
            when_to_consult: "See a physician promptly for sudden hot, swollen joint pain to confirm diagnosis and appropriate medical treatment.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines 2024; Rheumatology Diet Guidance",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "dental-caries-enamel",
            name: "Dental Caries & Enamel Nutrition",
            category_slug: "bone-joint-oral",
            category: "Bone, Joint & Oral Nutrition",
            short_summary: "Protecting tooth enamel and gums by curbing frequent sugar snacking and supporting calcium/vitamin C.",
            what_is_condition: "Dental caries (tooth decay) occurs when oral bacteria ferment free sugars into acids that gradually demineralize tooth enamel.",
            why_it_happens: "Frequent sipping of sweetened tea/coffee/sodas, sticky sweets between meals, poor oral hygiene, and inadequate calcium/phosphorus/vitamin C.",
            common_signs_symptoms: "Tooth sensitivity to hot/cold/sweet foods, visible dark spots or cavities, and tender or bleeding gums.",
            how_nutrition_helps: "Limit free sugars between meals, rinse mouth with plain water after eating, chew crunchy whole fruits/vegetables, and support gums and enamel with vitamin C and calcium foods.",
            foods_to_include: [
                { label: "Curd, Milk & Paneer (calcium & phosphorus)", foodSlug: "paneer" },
                { label: "Guava & Carrot (crunchy whole produce)", foodSlug: "carrot-orange" },
                { label: "Sesame seeds & Amla", foodSlug: "amla-gooseberry" }
            ],
            foods_to_limit: ["Frequent sticky sweets, chocolates, sweetened aerated drinks, and sugary snacks between meals"],
            prevention_info: "Keep sweet treats to mealtime if eaten, brush twice daily, and rinse with water after snacks.",
            when_to_consult: "Visit a dentist for toothache, visible cavities, swelling, or bleeding gums.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines 2024; WHO Sugar Guidance",
            last_verified_at: "2024-11-01"
        },

        // 7. HORMONAL & LIVER NUTRITION (2) -> Plus 5 more to reach 32? Wait let's count!
        // Group 1: 6, Group 2: 7, Group 3: 4, Group 4: 5, Group 5: 5, Group 6: 3 = 30 so far!
        // Adding 2 here gives 32 total!
        {
            slug: "pcos-dietary-considerations",
            name: "PCOS Dietary Considerations",
            category_slug: "lifestage-hepatic",
            category: "Hormonal & Liver Nutrition",
            short_summary: "Supporting hormonal and insulin balance through low-glycaemic whole Indian foods and regular movement.",
            what_is_condition: "Polycystic Ovary Syndrome (PCOS) is a common endocrine condition among reproductive-age women often associated with insulin resistance and hormonal imbalance.",
            why_it_happens: "Complex genetic and metabolic factors; insulin resistance frequently amplifies hormonal symptoms, worsened by refined carbohydrates and sedentary routines.",
            common_signs_symptoms: "Irregular menstrual cycles, stubborn weight gain, acne, excess facial/body hair, or fatigue.",
            how_nutrition_helps: "Emphasize high-fibre millets, whole pulses, plenty of vegetables, flaxseed/omega-3 foods, and balanced protein at every meal to keep blood sugar and insulin steadier.",
            foods_to_include: [
                { label: "Ragi, Jowar & Foxtail millet", foodSlug: "ragi-finger-millet" },
                { label: "Chana dal, Moong & Rajma", foodSlug: "chana-dal" },
                { label: "Flaxseed & Pumpkin seeds", foodSlug: "flaxseed" },
                { label: "Spinach, Okra & Broccoli/Cauliflower", foodSlug: "spinach-palak" }
            ],
            foods_to_limit: ["Sugary beverages, refined maida snacks, deep-fried foods, and skipped meals causing blood sugar swings"],
            prevention_info: "Pair balanced low-glycaemic Indian home meals with regular strength and aerobic activity plus adequate sleep.",
            when_to_consult: "Consult a gynaecologist or endocrinologist for proper clinical assessment, cycle irregularity, or individualized management.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        },
        {
            slug: "fatty-liver-awareness",
            name: "Non-Alcoholic Fatty Liver Awareness (MASLD)",
            category_slug: "lifestage-hepatic",
            category: "Hormonal & Liver Nutrition",
            short_summary: "Reducing excess liver fat through whole foods, cutting added sugars/fructose, and regular exercise.",
            what_is_condition: "Metabolic dysfunction-associated steatotic liver disease (fatty liver) is excess fat build-up in liver cells not driven by heavy alcohol use.",
            why_it_happens: "Excess calorie intake—particularly sugary beverages, refined carbs, and saturated/trans fats—paired with insulin resistance and low physical activity.",
            common_signs_symptoms: "Usually asymptomatic in early stages; occasionally mild right upper abdominal heaviness or fatigue.",
            how_nutrition_helps: "Cutting sugary drinks/sweets, reducing excess cooking oil, choosing fibre-rich whole grains/pulses/vegetables, and achieving gradual weight balance significantly reduce liver fat.",
            foods_to_include: [
                { label: "Whole wheat, Jowar & Bajra", foodSlug: "jowar-sorghum" },
                { label: "Green gram, Masoor & Toor dal", foodSlug: "green-gram-whole" },
                { label: "Indian mackerel / Rohu fish (omega-3 & lean protein)", foodSlug: "rohu-fish" },
                { label: "Spinach, Cauliflower & Amla", foodSlug: "cauliflower" }
            ],
            foods_to_limit: ["Sugary sodas, packaged fruit juices, sweets, deep-fried snacks, and alcohol"],
            prevention_info: "Keep added sugar minimal, stay physically active, and avoid unproven herbal 'liver detox' powders.",
            when_to_consult: "Consult a physician if liver enzymes or ultrasound show fatty liver, or if you experience yellowing of eyes (jaundice) or abdominal swelling.",
            source_code: "ICMR_NIN_DG_2024",
            source_note: "ICMR-NIN Dietary Guidelines for Indians 2024",
            last_verified_at: "2024-11-01"
        }
    ];

    window.NUTRISMART_CONDITIONS_DATA = {
        DISCLAIMER,
        CONDITION_CATEGORIES,
        VERIFIED_CONDITIONS
    };
})();
