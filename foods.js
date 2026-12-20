/* ==========================================
   NUTRISMART INDIA — FEATURE 1: EXPLORE FOODS & FOOD DETAILS
   Reads verified data from Supabase first (when seeded),
   with verified local reference fallback (64 Indian foods).
   Never invents values; displays "Data unavailable" for null.
   ========================================== */

"use strict";

(function () {
    const GUEST_FAV_KEY = "nutrismart_guest_favourites";
    let allFoods = [];
    let dataSourceMode = "reference"; // 'supabase' | 'reference'
    let favoriteSlugs = new Set();
    let slugToDbId = new Map();
    let favOnly = false;
    let detailMode = "100g"; // '100g' | 'serving'
    let controlsBound = false;
    let favoritesLoadedForUserId;
    let foodsRefreshPromise = null;

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getLang() {
        return window.NutriSmartI18n?.getCurrentLanguage() || "en";
    }

    const CAT_KEY_MAP = {
        "cereals-millets": "cat_cereals_millets",
        "pulses-legumes": "cat_pulses_legumes",
        "vegetables": "cat_vegetables",
        "fruits": "cat_fruits",
        "dairy": "cat_dairy",
        "nuts-seeds": "cat_nuts_seeds",
        "meat-fish": "cat_meat_fish",
        "traditional-dishes": "cat_traditional_dishes"
    };

    const REGION_KEY_MAP = {
        "North": "reg_north",
        "South": "reg_south",
        "East": "reg_east",
        "West": "reg_west",
        "Central": "reg_central",
        "North-East": "reg_northeast"
    };

    const DIET_KEY_MAP = {
        "vegetarian": "diet_vegetarian",
        "vegan": "diet_vegan",
        "eggetarian": "diet_eggetarian",
        "non-vegetarian": "diet_non_vegetarian"
    };

    function getCategoryLabel(slug, fallback) {
        return CAT_KEY_MAP[slug] ? t(CAT_KEY_MAP[slug]) : (fallback || slug);
    }

    function getDietLabel(diet) {
        return DIET_KEY_MAP[diet] ? t(DIET_KEY_MAP[diet]) : diet;
    }

    function getRegionLabel(reg) {
        return REGION_KEY_MAP[reg] ? t(REGION_KEY_MAP[reg]) : reg;
    }

    function getLocalizedFoodTitle(food) {
        const lang = getLang();
        const local = lang !== "en" ? food.local_names?.[lang] : null;
        return local ? `${local} (${food.name})` : food.name;
    }

    function notify(msg) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg);
        }
    }

    function formatValue(val, unit = "") {
        if (val === null || val === undefined || Number.isNaN(Number(val))) {
            return t("data_unavailable");
        }
        const num = Number(val);
        const rounded = Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, "");
        return unit ? `${rounded} ${unit}` : rounded;
    }

    function getReferenceMeta() {
        return window.NUTRISMART_FOODS_DATA || {
            CATEGORY_LABELS: {},
            DATA_SOURCES: {},
            NUTRIENT_META: [],
            VERIFIED_FOODS: []
        };
    }

    function loadGuestFavourites() {
        try {
            const raw = localStorage.getItem(GUEST_FAV_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return new Set(Array.isArray(arr) ? arr : []);
        } catch {
            return new Set();
        }
    }

    function saveGuestFavourites(set) {
        try {
            localStorage.setItem(GUEST_FAV_KEY, JSON.stringify([...set]));
        } catch (err) {
            console.warn("Unable to save guest favourites:", err);
        }
    }

    async function loadFavourites() {
        const client = window.NutriSmartAuth?.getClient();
        const user = window.NutriSmartAuth?.getUser();

        if (!client || !user) {
            favoriteSlugs = loadGuestFavourites();
            favoritesLoadedForUserId = null;
            return;
        }
        if (favoritesLoadedForUserId === user.id) return;
        favoritesLoadedForUserId = user.id;

        try {
            const { data, error } = await client
                .from("food_favorites")
                .select("food_id, foods(slug)")
                .eq("user_id", user.id);

            if (!error && Array.isArray(data)) {
                favoriteSlugs = new Set(
                    data.map(row => row.foods?.slug).filter(Boolean)
                );
                return;
            }
            if (error) {
                favoritesLoadedForUserId = null;
                console.warn("Supabase favourites lookup failed:", error);
            }
        } catch (err) {
            favoritesLoadedForUserId = null;
            console.warn("Supabase favourites lookup skipped:", err);
        }

        favoriteSlugs = loadGuestFavourites();
    }

    async function toggleFavourite(food) {
        const slug = food.slug;
        const isFav = favoriteSlugs.has(slug);
        const client = window.NutriSmartAuth?.getClient();
        const user = window.NutriSmartAuth?.getUser();

        if (client && user && dataSourceMode === "supabase" && slugToDbId.has(slug)) {
            const foodId = slugToDbId.get(slug);
            try {
                if (isFav) {
                    const { error } = await client
                        .from("food_favorites")
                        .delete()
                        .eq("user_id", user.id)
                        .eq("food_id", foodId);
                    if (error) throw error;
                    favoriteSlugs.delete(slug);
                    notify(t("foods_fav_removed"));
                } else {
                    const { error } = await client
                        .from("food_favorites")
                        .insert({ user_id: user.id, food_id: foodId });
                    if (error) throw error;
                    favoriteSlugs.add(slug);
                    notify(t("foods_fav_added"));
                }
            } catch (error) {
                console.error("Supabase favourite could not be updated:", error);
                notify(error?.message || t("data_refresh_failed"));
                return;
            }
        } else {
            if (isFav) {
                favoriteSlugs.delete(slug);
                notify(t("foods_fav_removed"));
            } else {
                favoriteSlugs.add(slug);
                notify(t("foods_fav_added"));
            }
            saveGuestFavourites(favoriteSlugs);
        }

        renderCurrentView();
    }

    function useReferenceFoods() {
        const ref = getReferenceMeta();
        allFoods = (ref.VERIFIED_FOODS || []).map(food => ({
            ...food,
            category_name: ref.CATEGORY_LABELS[food.category_slug]?.name || food.category_slug
        }));
        slugToDbId.clear();
        dataSourceMode = "reference";
    }

    function mapSupabaseFoods(data) {
        const ref = getReferenceMeta();
        slugToDbId.clear();
        allFoods = data.map(row => {
            slugToDbId.set(row.slug, row.id);
            const nutrientMap = {};
            (row.food_nutrients || []).forEach(fn => {
                if (fn.nutrients?.code) {
                    nutrientMap[fn.nutrients.code] = fn.amount_per_100g === null
                        ? null
                        : Number(fn.amount_per_100g);
                }
            });
            return {
                id: row.id,
                slug: row.slug,
                name: row.name,
                local_names: row.local_names || {},
                category_slug: row.food_categories?.slug || "other",
                category_name: row.food_categories?.name || t("data_unavailable"),
                description: row.description || "",
                regions: Array.isArray(row.regions) ? row.regions : [],
                state_codes: Array.isArray(row.state_codes) ? row.state_codes : [],
                serving_size: row.serving_size ? Number(row.serving_size) : 100,
                serving_unit: row.serving_unit || "g",
                serving_label: row.serving_unit || `${row.serving_size || 100} g`,
                dietary_type: row.dietary_type || "vegetarian",
                source_code: row.data_sources?.code || "ICMR_NIN_IFCT_2017",
                source_meta: row.data_sources || null,
                source_food_code: row.source_food_code || "",
                last_verified_at: row.last_verified_at || "",
                nutrients: nutrientMap,
                category_icon: ref.CATEGORY_LABELS[row.food_categories?.slug]?.icon || "🥗"
            };
        });
        dataSourceMode = "supabase";
    }

    async function loadFoodsData() {
        const client = await window.NutriSmartAuth?.whenReady();
        if (!client) throw new Error("The food database connection is unavailable.");

        const { data, error } = await client
            .from("foods")
            .select(`
                id,
                slug,
                name,
                local_names,
                description,
                regions,
                state_codes,
                serving_size,
                serving_unit,
                dietary_type,
                source_food_code,
                last_verified_at,
                food_categories(slug, name),
                data_sources(code, name, publisher, publication_year, source_priority),
                food_nutrients(amount_per_100g, nutrients(code))
            `)
            .eq("is_published", true)
            .eq("verification_status", "verified")
            .order("name");

        if (error) throw new Error(error.message);
        if (!Array.isArray(data)) throw new Error("The food database returned an invalid response.");

        if (data.length) {
            mapSupabaseFoods(data);
            window.NutriSmartPublicCache?.write("foods", allFoods);
        } else {
            window.NutriSmartPublicCache?.write("foods", []);
        }
    }

    async function refreshFoodsData(force = false) {
        if (foodsRefreshPromise) return foodsRefreshPromise;
        const cached = window.NutriSmartPublicCache?.read("foods");
        if (!force && cached?.fresh) return;

        window.NutriSmartDataStatus?.render(
            "foods-data-status",
            t("data_refreshing"),
            null,
            true
        );

        foodsRefreshPromise = loadFoodsData()
            .then(() => {
                renderCurrentView();
                window.NutriSmartDataStatus?.clear("foods-data-status");
            })
            .catch(error => {
                console.warn("Supabase foods lookup failed; verified local data remains available:", error);
                window.NutriSmartDataStatus?.render(
                    "foods-data-status",
                    t("data_refresh_failed"),
                    () => refreshFoodsData(true)
                );
            })
            .finally(() => {
                foodsRefreshPromise = null;
            });

        return foodsRefreshPromise;
    }

    function getFilteredFoods() {
        const q = (document.getElementById("food-search")?.value || "").trim().toLowerCase();
        const cat = document.getElementById("food-category")?.value || "all";
        const reg = document.getElementById("food-region")?.value || "all";
        const st = document.getElementById("food-state")?.value || "all";
        const diet = document.getElementById("food-diet")?.value || "all";

        return allFoods.filter(food => {
            if (favOnly && !favoriteSlugs.has(food.slug)) return false;

            if (cat !== "all" && food.category_slug !== cat) return false;
            if (reg !== "all" && !(food.regions || []).includes(reg)) return false;
            if (st !== "all" && !(food.state_codes || []).includes(st)) return false;
            if (diet !== "all" && food.dietary_type !== diet) return false;

            if (q) {
                const localNamesText = Object.values(food.local_names || {}).join(" ").toLowerCase();
                const haystack = `${food.name} ${food.description} ${food.category_name} ${localNamesText}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }

    function renderFoodsList() {
        const container = document.getElementById("food-results");
        if (!container) return;

        const ref = getReferenceMeta();
        const lang = getLang();
        const filtered = getFilteredFoods();

        const countBadge = document.getElementById("foods-count-badge");
        if (countBadge) {
            countBadge.textContent = `${filtered.length} ${t("foods_showing")}`;
        }

        const sourceBadge = document.getElementById("foods-source-badge");
        if (sourceBadge) {
            sourceBadge.textContent = dataSourceMode === "supabase"
                ? t("foods_source_live")
                : `${t("foods_source_local")} (${allFoods.length})`;
        }

        container.innerHTML = "";

        if (!filtered.length) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = t("foods_no_results");
            container.appendChild(empty);
            return;
        }

        filtered.forEach(food => {
            const card = document.createElement("article");
            card.className = "food-card";

            const top = document.createElement("div");
            top.className = "food-card-top";

            const iconBadge = document.createElement("div");
            iconBadge.className = "food-visual-badge";
            iconBadge.textContent = food.category_icon || ref.CATEGORY_LABELS[food.category_slug]?.icon || "🥗";

            const isFav = favoriteSlugs.has(food.slug);
            const favBtn = document.createElement("button");
            favBtn.type = "button";
            favBtn.className = `fav-btn${isFav ? " active" : ""}`;
            favBtn.setAttribute("aria-label", `Toggle favourite for ${food.name}`);
            favBtn.setAttribute("aria-pressed", String(isFav));
            favBtn.textContent = isFav ? "♥" : "♡";
            favBtn.addEventListener("click", () => toggleFavourite(food));

            top.append(iconBadge, favBtn);

            const title = document.createElement("h3");
            title.textContent = getLocalizedFoodTitle(food);

            const localName = lang === "en" ? food.local_names?.hi : null;
            if (localName) {
                const sub = document.createElement("p");
                sub.textContent = localName;
                card.append(top, title, sub);
            } else {
                card.append(top, title);
            }

            const metaRow = document.createElement("div");
            metaRow.className = "food-meta-row";

            const catBadge = document.createElement("span");
            catBadge.className = "badge";
            catBadge.textContent = getCategoryLabel(food.category_slug, food.category_name);

            const dietBadge = document.createElement("span");
            dietBadge.className = "badge badge-accent";
            dietBadge.textContent = getDietLabel(food.dietary_type);

            const regionBadge = document.createElement("span");
            regionBadge.className = "badge";
            const regionText = (food.regions || []).length >= 5
                ? t("foods_all_regions")
                : ((food.regions || []).map(getRegionLabel).join(", ") || t("data_unavailable"));
            regionBadge.textContent = `${t("foods_regions")}: ${regionText}`;

            metaRow.append(catBadge, dietBadge, regionBadge);

            const desc = document.createElement("p");
            desc.textContent = food.description;

            const servingP = document.createElement("p");
            servingP.textContent = `${t("foods_serving")}: ${food.serving_label || t("data_unavailable")}`;

            const n = food.nutrients || {};
            const macros = document.createElement("div");
            macros.className = "food-macros-mini";

            [
                { label: t("foods_energy_100g"), val: formatValue(n.energy_kcal, "kcal") },
                { label: t("nut_protein_g"), val: formatValue(n.protein_g, "g") },
                { label: t("nut_carbs_g"), val: formatValue(n.carbs_g, "g") },
                { label: t("nut_fat_g"), val: formatValue(n.fat_g, "g") },
                { label: t("nut_fiber_g"), val: formatValue(n.fiber_g, "g") },
                { label: t("nut_calcium_mg"), val: formatValue(n.calcium_mg, "mg") },
                { label: t("nut_iron_mg"), val: formatValue(n.iron_mg, "mg") },
                { label: t("nut_vit_c_mg"), val: formatValue(n.vit_c_mg, "mg") }
            ].forEach(item => {
                const cell = document.createElement("div");
                const lbl = document.createElement("span");
                lbl.textContent = item.label;
                const val = document.createElement("strong");
                val.textContent = item.val;
                cell.append(lbl, val);
                macros.appendChild(cell);
            });

            const microSummary = document.createElement("p");
            microSummary.textContent = `${t("nut_folate_mcg")}: ${formatValue(n.folate_mcg, "mcg")} • ${t("nut_zinc_mg")}: ${formatValue(n.zinc_mg, "mg")}`;

            const src = document.createElement("p");
            const srcObj = food.source_meta || ref.DATA_SOURCES[food.source_code];
            src.textContent = `${t("foods_source_col")}: ${srcObj?.name || food.source_code}`;

            const actions = document.createElement("div");
            actions.className = "food-card-actions";

            const detailsLink = document.createElement("a");
            detailsLink.href = `food-detail.html?food=${encodeURIComponent(food.slug)}`;
            detailsLink.className = "primary-btn";
            detailsLink.textContent = t("btn_view_details");

            const compareLink = document.createElement("a");
            compareLink.href = `compare.html?add=${encodeURIComponent(food.slug)}`;
            compareLink.className = "secondary-btn";
            compareLink.textContent = t("btn_add_compare");

            actions.append(detailsLink, compareLink);
            card.append(metaRow, desc, servingP, macros, microSummary, src, actions);
            container.appendChild(card);
        });
    }

    function renderFoodDetail() {
        const container = document.getElementById("food-detail-interface");
        if (!container) return;

        const ref = getReferenceMeta();
        const params = new URLSearchParams(window.location.search);
        const slug = params.get("food") || localStorage.getItem("nutrismart_last_food") || "";
        const food = allFoods.find(f => f.slug === slug);

        container.innerHTML = "";

        if (!food) {
            const box = document.createElement("div");
            box.className = "empty-state";
            box.textContent = t("foods_not_found");
            container.appendChild(box);
            return;
        }

        const localizedTitle = getLocalizedFoodTitle(food);
        localStorage.setItem("nutrismart_last_food", food.slug);
        document.title = `${localizedTitle} | NutriSmart India`;
        const heading = document.getElementById("food-detail-heading");
        if (heading) heading.textContent = localizedTitle;

        const card = document.createElement("div");
        card.className = "card";

        // Top header row
        const header = document.createElement("div");
        header.className = "food-detail-header";

        const titleWrap = document.createElement("div");
        const icon = ref.CATEGORY_LABELS[food.category_slug]?.icon || "🥗";
        const h2 = document.createElement("h2");
        h2.textContent = `${icon} ${localizedTitle}`;

        const localPairs = Object.entries(food.local_names || {})
            .map(([k, v]) => `${k.toUpperCase()}: ${v}`)
            .join("  •  ");
        const localsP = document.createElement("p");
        localsP.textContent = localPairs || "";

        const badges = document.createElement("div");
        badges.className = "food-meta-row";
        const catB = document.createElement("span");
        catB.className = "badge";
        catB.textContent = getCategoryLabel(food.category_slug, food.category_name);
        const dietB = document.createElement("span");
        dietB.className = "badge badge-accent";
        dietB.textContent = getDietLabel(food.dietary_type);
        badges.append(catB, dietB);

        titleWrap.append(h2, localsP, badges);

        const actionWrap = document.createElement("div");
        actionWrap.className = "foods-toolbar-right";

        const isFav = favoriteSlugs.has(food.slug);
        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = `fav-btn${isFav ? " active" : ""}`;
        favBtn.textContent = isFav ? t("foods_fav_saved") : t("foods_fav_btn");
        favBtn.addEventListener("click", () => toggleFavourite(food));

        const cmpBtn = document.createElement("a");
        cmpBtn.href = `compare.html?add=${encodeURIComponent(food.slug)}`;
        cmpBtn.className = "secondary-btn";
        cmpBtn.textContent = t("btn_add_compare");

        actionWrap.append(favBtn, cmpBtn);
        header.append(titleWrap, actionWrap);

        const desc = document.createElement("p");
        desc.textContent = food.description;

        const infoGrid = document.createElement("div");
        infoGrid.className = "grid-3";

        const servingCard = document.createElement("div");
        servingCard.className = "food-macros-mini";
        servingCard.innerHTML = "";
        const sLbl = document.createElement("span");
        sLbl.textContent = t("foods_serving");
        const sVal = document.createElement("strong");
        sVal.textContent = food.serving_label || t("data_unavailable");
        servingCard.append(sLbl, sVal);

        const regCard = document.createElement("div");
        regCard.className = "food-macros-mini";
        const rLbl = document.createElement("span");
        rLbl.textContent = t("foods_regions");
        const rVal = document.createElement("strong");
        rVal.textContent = (food.regions || []).map(getRegionLabel).join(", ") || t("data_unavailable");
        regCard.append(rLbl, rVal);

        const stCard = document.createElement("div");
        stCard.className = "food-macros-mini";
        const stLbl = document.createElement("span");
        stLbl.textContent = t("foods_states");
        const stVal = document.createElement("strong");
        stVal.textContent = (food.state_codes || []).length >= 36
            ? t("foods_all_states_label")
            : ((food.state_codes || []).join(", ") || t("data_unavailable"));
        stCard.append(stLbl, stVal);

        infoGrid.append(servingCard, regCard, stCard);

        // Portion toggle (Per 100g vs Per Serving)
        const tabBar = document.createElement("div");
        tabBar.className = "food-detail-tabs";

        const tableHeading = document.createElement("h3");
        tableHeading.textContent = t("foods_nutrition_table");

        const pillGroup = document.createElement("div");
        pillGroup.className = "pill-tabs";

        const btn100 = document.createElement("button");
        btn100.type = "button";
        btn100.className = `pill-tab${detailMode === "100g" ? " active" : ""}`;
        btn100.textContent = t("foods_per_100g");
        btn100.addEventListener("click", () => {
            detailMode = "100g";
            renderFoodDetail();
        });

        const btnServ = document.createElement("button");
        btnServ.type = "button";
        btnServ.className = `pill-tab${detailMode === "serving" ? " active" : ""}`;
        btnServ.textContent = `${t("foods_per_serving")} (${food.serving_size || 100} g/ml)`;
        btnServ.addEventListener("click", () => {
            detailMode = "serving";
            renderFoodDetail();
        });

        pillGroup.append(btn100, btnServ);
        tabBar.append(tableHeading, pillGroup);

        // Nutrient Table inside responsive .table-wrapper
        const tableWrapper = document.createElement("div");
        tableWrapper.className = "table-wrapper";

        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        [
            t("foods_nutrient_col"),
            `${t("foods_value_col")} (${detailMode === "serving" ? `${food.serving_size || 100} g/ml` : "100 g"})`,
            t("foods_source_col")
        ].forEach(col => {
            const th = document.createElement("th");
            th.textContent = col;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        const factor = detailMode === "serving" ? ((food.serving_size || 100) / 100) : 1;
        const srcObj = food.source_meta || ref.DATA_SOURCES[food.source_code];
        const srcLabel = srcObj?.name || food.source_code;

        (ref.NUTRIENT_META || []).forEach(meta => {
            const rawVal = food.nutrients?.[meta.code];
            const scaledVal = (rawVal === null || rawVal === undefined)
                ? null
                : Number(rawVal) * factor;

            const tr = document.createElement("tr");
            const tdName = document.createElement("td");
            tdName.textContent = t(`nut_${meta.code}`) || meta.name;

            const tdVal = document.createElement("td");
            tdVal.textContent = formatValue(scaledVal, meta.unit);
            if (scaledVal === null) {
                tdVal.className = "badge-unavailable";
            }

            const tdSrc = document.createElement("td");
            tdSrc.textContent = srcLabel;

            tr.append(tdName, tdVal, tdSrc);
            tbody.appendChild(tr);
        });

        // Verified Price transparency row (never fabricated)
        const priceRow = document.createElement("tr");
        const pName = document.createElement("td");
        pName.textContent = t("foods_price_row");
        const pVal = document.createElement("td");
        pVal.textContent = t("data_unavailable");
        pVal.className = "badge-unavailable";
        const pSrc = document.createElement("td");
        pSrc.textContent = t("foods_price_src");
        priceRow.append(pName, pVal, pSrc);
        tbody.appendChild(priceRow);

        table.appendChild(tbody);
        tableWrapper.appendChild(table);

        // Source citation box
        const sourceBox = document.createElement("div");
        sourceBox.className = "source-box";
        const srcTitle = document.createElement("strong");
        srcTitle.textContent = `${t("foods_source_ref")}: `;
        const srcText = document.createElement("span");
        srcText.textContent = `${srcLabel} • ${srcObj?.publisher || ""} • Code: ${food.source_food_code || t("data_unavailable")} • ${t("foods_verified_date")}: ${food.last_verified_at || t("data_unavailable")}`;
        sourceBox.append(srcTitle, srcText);

        card.append(header, desc, infoGrid, tabBar, tableWrapper, sourceBox);
        container.appendChild(card);
    }

    function bindExploreControls() {
        if (controlsBound) return;
        controlsBound = true;

        ["food-search", "food-category", "food-region", "food-state", "food-diet"].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const evt = el.tagName === "INPUT" ? "input" : "change";
            el.addEventListener(evt, renderFoodsList);
        });

        const favToggle = document.getElementById("foods-fav-toggle");
        favToggle?.addEventListener("click", () => {
            favOnly = !favOnly;
            favToggle.classList.toggle("active", favOnly);
            favToggle.setAttribute("aria-pressed", String(favOnly));
            renderFoodsList();
        });

        document.getElementById("foods-reset-filters")?.addEventListener("click", () => {
            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.value = val;
            };
            setVal("food-search", "");
            setVal("food-category", "all");
            setVal("food-region", "all");
            setVal("food-state", "all");
            setVal("food-diet", "all");
            favOnly = false;
            if (favToggle) {
                favToggle.classList.remove("active");
                favToggle.setAttribute("aria-pressed", "false");
            }
            renderFoodsList();
        });
    }

    function renderCurrentView() {
        if (document.getElementById("food-results")) {
            renderFoodsList();
        }
        if (document.getElementById("food-detail-interface")) {
            renderFoodDetail();
        }
    }

    async function init() {
        if (!document.getElementById("food-results") && !document.getElementById("food-detail-interface")) {
            return;
        }

        bindExploreControls();
        useReferenceFoods();

        const cached = window.NutriSmartPublicCache?.read("foods");
        if (Array.isArray(cached?.data) && cached.data.length) {
            allFoods = cached.data;
            slugToDbId = new Map(allFoods.filter(food => food.id).map(food => [food.slug, food.id]));
            dataSourceMode = "supabase";
        }

        renderCurrentView();
        void loadFavourites().then(renderCurrentView);
        if (cached?.fresh) {
            window.NutriSmartDataStatus?.clear("foods-data-status");
        } else {
            void refreshFoodsData();
        }

        window.addEventListener("nutrismart:authchange", async () => {
            await loadFavourites();
            renderCurrentView();
        });
    }

    window.NutriSmartFoods = {
        init,
        renderCurrentView,
        getFoods: () => allFoods
    };
})();
