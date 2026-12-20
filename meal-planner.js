/* ==========================================
   NUTRISMART INDIA — FEATURE 5: AI BUDGET MEAL GENERATOR
   Uses ONLY verified foods from Phase 2 (data/foods-verified.js / Supabase).
   AI may suggest meal combinations from verified IDs, but NEVER invents
   nutrient values or prices. All math is deterministic from DB values.
   ========================================== */

"use strict";

(function () {
    const MIN_PRACTICAL_DAILY_BUDGET_PER_PERSON = 40;
    const SLOTS = ["breakfast", "lunch", "evening_snack", "dinner"];

    let foodsBySlug = new Map();
    let allFoodsList = [];
    let verifiedPricesBySlug = new Map(); // slug -> { price_per_100g_inr, price_type, source_name, collection_date }
    let currentPlan = null;
    let activeDayTab = 1;
    let savedPlans = [];
    let priceRefreshPromise = null;
    let savedPlansLoadPromise = null;

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getLang() {
        return window.NutriSmartI18n?.getCurrentLanguage() || "en";
    }

    function notify(msg) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg);
        }
    }

    function getSavedLocation() {
        try {
            return JSON.parse(localStorage.getItem("nutrismart_location") || "{}") || {};
        } catch {
            return {};
        }
    }

    function getRegionForState(stateCode) {
        return window.NUTRISMART_SEASONAL_DATA?.STATE_REGION_META?.[stateCode]?.region || "";
    }

    function getStateName(stateCode) {
        return window.NUTRISMART_SEASONAL_DATA?.STATE_REGION_META?.[stateCode]?.name || stateCode || "";
    }

    function getFoodDisplayName(food) {
        const lang = getLang();
        const local = lang !== "en" ? food?.local_names?.[lang] : null;
        return local ? `${local} (${food.name})` : (food?.name || t("data_unavailable"));
    }

    function loadFoodLookup() {
        const refFoods = window.NUTRISMART_FOODS_DATA?.VERIFIED_FOODS || [];
        allFoodsList = refFoods;
        foodsBySlug = new Map(refFoods.map(f => [f.slug, f]));
    }

    async function loadVerifiedPrices(stateCode = "") {
        const validStateCode = /^[A-Z]{2}$/.test(stateCode) ? stateCode : "";
        const cacheKey = `food-prices-${validStateCode || "national"}`;
        const cached = window.NutriSmartPublicCache?.read(cacheKey);

        function applyPriceRows(rows) {
            verifiedPricesBySlug = new Map();
            rows.forEach(row => {
                const slug = row.foods?.slug;
                const amount = Number(row.price_per_100g_inr);
                if (!slug || row.price_per_100g_inr === null || !Number.isFinite(amount) || amount < 0) return;
                const existing = verifiedPricesBySlug.get(slug);
                const isStateMatch = validStateCode && row.state_code === validStateCode;
                const isPreferredState = Boolean(isStateMatch);
                const hasNewerDate = existing
                    && String(row.collection_date || "") > String(existing.collection_date || "");
                if (!existing
                    || (isPreferredState && !existing.isStateMatch)
                    || (isPreferredState === existing.isStateMatch && hasNewerDate)) {
                    verifiedPricesBySlug.set(slug, {
                        price_per_100g_inr: amount,
                        price_type: row.price_type,
                        source_name: row.data_sources?.name || t("data_unavailable"),
                        collection_date: row.collection_date,
                        isStateMatch: isPreferredState
                    });
                }
            });
        }

        if (Array.isArray(cached?.data)) applyPriceRows(cached.data);
        if (cached?.fresh) return;
        if (priceRefreshPromise) return priceRefreshPromise;

        priceRefreshPromise = (async () => {
            const client = await window.NutriSmartAuth?.whenReady();
            if (!client) throw new Error("The food price database connection is unavailable.");

            const query = client
                .from("food_prices")
                .select("price_per_100g_inr, price_type, state_code, collection_date, foods(slug), data_sources(name)")
                .eq("is_active", true)
                .eq("verification_status", "verified")
                .order("collection_date", { ascending: false });
            const filteredQuery = validStateCode
                ? query.or(`state_code.eq.${validStateCode},state_code.is.null`)
                : query.is("state_code", null);
            const { data, error } = await filteredQuery;
            if (error) throw new Error(error.message);
            if (!Array.isArray(data)) throw new Error("The food price database returned an invalid response.");

            window.NutriSmartPublicCache?.write(cacheKey, data);
            applyPriceRows(data);
            window.NutriSmartDataStatus?.clear("meal-data-status");
        })().catch(error => {
            console.warn("Verified price lookup failed:", error);
            window.NutriSmartDataStatus?.render(
                "meal-data-status",
                t("data_refresh_failed"),
                async () => {
                    await loadVerifiedPrices(stateCode);
                    if (currentPlan) {
                        recomputePlanSummaries(currentPlan);
                        renderPlanResults();
                    }
                }
            );
        }).finally(() => {
            priceRefreshPromise = null;
        });

        return priceRefreshPromise;
    }

    function isDietCompatible(foodOrTemplateDiets, preference) {
        if (Array.isArray(foodOrTemplateDiets)) {
            return foodOrTemplateDiets.includes(preference);
        }
        const foodDiet = foodOrTemplateDiets;
        if (preference === "vegan") return foodDiet === "vegan";
        if (preference === "vegetarian") return foodDiet === "vegan" || foodDiet === "vegetarian";
        if (preference === "eggetarian") return foodDiet !== "non-vegetarian";
        return true; // non-vegetarian allows all
    }

    function parseAvoidList(raw) {
        return String(raw || "")
            .split(",")
            .map(s => s.trim().toLowerCase())
            .filter(Boolean);
    }

    function itemMatchesAvoid(foodSlug, avoidTerms) {
        if (!avoidTerms.length) return false;
        const food = foodsBySlug.get(foodSlug);
        if (!food) return false;
        const hay = `${food.name} ${food.slug} ${food.description || ""} ${Object.values(food.local_names || {}).join(" ")}`.toLowerCase();
        return avoidTerms.some(term => hay.includes(term));
    }

    function templateMatchesAvoid(tpl, avoidTerms) {
        if (!avoidTerms.length) return false;
        const tplHay = `${tpl.name} ${(tpl.ingredients || []).join(" ")}`.toLowerCase();
        if (avoidTerms.some(term => tplHay.includes(term))) return true;
        return (tpl.items || []).some(it => itemMatchesAvoid(it.foodSlug, avoidTerms));
    }

    function scoreTemplate(tpl, preferenceRegion, foodStyle) {
        let score = 0;
        if (preferenceRegion && (tpl.regions || []).includes(preferenceRegion)) {
            score += 4;
        } else if ((tpl.regions || []).includes("Pan-India")) {
            score += 1;
        }
        if (foodStyle === "high-protein") {
            let protein = 0;
            let allProteinVerified = true;
            (tpl.items || []).forEach(it => {
                const value = foodsBySlug.get(it.foodSlug)?.nutrients?.protein_g;
                if (typeof value !== "number" || !Number.isFinite(value)) {
                    allProteinVerified = false;
                    return;
                }
                protein += value * it.quantity_g / 100;
            });
            if (allProteinVerified) score += protein / 5;
        } else if (foodStyle === "millet-rich") {
            const hasMillet = (tpl.items || []).some(it =>
                ["ragi-finger-millet", "bajra-pearl-millet", "jowar-sorghum", "foxtail-millet"].includes(it.foodSlug)
            );
            if (hasMillet) score += 6;
        } else if (foodStyle && foodStyle !== "balanced" && (tpl.regions || []).includes(foodStyle)) {
            score += 5;
        }
        if (tpl.budgetTier === "low") score += 1.5;
        return score;
    }

    function getEligibleTemplates(slot, inputs) {
        const templates = window.NUTRISMART_MEAL_TEMPLATES?.[slot] || [];
        const avoidTerms = parseAvoidList(inputs.avoid);

        let eligible = templates.filter(tpl =>
            isDietCompatible(tpl.diets, inputs.preference) && !templateMatchesAvoid(tpl, avoidTerms)
        );

        if (!eligible.length && avoidTerms.length) {
            eligible = templates.filter(tpl =>
                isDietCompatible(tpl.diets, inputs.preference)
                && !(tpl.ingredients || []).some(ingredient =>
                    avoidTerms.some(term => ingredient.toLowerCase().includes(term))
                )
                && (tpl.items || []).every(item => !itemMatchesAvoid(item.foodSlug, avoidTerms))
            );
        }

        return [...eligible].sort((a, b) =>
            scoreTemplate(b, inputs.targetRegion, inputs.foodStyle) - scoreTemplate(a, inputs.targetRegion, inputs.foodStyle)
        );
    }

    function computeItemDetails(foodSlug, quantityPerPersonG, people, customLabel = "") {
        const food = foodsBySlug.get(foodSlug);
        const totalG = Number((quantityPerPersonG * people).toFixed(1));
        const factor = totalG / 100;

        const nutrients = {};
        const meta = window.NUTRISMART_FOODS_DATA?.NUTRIENT_META || [];
        meta.forEach(m => {
            const base = food?.nutrients?.[m.code];
            nutrients[m.code] = (base === null || base === undefined) ? null : Number((Number(base) * factor).toFixed(2));
        });

        const priceInfo = verifiedPricesBySlug.get(foodSlug) || null;
        const estimatedCost = priceInfo
            ? Number((priceInfo.price_per_100g_inr * factor).toFixed(2))
            : null;

        return {
            foodSlug,
            name: food ? food.name : foodSlug,
            categorySlug: food?.category_slug || "",
            dietaryType: food?.dietary_type || "vegetarian",
            quantityPerPersonG,
            totalQuantityG: totalG,
            portionLabel: people > 1
                ? `${totalG} g (${quantityPerPersonG} g × ${people})`
                : (customLabel || `${quantityPerPersonG} g`),
            sourceCode: food?.source_code || "ICMR_NIN_IFCT_2017",
            nutrients,
            price: priceInfo ? {
                amountInr: estimatedCost,
                priceType: priceInfo.price_type,
                sourceName: priceInfo.source_name,
                collectionDate: priceInfo.collection_date
            } : null
        };
    }

    function buildMealInstance(slot, tpl, people) {
        return {
            slot,
            templateId: tpl.id,
            name: tpl.name,
            regions: tpl.regions || [],
            ingredients: tpl.ingredients || [],
            prep: tpl.prep || "",
            items: (tpl.items || []).map(it => computeItemDetails(it.foodSlug, it.quantity_g, people, it.label))
        };
    }

    function summarizeNutrients(items) {
        const keys = ["energy_kcal", "protein_g", "carbs_g", "fat_g", "fiber_g", "calcium_mg", "iron_mg", "vit_c_mg", "folate_mcg", "zinc_mg"];
        const totals = {};
        const partialFlags = {};

        keys.forEach(k => {
            let sum = 0;
            let count = 0;
            let missing = 0;
            items.forEach(item => {
                const v = item.nutrients?.[k];
                if (v === null || v === undefined) {
                    missing += 1;
                } else {
                    sum += Number(v);
                    count += 1;
                }
            });
            totals[k] = count > 0 ? Number(sum.toFixed(1)) : null;
            partialFlags[k] = missing > 0;
        });

        let costSum = 0;
        let pricedCount = 0;
        let unpricedCount = 0;
        items.forEach(item => {
            if (item.price && Number.isFinite(item.price.amountInr)) {
                costSum += item.price.amountInr;
                pricedCount += 1;
            } else {
                unpricedCount += 1;
            }
        });

        return {
            totals,
            partialFlags,
            totalVerifiedCostInr: pricedCount > 0 ? Number(costSum.toFixed(2)) : null,
            pricedCount,
            unpricedCount
        };
    }

    function computeShoppingList(days) {
        const bySlug = new Map();
        days.forEach(day => {
            SLOTS.forEach(slot => {
                const meal = day.meals[slot];
                (meal?.items || []).forEach(item => {
                    const prev = bySlug.get(item.foodSlug);
                    if (prev) {
                        prev.totalQuantityG = Number((prev.totalQuantityG + item.totalQuantityG).toFixed(1));
                        if (item.price && prev.estimatedCostInr !== null) {
                            prev.estimatedCostInr = Number((prev.estimatedCostInr + item.price.amountInr).toFixed(2));
                        } else {
                            prev.estimatedCostInr = null;
                        }
                    } else {
                        bySlug.set(item.foodSlug, {
                            foodSlug: item.foodSlug,
                            name: item.name,
                            totalQuantityG: item.totalQuantityG,
                            estimatedCostInr: item.price ? item.price.amountInr : null,
                            priceType: item.price?.priceType || null
                        });
                    }
                });
            });
        });
        return [...bySlug.values()];
    }

    function recomputePlanSummaries(plan) {
        plan.days.forEach(day => {
            const dayItems = SLOTS.flatMap(slot => day.meals[slot]?.items || []);
            day.summary = summarizeNutrients(dayItems);
        });
        const allItems = plan.days.flatMap(d => SLOTS.flatMap(slot => d.meals[slot]?.items || []));
        plan.overallSummary = summarizeNutrients(allItems);
        plan.shoppingList = computeShoppingList(plan.days);
    }

    function buildDeterministicDays(inputs) {
        const days = [];
        const usedBySlot = { breakfast: new Set(), lunch: new Set(), evening_snack: new Set(), dinner: new Set() };

        for (let d = 1; d <= inputs.duration; d++) {
            const meals = {};
            SLOTS.forEach(slot => {
                const pool = getEligibleTemplates(slot, inputs);
                let chosen = pool.find(tpl => !usedBySlot[slot].has(tpl.id));
                if (!chosen) {
                    usedBySlot[slot].clear();
                    chosen = pool[(d - 1) % pool.length];
                }
                if (chosen) {
                    usedBySlot[slot].add(chosen.id);
                    meals[slot] = buildMealInstance(slot, chosen, inputs.people);
                }
            });
            days.push({ day: d, meals });
        }
        return days;
    }

    async function tryAiMealSelection(inputs) {
        const apiBase = (window.NUTRISMART_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
        if (!apiBase || window.NUTRISMART_CONFIG?.SERVICES?.GEMINI === false) {
            return null;
        }

        const candidates = {};
        SLOTS.forEach(slot => {
            candidates[slot] = getEligibleTemplates(slot, inputs).map(tpl => ({
                id: tpl.id,
                name: tpl.name,
                regions: tpl.regions,
                budgetTier: tpl.budgetTier
            }));
        });

        try {
            const request = window.NutriSmartFetch || fetch;
            const res = await request(`${apiBase}/meal-plans/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    budget: inputs.budget,
                    people: inputs.people,
                    preference: inputs.preference,
                    foodStyle: inputs.foodStyle,
                    stateCode: inputs.stateCode,
                    region: inputs.targetRegion,
                    allergies: inputs.avoid,
                    duration: inputs.duration,
                    language: getLang(),
                    candidates
                })
            });
            if (!res.ok) return null;
            const data = await res.json();
            if (!data?.success || !Array.isArray(data?.selection?.days)) return null;
            return data.selection;
        } catch {
            return null;
        }
    }

    async function generateMealPlan(inputs) {
        const [, aiSelection] = await Promise.all([
            loadVerifiedPrices(inputs.stateCode),
            tryAiMealSelection(inputs)
        ]);
        let days = [];
        let generationMode = "deterministic";
        let aiTip = "";

        if (aiSelection) {
            const usedCheck = { breakfast: new Set(), lunch: new Set(), evening_snack: new Set(), dinner: new Set() };
            const allTemplatesBySlot = {};
            SLOTS.forEach(slot => {
                allTemplatesBySlot[slot] = new Map(getEligibleTemplates(slot, inputs).map(t => [t.id, t]));
            });

            days = aiSelection.days.map((aiDay, idx) => {
                const meals = {};
                SLOTS.forEach(slot => {
                    const pool = getEligibleTemplates(slot, inputs);
                    let tpl = allTemplatesBySlot[slot].get(aiDay[slot]);
                    if (!tpl) {
                        tpl = pool.find(x => !usedCheck[slot].has(x.id)) || pool[idx % pool.length];
                    }
                    usedCheck[slot].add(tpl.id);
                    meals[slot] = buildMealInstance(slot, tpl, inputs.people);
                });
                return { day: idx + 1, meals };
            });
            generationMode = "ai";
            aiTip = typeof aiSelection.tip === "string" ? aiSelection.tip : "";
        } else {
            days = buildDeterministicDays(inputs);
        }

        const perPersonBudget = inputs.budget / inputs.people;
        const budgetWarning = perPersonBudget < MIN_PRACTICAL_DAILY_BUDGET_PER_PERSON
            ? t("mp_low_budget_warn")
                .replace("{perPerson}", perPersonBudget.toFixed(0))
                .replace("{min}", String(MIN_PRACTICAL_DAILY_BUDGET_PER_PERSON))
            : "";

        const plan = {
            id: null,
            title: `${inputs.duration}-Day ${inputs.targetRegion || "Indian"} ${inputs.preference} Plan`,
            inputs,
            generationMode,
            aiTip,
            budgetWarning,
            createdAt: new Date().toISOString(),
            days
        };

        recomputePlanSummaries(plan);
        currentPlan = plan;
        activeDayTab = 1;
        renderPlanResults();
    }

    function regenerateSlot(dayNumber, slot) {
        if (!currentPlan) return;
        const day = currentPlan.days.find(d => d.day === dayNumber);
        if (!day) return;

        const pool = getEligibleTemplates(slot, currentPlan.inputs);
        if (pool.length <= 1) {
            notify(t("mp_no_alt_meal"));
            return;
        }

        const currentId = day.meals[slot]?.templateId;
        const otherDayIds = new Set(
            currentPlan.days.filter(d => d.day !== dayNumber).map(d => d.meals[slot]?.templateId)
        );
        const nextTpl = pool.find(tpl => tpl.id !== currentId && !otherDayIds.has(tpl.id))
            || pool.find(tpl => tpl.id !== currentId)
            || pool[0];

        day.meals[slot] = buildMealInstance(slot, nextTpl, currentPlan.inputs.people);
        recomputePlanSummaries(currentPlan);
        renderPlanResults();
        notify(t("mp_meal_regenerated"));
    }

    function replaceFoodItem(dayNumber, slot, itemIndex, newFoodSlug) {
        if (!currentPlan || !newFoodSlug) return;
        const day = currentPlan.days.find(d => d.day === dayNumber);
        const meal = day?.meals?.[slot];
        const oldItem = meal?.items?.[itemIndex];
        if (!oldItem || oldItem.foodSlug === newFoodSlug) return;

        const newItem = computeItemDetails(newFoodSlug, oldItem.quantityPerPersonG, currentPlan.inputs.people);
        meal.items[itemIndex] = newItem;
        recomputePlanSummaries(currentPlan);
        renderPlanResults();
        notify(t("mp_food_replaced"));
    }

    function fmtNum(val, unit) {
        if (val === null || val === undefined || Number.isNaN(Number(val))) {
            return t("data_unavailable");
        }
        return `${Number(val).toFixed(1).replace(/\.0$/, "")} ${unit}`;
    }

    function renderPlanResults() {
        const output = document.getElementById("meal-plan-results");
        if (!output) return;
        output.innerHTML = "";

        if (!currentPlan) return;

        // Mode & Budget notices
        const modeNote = document.createElement("div");
        modeNote.className = "disclaimer-banner";
        modeNote.textContent = currentPlan.generationMode === "ai"
            ? `${t("mp_mode_ai")}${currentPlan.aiTip ? ` — ${currentPlan.aiTip}` : ""}`
            : t("mp_mode_verified");
        output.appendChild(modeNote);

        if (currentPlan.budgetWarning) {
            const warn = document.createElement("div");
            warn.className = "error-message";
            warn.textContent = currentPlan.budgetWarning;
            output.appendChild(warn);
        }

        // Price data availability notice when verified prices aren't seeded
        const hasAnyVerifiedPrices = currentPlan.overallSummary.pricedCount > 0;
        if (!hasAnyVerifiedPrices) {
            const priceNote = document.createElement("div");
            priceNote.className = "disclaimer-banner";
            priceNote.textContent = t("mp_price_notice");
            output.appendChild(priceNote);
        }

        // Save Plan & Day Tabs Bar
        const topControls = document.createElement("div");
        topControls.className = "foods-toolbar";

        const dayTabs = document.createElement("div");
        dayTabs.className = "pill-tabs";

        currentPlan.days.forEach(d => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `pill-tab${activeDayTab === d.day ? " active" : ""}`;
            btn.textContent = `${t("mp_day")} ${d.day}`;
            btn.addEventListener("click", () => {
                activeDayTab = d.day;
                renderPlanResults();
            });
            dayTabs.appendChild(btn);
        });

        const shopTab = document.createElement("button");
        shopTab.type = "button";
        shopTab.className = `pill-tab${activeDayTab === "shopping" ? " active" : ""}`;
        shopTab.textContent = t("mp_shopping_list");
        shopTab.addEventListener("click", () => {
            activeDayTab = "shopping";
            renderPlanResults();
        });
        dayTabs.appendChild(shopTab);

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "primary-btn";
        saveBtn.textContent = t("mp_save_plan");
        saveBtn.addEventListener("click", saveCurrentPlanToSupabase);

        topControls.append(dayTabs, saveBtn);
        output.appendChild(topControls);

        if (activeDayTab === "shopping") {
            renderShoppingListView(output);
            return;
        }

        const day = currentPlan.days.find(d => d.day === activeDayTab) || currentPlan.days[0];
        if (!day) return;

        // Daily Summary Card
        renderDailySummaryCard(output, day);

        // Meal Slot Cards
        const slotLabels = {
            breakfast: t("diary_breakfast"),
            lunch: t("diary_lunch"),
            evening_snack: t("mp_evening_snack"),
            dinner: t("diary_dinner")
        };

        const avoidTerms = parseAvoidList(currentPlan.inputs.avoid);
        const compatibleFoods = allFoodsList.filter(f =>
            isDietCompatible(f.dietary_type, currentPlan.inputs.preference) && !itemMatchesAvoid(f.slug, avoidTerms)
        );

        SLOTS.forEach(slot => {
            const meal = day.meals[slot];
            if (!meal) return;

            const card = document.createElement("article");
            card.className = "card meal-slot-card";

            const header = document.createElement("div");
            header.className = "food-detail-header";

            const titleWrap = document.createElement("div");
            const badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = slotLabels[slot] || slot;

            const h3 = document.createElement("h3");
            h3.textContent = meal.name;

            titleWrap.append(badge, h3);

            const regenBtn = document.createElement("button");
            regenBtn.type = "button";
            regenBtn.className = "secondary-btn";
            regenBtn.textContent = t("mp_regen_meal");
            regenBtn.addEventListener("click", () => regenerateSlot(day.day, slot));

            header.append(titleWrap, regenBtn);
            card.appendChild(header);

            if (meal.ingredients?.length) {
                const ingP = document.createElement("p");
                ingP.textContent = `${t("mp_ingredients")}: ${meal.ingredients.join(", ")}`;
                card.appendChild(ingP);
            }

            if (meal.prep) {
                const prepP = document.createElement("p");
                prepP.textContent = `${t("mp_prep")}: ${meal.prep}`;
                card.appendChild(prepP);
            }

            // Items table
            const tableWrap = document.createElement("div");
            tableWrap.className = "table-wrapper";

            const table = document.createElement("table");
            const thead = document.createElement("thead");
            const hRow = document.createElement("tr");
            [
                t("diary_food"),
                t("foods_serving"),
                t("nut_energy_kcal"),
                t("nut_protein_g"),
                t("nut_carbs_g"),
                t("nut_fat_g"),
                t("nut_fiber_g"),
                t("mp_price_col"),
                t("mp_replace_col")
            ].forEach(col => {
                const th = document.createElement("th");
                th.textContent = col;
                hRow.appendChild(th);
            });
            thead.appendChild(hRow);
            table.appendChild(thead);

            const tbody = document.createElement("tbody");
            meal.items.forEach((item, idx) => {
                const tr = document.createElement("tr");
                const foodObj = foodsBySlug.get(item.foodSlug);

                const tdName = document.createElement("td");
                const link = document.createElement("a");
                link.href = `food-detail.html?food=${encodeURIComponent(item.foodSlug)}`;
                link.textContent = getFoodDisplayName(foodObj || { name: item.name });
                tdName.appendChild(link);

                const tdPortion = document.createElement("td");
                tdPortion.textContent = item.portionLabel;

                const tdKcal = document.createElement("td");
                tdKcal.textContent = fmtNum(item.nutrients.energy_kcal, "kcal");

                const tdProt = document.createElement("td");
                tdProt.textContent = fmtNum(item.nutrients.protein_g, "g");

                const tdCarbs = document.createElement("td");
                tdCarbs.textContent = fmtNum(item.nutrients.carbs_g, "g");

                const tdFat = document.createElement("td");
                tdFat.textContent = fmtNum(item.nutrients.fat_g, "g");

                const tdFiber = document.createElement("td");
                tdFiber.textContent = fmtNum(item.nutrients.fiber_g, "g");

                const tdPrice = document.createElement("td");
                if (item.price) {
                    tdPrice.textContent = `₹${item.price.amountInr.toFixed(2)} (${item.price.priceType})`;
                } else {
                    tdPrice.textContent = t("mp_price_unavailable");
                    tdPrice.className = "badge-unavailable";
                }

                const tdReplace = document.createElement("td");
                const sel = document.createElement("select");
                sel.setAttribute("aria-label", `Replace ${item.name}`);
                compatibleFoods.forEach(cf => {
                    const opt = document.createElement("option");
                    opt.value = cf.slug;
                    opt.textContent = cf.name;
                    if (cf.slug === item.foodSlug) opt.selected = true;
                    sel.appendChild(opt);
                });
                sel.addEventListener("change", () => replaceFoodItem(day.day, slot, idx, sel.value));
                tdReplace.appendChild(sel);

                tr.append(tdName, tdPortion, tdKcal, tdProt, tdCarbs, tdFat, tdFiber, tdPrice, tdReplace);
                tbody.appendChild(tr);
            });

            table.appendChild(tbody);
            tableWrap.appendChild(table);
            card.appendChild(tableWrap);

            // Meal-level nutrition & source summary
            const mealSum = summarizeNutrients(meal.items);
            const mealFooter = document.createElement("p");
            mealFooter.className = "meal-slot-summary";
            mealFooter.textContent = `${t("mp_meal_totals")}: ${fmtNum(mealSum.totals.energy_kcal, "kcal")} • ${t("nut_protein_g")}: ${fmtNum(mealSum.totals.protein_g, "g")} • ${t("nut_fiber_g")}: ${fmtNum(mealSum.totals.fiber_g, "g")} • ${t("nut_calcium_mg")}: ${fmtNum(mealSum.totals.calcium_mg, "mg")} • ${t("nut_iron_mg")}: ${fmtNum(mealSum.totals.iron_mg, "mg")}`;
            card.appendChild(mealFooter);

            output.appendChild(card);
        });
    }

    function renderDailySummaryCard(parent, day) {
        const card = document.createElement("div");
        card.className = "card meal-summary-card";

        const h3 = document.createElement("h3");
        h3.textContent = `${t("mp_daily_summary")} — ${t("mp_day")} ${day.day} (${currentPlan.inputs.people} ${t("mp_people_unit")})`;
        card.appendChild(h3);

        const s = day.summary;
        const grid = document.createElement("div");
        grid.className = "food-macros-mini meal-summary-grid";

        const metrics = [
            { label: t("nut_energy_kcal"), val: fmtNum(s.totals.energy_kcal, "kcal") },
            { label: t("nut_protein_g"), val: fmtNum(s.totals.protein_g, "g") },
            { label: t("nut_carbs_g"), val: fmtNum(s.totals.carbs_g, "g") },
            { label: t("nut_fat_g"), val: fmtNum(s.totals.fat_g, "g") },
            { label: t("nut_fiber_g"), val: fmtNum(s.totals.fiber_g, "g") },
            { label: t("nut_calcium_mg"), val: fmtNum(s.totals.calcium_mg, "mg") + (s.partialFlags.calcium_mg ? " *" : "") },
            { label: t("nut_iron_mg"), val: fmtNum(s.totals.iron_mg, "mg") + (s.partialFlags.iron_mg ? " *" : "") },
            { label: t("nut_vit_c_mg"), val: fmtNum(s.totals.vit_c_mg, "mg") + (s.partialFlags.vit_c_mg ? " *" : "") },
            { label: t("nut_folate_mcg"), val: fmtNum(s.totals.folate_mcg, "mcg") + (s.partialFlags.folate_mcg ? " *" : "") },
            { label: t("nut_zinc_mg"), val: fmtNum(s.totals.zinc_mg, "mg") + (s.partialFlags.zinc_mg ? " *" : "") }
        ];

        metrics.forEach(m => {
            const cell = document.createElement("div");
            const sp = document.createElement("span");
            sp.textContent = m.label;
            const st = document.createElement("strong");
            st.textContent = m.val;
            cell.append(sp, st);
            grid.appendChild(cell);
        });
        card.appendChild(grid);

        const costRow = document.createElement("div");
        costRow.className = "foods-toolbar";
        const costText = document.createElement("p");

        if (s.totalVerifiedCostInr !== null && s.unpricedCount === 0) {
            const remaining = Number((currentPlan.inputs.budget - s.totalVerifiedCostInr).toFixed(2));
            costText.textContent = `${t("mp_total_cost")}: ₹${s.totalVerifiedCostInr.toFixed(2)} | ${t("mp_remaining_budget")}: ₹${remaining.toFixed(2)}`;
        } else if (s.totalVerifiedCostInr !== null) {
            costText.textContent = `${t("mp_partial_cost")}: ₹${s.totalVerifiedCostInr.toFixed(2)} (${s.unpricedCount} items: ${t("mp_price_unavailable")}) | ${t("mp_budget_entered")}: ₹${currentPlan.inputs.budget}`;
        } else {
            costText.textContent = `${t("mp_total_cost")}: ${t("mp_price_unavailable")} | ${t("mp_budget_entered")}: ₹${currentPlan.inputs.budget}`;
        }
        costRow.appendChild(costText);
        card.appendChild(costRow);

        const footnote = document.createElement("small");
        footnote.textContent = t("mp_partial_note");
        card.appendChild(footnote);

        parent.appendChild(card);
    }

    function renderShoppingListView(parent) {
        const card = document.createElement("div");
        card.className = "card";

        const h3 = document.createElement("h3");
        h3.textContent = `${t("mp_shopping_list")} (${currentPlan.inputs.duration} ${t("mp_day_unit")})`;
        card.appendChild(h3);

        const wrap = document.createElement("div");
        wrap.className = "table-wrapper";
        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const hRow = document.createElement("tr");
        [t("diary_food"), t("mp_total_qty"), t("mp_price_col")].forEach(col => {
            const th = document.createElement("th");
            th.textContent = col;
            hRow.appendChild(th);
        });
        thead.appendChild(hRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        currentPlan.shoppingList.forEach(item => {
            const tr = document.createElement("tr");
            const tdName = document.createElement("td");
            const foodObj = foodsBySlug.get(item.foodSlug);
            tdName.textContent = getFoodDisplayName(foodObj || { name: item.name });

            const tdQty = document.createElement("td");
            tdQty.textContent = item.totalQuantityG >= 1000
                ? `${(item.totalQuantityG / 1000).toFixed(2)} kg (${item.totalQuantityG} g)`
                : `${item.totalQuantityG} g`;

            const tdPrice = document.createElement("td");
            if (item.estimatedCostInr !== null) {
                tdPrice.textContent = `₹${item.estimatedCostInr.toFixed(2)} (${item.priceType})`;
            } else {
                tdPrice.textContent = t("mp_price_unavailable");
                tdPrice.className = "badge-unavailable";
            }

            tr.append(tdName, tdQty, tdPrice);
            tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        wrap.appendChild(table);
        card.appendChild(wrap);
        parent.appendChild(card);
    }

    async function saveCurrentPlanToSupabase() {
        if (!currentPlan) return;
        if (!window.NutriSmartAuth?.requireAuth(t("mp_login_to_save"))) {
            return;
        }

        const client = window.NutriSmartAuth.getClient();
        const user = window.NutriSmartAuth.getUser();
        if (!client || !user) return;

        const payload = {
            user_id: user.id,
            title: currentPlan.title,
            duration_days: currentPlan.inputs.duration,
            daily_budget_inr: currentPlan.inputs.budget,
            people_count: currentPlan.inputs.people,
            state_code: currentPlan.inputs.stateCode || null,
            dietary_preference: currentPlan.inputs.preference,
            dietary_restrictions: parseAvoidList(currentPlan.inputs.avoid),
            language_code: getLang(),
            total_estimated_cost_inr: currentPlan.overallSummary.totalVerifiedCostInr,
            nutritional_summary: currentPlan.overallSummary,
            shopping_list: currentPlan.shoppingList,
            calculations_and_assumptions: {
                generationMode: currentPlan.generationMode,
                aiTip: currentPlan.aiTip,
                foodStyle: currentPlan.inputs.foodStyle,
                targetRegion: currentPlan.inputs.targetRegion,
                days_snapshot: currentPlan.days
            },
            unavailable_data_notes: currentPlan.overallSummary.unpricedCount > 0
                ? ["Verified market prices unavailable for unpriced items."]
                : []
        };

        const foodSlugs = [...new Set(currentPlan.days.flatMap(day =>
            SLOTS.flatMap(slot => (day.meals[slot]?.items || []).map(item => item.foodSlug))
        ))];
        let data;
        let error;
        try {
            ({ data, error } = await client.from("meal_plans").insert(payload).select("id").single());
        } catch (requestError) {
            console.error("Meal plan could not be saved:", requestError);
            notify(`${t("mp_save_err")}: ${requestError?.message || "The database request failed."}`);
            return;
        }

        if (error) {
            notify(`${t("mp_save_err")}: ${error.message}`);
            return;
        }

        let normalizedItemsSaved = true;
        try {
            const { data: dbFoods, error: foodError } = foodSlugs.length
                ? await client.from("foods").select("id, slug").in("slug", foodSlugs)
                : { data: [], error: null };
            if (foodError) throw foodError;
            if (foodSlugs.length && (!Array.isArray(dbFoods) || dbFoods.length !== foodSlugs.length)) {
                throw new Error("Some verified foods were not available for normalized plan storage.");
            }
            if (Array.isArray(dbFoods) && dbFoods.length > 0 && data?.id) {
                const dbMap = new Map(dbFoods.map(f => [f.slug, f.id]));
                const itemRows = [];
                currentPlan.days.forEach(day => {
                    SLOTS.forEach(slot => {
                        (day.meals[slot]?.items || []).forEach(it => {
                            const fid = dbMap.get(it.foodSlug);
                            if (fid) {
                                itemRows.push({
                                    meal_plan_id: data.id,
                                    day_number: day.day,
                                    meal_slot: slot,
                                    food_id: fid,
                                    quantity_g: it.totalQuantityG,
                                    serving_label: it.portionLabel,
                                    estimated_cost_inr: it.price ? it.price.amountInr : null,
                                    price_type_used: it.price ? it.price.priceType : null,
                                    nutrient_snapshot: it.nutrients
                                });
                            }
                        });
                    });
                });
                if (itemRows.length > 0) {
                    const { error: itemsError } = await client.from("meal_plan_items").insert(itemRows);
                    if (itemsError) throw itemsError;
                } else {
                    throw new Error("No normalized meal items were available to store.");
                }
            }
        } catch (err) {
            normalizedItemsSaved = false;
            console.error("Meal plan saved, but normalized meal items could not be stored:", err);
        }

        notify(normalizedItemsSaved
            ? t("mp_saved_ok")
            : `${t("mp_saved_ok")} Individual food rows could not be stored; the complete plan snapshot is still saved.`);
        await loadSavedPlans();
    }

    async function loadSavedPlans() {
        const container = document.getElementById("saved-meal-plans");
        if (!container) return;

        const client = window.NutriSmartAuth?.getClient();
        const user = window.NutriSmartAuth?.getUser();

        if (!client || !user) {
            const note = document.createElement("div");
            note.className = "disclaimer-banner";
            note.textContent = t("mp_saved_guest");
            container.replaceChildren(note);
            savedPlans = [];
            return;
        }

        if (savedPlansLoadPromise) return savedPlansLoadPromise;

        const userId = user.id;
        window.NutriSmartDataStatus?.render(
            "saved-meal-plans",
            t("saved_plans_loading"),
            null,
            true
        );

        savedPlansLoadPromise = (async () => {
            try {
                const { data, error } = await client
                    .from("meal_plans")
                    .select("id, title, duration_days, daily_budget_inr, people_count, state_code, dietary_preference, dietary_restrictions, calculations_and_assumptions, created_at")
                    .eq("user_id", userId)
                    .order("created_at", { ascending: false })
                    .limit(10);

                if (error) throw new Error(error.message);
                if (window.NutriSmartAuth?.getUser()?.id !== userId) return;

                savedPlans = data || [];
                container.replaceChildren();
            } catch (error) {
                console.warn("Saved meal plans could not be loaded:", error);
                if (window.NutriSmartAuth?.getUser()?.id === userId) {
                    window.NutriSmartDataStatus?.render(
                        "saved-meal-plans",
                        t("saved_plans_error"),
                        () => loadSavedPlans()
                    );
                }
                return;
            }

        const h3 = document.createElement("h3");
        h3.textContent = t("mp_saved_heading");
        container.appendChild(h3);

        if (!savedPlans.length) {
            const empty = document.createElement("p");
            empty.textContent = t("mp_saved_empty");
            container.appendChild(empty);
            return;
        }

        const list = document.createElement("div");
        list.className = "grid-2";

        savedPlans.forEach(row => {
            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h4");
            title.textContent = row.title;

            const meta = document.createElement("p");
            meta.textContent = `${row.duration_days}d • ₹${row.daily_budget_inr}/day • ${row.people_count} person(s) • ${row.dietary_preference}`;

            const actions = document.createElement("div");
            actions.className = "food-card-actions";

            const loadBtn = document.createElement("button");
            loadBtn.type = "button";
            loadBtn.className = "primary-btn";
            loadBtn.textContent = t("mp_load_saved");
            loadBtn.addEventListener("click", () => {
                const snap = row.calculations_and_assumptions?.days_snapshot;
                if (!Array.isArray(snap)) {
                    notify(t("data_unavailable"));
                    return;
                }
                currentPlan = {
                    id: row.id,
                    title: row.title,
                    inputs: {
                        budget: Number(row.daily_budget_inr),
                        people: Number(row.people_count),
                        preference: row.dietary_preference,
                        foodStyle: row.calculations_and_assumptions?.foodStyle || "balanced",
                        targetRegion: row.calculations_and_assumptions?.targetRegion || "",
                        stateCode: row.state_code || "",
                        avoid: (row.dietary_restrictions || []).join(", "),
                        duration: Number(row.duration_days)
                    },
                    generationMode: row.calculations_and_assumptions?.generationMode || "deterministic",
                    aiTip: row.calculations_and_assumptions?.aiTip || "",
                    budgetWarning: "",
                    createdAt: row.created_at,
                    days: snap
                };
                recomputePlanSummaries(currentPlan);
                activeDayTab = 1;
                renderPlanResults();
                document.getElementById("meal-plan-results")?.scrollIntoView({ behavior: "smooth" });
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "secondary-btn";
            delBtn.textContent = t("diary_delete");
            delBtn.addEventListener("click", async () => {
                try {
                    const { error: delErr } = await client.from("meal_plans").delete().eq("id", row.id).eq("user_id", user.id);
                    if (delErr) throw delErr;
                    notify(t("mp_deleted_ok"));
                    await loadSavedPlans();
                } catch (error) {
                    console.error("Saved meal plan could not be deleted:", error);
                    notify(`${t("mp_save_err")}: ${error?.message || "The saved plan could not be deleted."}`);
                }
            });

            actions.append(loadBtn, delBtn);
            card.append(title, meta, actions);
            list.appendChild(card);
        });

        container.appendChild(list);
        })();

        try {
            await savedPlansLoadPromise;
        } finally {
            savedPlansLoadPromise = null;
        }
    }

    function renderPlannerShell() {
        const container = document.getElementById("meal-planner-interface");
        if (!container) return;

        const savedLoc = getSavedLocation();
        const prof = window.NutriSmartAuth?.getProfile();
        const prefs = window.NutriSmartAuth?.getPreferences();

        const defaultState = prof?.state_code || savedLoc.stateCode || "";
        const defaultDiet = prefs?.dietary_type || "vegetarian";
        const defaultBudget = prefs?.default_daily_budget_inr || 120;
        const defaultPeople = prefs?.household_size || 1;
        const defaultAvoid = Array.isArray(prefs?.allergies) ? prefs.allergies.join(", ") : "";

        const states = window.INDIAN_STATES_AND_UTS || [];
        const stateOptionsHtml = [
            `<option value="">${t("loc_select_state")}</option>`,
            ...states.map(s => `<option value="${s.code}"${s.code === defaultState ? " selected" : ""}>${s.name}</option>`)
        ].join("");

        container.innerHTML = `
            <div id="meal-data-status" class="data-status-host" aria-live="polite"></div>
            <div class="card">
                <form id="meal-planner-form" class="meal-planner-grid-form">
                    <div class="grid-3">
                        <div class="form-field">
                            <label for="meal-budget">${t("mp_budget")}</label>
                            <input id="meal-budget" type="number" min="1" step="1" value="${defaultBudget}" required>
                        </div>

                        <div class="form-field">
                            <label for="meal-state">${t("mp_state_region")}</label>
                            <select id="meal-state">${stateOptionsHtml}</select>
                        </div>

                        <div class="form-field">
                            <label for="meal-diet">${t("mp_diet")}</label>
                            <select id="meal-diet">
                                <option value="vegetarian"${defaultDiet === "vegetarian" ? " selected" : ""}>${t("diet_vegetarian")}</option>
                                <option value="non-vegetarian"${defaultDiet === "non-vegetarian" ? " selected" : ""}>${t("diet_non_vegetarian")}</option>
                                <option value="vegan"${defaultDiet === "vegan" ? " selected" : ""}>${t("diet_vegan")}</option>
                                <option value="eggetarian"${defaultDiet === "eggetarian" ? " selected" : ""}>${t("diet_eggetarian")}</option>
                            </select>
                        </div>

                        <div class="form-field">
                            <label for="meal-style">${t("mp_food_pref")}</label>
                            <select id="meal-style">
                                <option value="balanced">${t("mp_style_balanced")}</option>
                                <option value="North">${t("reg_north")}</option>
                                <option value="South">${t("reg_south")}</option>
                                <option value="East">${t("reg_east")}</option>
                                <option value="West">${t("reg_west")}</option>
                                <option value="Central">${t("reg_central")}</option>
                                <option value="millet-rich">${t("mp_style_millet")}</option>
                                <option value="high-protein">${t("mp_style_protein")}</option>
                            </select>
                        </div>

                        <div class="form-field">
                            <label for="meal-duration">${t("mp_duration")}</label>
                            <select id="meal-duration">
                                <option value="1">${t("mp_one_day")}</option>
                                <option value="7">${t("mp_seven_days")}</option>
                            </select>
                        </div>

                        <div class="form-field">
                            <label for="meal-people">${t("mp_people")}</label>
                            <input id="meal-people" type="number" min="1" max="20" value="${defaultPeople}">
                        </div>
                    </div>

                    <div class="form-field">
                        <label for="meal-allergies">${t("mp_allergies")}</label>
                        <input id="meal-allergies" type="text" value="${defaultAvoid.replace(/"/g, "&quot;")}" placeholder="${t("mp_avoid_ph")}">
                    </div>

                    <div class="location-actions">
                        <button type="submit" id="meal-generate-btn" class="primary-btn">
                            ${t("mp_generate")}
                        </button>
                    </div>
                </form>
            </div>

            <div id="meal-plan-results"></div>
            <div id="saved-meal-plans" class="card"></div>
        `;

        document.getElementById("meal-planner-form")?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const budget = Number(document.getElementById("meal-budget")?.value);
            const people = Math.max(1, Number(document.getElementById("meal-people")?.value) || 1);
            const stateCode = document.getElementById("meal-state")?.value || "";
            const preference = document.getElementById("meal-diet")?.value || "vegetarian";
            const foodStyle = document.getElementById("meal-style")?.value || "balanced";
            const duration = Number(document.getElementById("meal-duration")?.value) === 7 ? 7 : 1;
            const avoid = document.getElementById("meal-allergies")?.value.trim() || "";

            if (!Number.isFinite(budget) || budget <= 0) {
                const out = document.getElementById("meal-plan-results");
                if (out) {
                    out.innerHTML = "";
                    const err = document.createElement("p");
                    err.className = "error-message";
                    err.textContent = t("mp_invalid");
                    out.appendChild(err);
                }
                return;
            }

            const targetRegion = foodStyle !== "balanced" && foodStyle !== "millet-rich" && foodStyle !== "high-protein"
                ? foodStyle
                : getRegionForState(stateCode);

            const btn = document.getElementById("meal-generate-btn");
            if (btn) btn.disabled = true;

            const out = document.getElementById("meal-plan-results");
            if (out) out.textContent = t("mp_preparing");

            await generateMealPlan({
                budget,
                people,
                stateCode,
                stateName: getStateName(stateCode),
                targetRegion,
                preference,
                foodStyle,
                duration,
                avoid
            });

            if (btn) btn.disabled = false;
        });
        document.getElementById("meal-planner-form")?.addEventListener("input", event => {
            event.currentTarget.dataset.userEdited = "true";
        }, { once: true });

        renderPlanResults();
        loadSavedPlans();
    }

    async function init() {
        if (!document.getElementById("meal-planner-interface")) return;
        loadFoodLookup();
        renderPlannerShell();

        window.addEventListener("nutrismart:authchange", event => {
            const form = document.getElementById("meal-planner-form");
            const profile = event.detail?.profile;
            const preferences = event.detail?.preferences;
            if (form && form.dataset.userEdited !== "true") {
                if (profile?.state_code) document.getElementById("meal-state").value = profile.state_code;
                if (preferences?.dietary_type) document.getElementById("meal-diet").value = preferences.dietary_type;
                if (preferences?.default_daily_budget_inr) {
                    document.getElementById("meal-budget").value = preferences.default_daily_budget_inr;
                }
                if (preferences?.household_size) document.getElementById("meal-people").value = preferences.household_size;
                if (Array.isArray(preferences?.allergies)) {
                    document.getElementById("meal-allergies").value = preferences.allergies.join(", ");
                }
            }
            loadSavedPlans();
        });
    }

    window.NutriSmartMealPlanner = {
        init,
        renderCurrentView: renderPlannerShell,
        generateMealPlan,
        regenerateSlot,
        replaceFoodItem,
        getCurrentPlan: () => currentPlan
    };
})();
