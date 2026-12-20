/* ==========================================
   NUTRISMART INDIA — FEATURE 6: SEASONAL & REGIONAL FOOD EXPLORER
   Covers all 28 States and 8 Union Territories.
   Connects to Phase 2 verified foods database & Location selection.
   Never invents availability, shops, or nutrition values.
   ========================================== */

"use strict";

(function () {
    const MONTHS = [
        "month_1", "month_2", "month_3", "month_4", "month_5", "month_6",
        "month_7", "month_8", "month_9", "month_10", "month_11", "month_12"
    ];

    let allSeasonal = [];
    let foodsBySlug = new Map();
    let dataSourceMode = "reference";
    let filters = {
        search: "",
        state: "all",
        region: "all",
        month: "all",
        season: "all",
        category: "all"
    };
    let selectedDetailSlug = null;
    let seasonalRefreshPromise = null;

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getLang() {
        return window.NutriSmartI18n?.getCurrentLanguage() || "en";
    }

    function getSavedLocation() {
        try {
            return JSON.parse(localStorage.getItem("nutrismart_location") || "{}") || {};
        } catch {
            return {};
        }
    }

    function loadFoodMap() {
        const list = window.NUTRISMART_FOODS_DATA?.VERIFIED_FOODS || [];
        foodsBySlug = new Map(list.map(f => [f.slug, f]));
    }

    function useReferenceSeasonal() {
        allSeasonal = window.NUTRISMART_SEASONAL_DATA?.SEASONAL_FOODS || [];
        dataSourceMode = "reference";
    }

    function mapSupabaseSeasonal(data) {
        allSeasonal = data.map(row => ({
            slug: row.slug,
            foodSlug: row.food_slug,
            name: row.name,
            seasonal_group: row.seasonal_group,
            season_label: row.season_label,
            months: Array.isArray(row.months) ? row.months : [],
            regions: Array.isArray(row.regions) ? row.regions : [],
            state_codes: Array.isArray(row.state_codes) ? row.state_codes : [],
            tradition: row.tradition,
            local_varieties: row.local_varieties || "",
            source_ref: row.source_ref
        }));
        dataSourceMode = "supabase";
    }

    async function loadSeasonalData() {
        const client = await window.NutriSmartAuth?.whenReady();
        if (!client) throw new Error("The seasonal foods database connection is unavailable.");

        const { data, error } = await client
            .from("seasonal_foods")
            .select("slug, food_slug, name, seasonal_group, season_label, months, regions, state_codes, tradition, local_varieties, source_ref")
            .eq("is_published", true);

        if (error) throw new Error(error.message);
        if (!Array.isArray(data)) throw new Error("The seasonal foods database returned an invalid response.");

        if (data.length) mapSupabaseSeasonal(data);
        window.NutriSmartPublicCache?.write("seasonal-foods", data.length ? allSeasonal : []);
    }

    async function refreshSeasonalData(force = false) {
        if (seasonalRefreshPromise) return seasonalRefreshPromise;
        const cached = window.NutriSmartPublicCache?.read("seasonal-foods");
        if (!force && cached?.fresh) return;

        window.NutriSmartDataStatus?.render(
            "discover-data-status",
            t("data_refreshing"),
            null,
            true
        );

        seasonalRefreshPromise = loadSeasonalData()
            .then(() => {
                renderExplorer();
                window.NutriSmartDataStatus?.clear("discover-data-status");
            })
            .catch(error => {
                console.warn("Supabase seasonal foods lookup failed; verified local data remains available:", error);
                window.NutriSmartDataStatus?.render(
                    "discover-data-status",
                    t("data_refresh_failed"),
                    () => refreshSeasonalData(true)
                );
            })
            .finally(() => {
                seasonalRefreshPromise = null;
            });

        return seasonalRefreshPromise;
    }

    function getFilteredItems() {
        const q = filters.search.trim().toLowerCase();
        return allSeasonal.filter(item => {
            if (filters.state !== "all" && !(item.state_codes || []).includes(filters.state)) {
                return false;
            }
            if (filters.region !== "all" && !(item.regions || []).includes(filters.region)) {
                return false;
            }
            if (filters.month !== "all") {
                const m = Number(filters.month);
                if (!(item.months || []).includes(m)) return false;
            }
            if (filters.season !== "all") {
                const months = item.months || [];
                const summer = months.some(month => [3, 4, 5, 6].includes(month));
                const monsoon = months.some(month => [7, 8, 9, 10].includes(month));
                const winter = months.some(month => [11, 12, 1, 2].includes(month));
                const matchesSeason =
                    (filters.season === "summer" && summer) ||
                    (filters.season === "monsoon" && monsoon) ||
                    (filters.season === "winter" && winter) ||
                    (filters.season === "year-round" && months.length === 12);
                if (!matchesSeason) return false;
            }
            if (filters.category !== "all" && item.seasonal_group !== filters.category) {
                return false;
            }
            if (q) {
                const linkedFood = foodsBySlug.get(item.foodSlug);
                const localNames = Object.values(linkedFood?.local_names || {}).join(" ");
                const hay = [
                    item.name,
                    item.tradition,
                    item.local_varieties,
                    item.season_label,
                    linkedFood?.name || "",
                    localNames
                ].join(" ").toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function fmtNutrient(val, unit) {
        if (val === null || val === undefined || Number.isNaN(Number(val))) {
            return t("data_unavailable");
        }
        return `${Number(val).toFixed(2).replace(/\.?0+$/, "")} ${unit}`;
    }

    function getGroupLabel(group) {
        if (group === "fruits") return t("disc_cat_fruits");
        if (group === "vegetables") return t("disc_cat_vegetables");
        return t("disc_cat_traditional");
    }

    function getGroupIcon(group, linkedFood) {
        if (group === "fruits") return "🥭";
        if (group === "vegetables") return "🥬";
        const catIcon = window.NUTRISMART_FOODS_DATA?.CATEGORY_LABELS?.[linkedFood?.category_slug]?.icon;
        return catIcon || "🌾";
    }

    function renderDetailView(container, slug) {
        const item = allSeasonal.find(x => x.slug === slug);
        container.innerHTML = "";

        const backWrap = document.createElement("div");
        backWrap.className = "page-breadcrumb";
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "secondary-btn";
        backBtn.textContent = t("disc_back");
        backBtn.addEventListener("click", () => {
            selectedDetailSlug = null;
            history.pushState(null, "", "discover.html");
            renderExplorer();
        });
        backWrap.appendChild(backBtn);
        container.appendChild(backWrap);

        if (!item) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = t("data_unavailable");
            container.appendChild(empty);
            return;
        }

        const linkedFood = foodsBySlug.get(item.foodSlug);
        const lang = getLang();
        const localName = lang !== "en" ? linkedFood?.local_names?.[lang] : linkedFood?.local_names?.hi;

        const card = document.createElement("article");
        card.className = "card condition-detail-card";

        const header = document.createElement("div");
        header.className = "food-detail-header";

        const titleWrap = document.createElement("div");
        const badgeRow = document.createElement("div");
        badgeRow.className = "food-meta-row";

        const grpBadge = document.createElement("span");
        grpBadge.className = "badge";
        grpBadge.textContent = getGroupLabel(item.seasonal_group);

        const seasonBadge = document.createElement("span");
        seasonBadge.className = "badge badge-accent";
        seasonBadge.textContent = item.season_label;

        badgeRow.append(grpBadge, seasonBadge);

        const h2 = document.createElement("h2");
        h2.textContent = `${getGroupIcon(item.seasonal_group, linkedFood)} ${item.name}`;

        titleWrap.append(badgeRow, h2);
        if (localName) {
            const sub = document.createElement("p");
            sub.textContent = localName;
            titleWrap.appendChild(sub);
        }

        const mediaBox = document.createElement("div");
        mediaBox.className = "seasonal-photo-placeholder";
        const iconSpan = document.createElement("span");
        iconSpan.className = "seasonal-big-icon";
        iconSpan.textContent = getGroupIcon(item.seasonal_group, linkedFood);
        const photoNote = document.createElement("small");
        photoNote.textContent = t("disc_photo_unavailable");
        mediaBox.append(iconSpan, photoNote);

        header.append(titleWrap, mediaBox);
        card.appendChild(header);

        // Availability calendar (12 months)
        const calSec = document.createElement("section");
        calSec.className = "condition-section";
        const calTitle = document.createElement("h3");
        calTitle.textContent = t("disc_month_availability");
        const calGrid = document.createElement("div");
        calGrid.className = "month-pills";
        MONTHS.forEach((mKey, idx) => {
            const mNum = idx + 1;
            const active = (item.months || []).includes(mNum);
            const pill = document.createElement("span");
            pill.className = `month-pill${active ? " available" : ""}`;
            pill.textContent = t(mKey);
            calGrid.appendChild(pill);
        });
        calSec.append(calTitle, calGrid);
        card.appendChild(calSec);

        // Tradition & Varieties & States
        const tradSec = document.createElement("section");
        tradSec.className = "condition-section";
        const tradH = document.createElement("h3");
        tradH.textContent = t("disc_traditions");
        const tradP = document.createElement("p");
        tradP.textContent = item.tradition || t("data_unavailable");
        const varP = document.createElement("p");
        varP.textContent = `${t("disc_varieties")}: ${item.local_varieties || t("data_unavailable")}`;
        const regP = document.createElement("p");
        regP.textContent = `${t("foods_regions")}: ${(item.regions || []).join(", ") || t("data_unavailable")}`;
        const stP = document.createElement("p");
        const stateNames = (item.state_codes || []).length >= 36
            ? t("foods_all_states_label")
            : (item.state_codes || []).map(c => window.NUTRISMART_SEASONAL_DATA?.STATE_REGION_META?.[c]?.name || c).join(", ");
        stP.textContent = `${t("foods_states")}: ${stateNames || t("data_unavailable")}`;
        tradSec.append(tradH, tradP, varP, regP, stP);
        card.appendChild(tradSec);

        // Nutrition from Phase 2 Database
        const nutSec = document.createElement("section");
        nutSec.className = "condition-section";
        const nutH = document.createElement("h3");
        nutH.textContent = `${t("foods_nutrition_table")} (${t("foods_per_100g")})`;
        nutSec.appendChild(nutH);

        if (linkedFood) {
            const n = linkedFood.nutrients || {};
            const grid = document.createElement("div");
            grid.className = "food-macros-mini meal-summary-grid";
            [
                { lbl: t("nut_energy_kcal"), val: fmtNutrient(n.energy_kcal, "kcal") },
                { lbl: t("nut_protein_g"), val: fmtNutrient(n.protein_g, "g") },
                { lbl: t("nut_carbs_g"), val: fmtNutrient(n.carbs_g, "g") },
                { lbl: t("nut_fat_g"), val: fmtNutrient(n.fat_g, "g") },
                { lbl: t("nut_fiber_g"), val: fmtNutrient(n.fiber_g, "g") },
                { lbl: t("nut_calcium_mg"), val: fmtNutrient(n.calcium_mg, "mg") },
                { lbl: t("nut_iron_mg"), val: fmtNutrient(n.iron_mg, "mg") },
                { lbl: t("nut_vit_c_mg"), val: fmtNutrient(n.vit_c_mg, "mg") }
            ].forEach(cellData => {
                const cell = document.createElement("div");
                const sp = document.createElement("span");
                sp.textContent = cellData.lbl;
                const st = document.createElement("strong");
                st.textContent = cellData.val;
                cell.append(sp, st);
                grid.appendChild(cell);
            });
            nutSec.appendChild(grid);

            const fullBtn = document.createElement("a");
            fullBtn.href = `food-detail.html?food=${encodeURIComponent(linkedFood.slug)}`;
            fullBtn.className = "primary-btn disc-full-link";
            fullBtn.textContent = t("disc_open_full_food");
            nutSec.appendChild(fullBtn);
        } else {
            const noNut = document.createElement("p");
            noNut.textContent = t("data_unavailable");
            nutSec.appendChild(noNut);
        }
        card.appendChild(nutSec);

        // Source & Retail Availability Disclaimer
        const srcBox = document.createElement("div");
        srcBox.className = "source-box";
        const sTitle = document.createElement("strong");
        sTitle.textContent = `${t("foods_source_ref")}: `;
        const sBody = document.createElement("span");
        sBody.textContent = `${item.source_ref}. ${t("disc_shop_disclaimer")}`;
        srcBox.append(sTitle, sBody);
        card.appendChild(srcBox);

        container.appendChild(card);
    }

    function renderExplorer() {
        const container = document.getElementById("discover-interface");
        if (!container) return;

        if (selectedDetailSlug) {
            renderDetailView(container, selectedDetailSlug);
            return;
        }

        container.innerHTML = "";

        const savedLoc = getSavedLocation();
        const prof = window.NutriSmartAuth?.getProfile();
        const preferredState = prof?.state_code || savedLoc.stateCode || "";

        // Location & Data accuracy banner
        const banner = document.createElement("div");
        banner.className = "disclaimer-banner";
        banner.textContent = t("disc_accuracy_note");
        container.appendChild(banner);

        // Filter bar
        const filterBar = document.createElement("div");
        filterBar.className = "search-section foods-filter-bar";

        const searchIn = document.createElement("input");
        searchIn.type = "search";
        searchIn.id = "disc-search";
        searchIn.value = filters.search;
        searchIn.placeholder = t("disc_search_ph");
        searchIn.setAttribute("aria-label", t("disc_search_ph"));

        const stateSel = document.createElement("select");
        stateSel.id = "disc-state";
        stateSel.setAttribute("aria-label", t("foods_all_states"));
        const allSt = document.createElement("option");
        allSt.value = "all";
        allSt.textContent = t("foods_all_states");
        stateSel.appendChild(allSt);
        (window.INDIAN_STATES_AND_UTS || []).forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.code;
            opt.textContent = s.name;
            stateSel.appendChild(opt);
        });
        stateSel.value = filters.state;

        const regionSel = document.createElement("select");
        regionSel.id = "disc-region";
        regionSel.setAttribute("aria-label", t("foods_all_regions"));
        [
            { val: "all", lbl: t("foods_all_regions") },
            { val: "North", lbl: t("reg_north") },
            { val: "South", lbl: t("reg_south") },
            { val: "East", lbl: t("reg_east") },
            { val: "West", lbl: t("reg_west") },
            { val: "Central", lbl: t("reg_central") },
            { val: "North-East", lbl: t("reg_northeast") },
            { val: "Union Territory", lbl: t("reg_ut") }
        ].forEach(r => {
            const opt = document.createElement("option");
            opt.value = r.val;
            opt.textContent = r.lbl;
            regionSel.appendChild(opt);
        });
        regionSel.value = filters.region;

        const monthSel = document.createElement("select");
        monthSel.id = "disc-month";
        monthSel.setAttribute("aria-label", t("disc_all_months"));
        const allM = document.createElement("option");
        allM.value = "all";
        allM.textContent = t("disc_all_months");
        monthSel.appendChild(allM);
        MONTHS.forEach((mKey, idx) => {
            const opt = document.createElement("option");
            opt.value = String(idx + 1);
            opt.textContent = t(mKey);
            monthSel.appendChild(opt);
        });
        monthSel.value = filters.month;

        const seasonSel = document.createElement("select");
        seasonSel.id = "disc-season";
        seasonSel.setAttribute("aria-label", "Season");
        [
            { val: "all", lbl: "All seasons" },
            { val: "summer", lbl: "Summer" },
            { val: "monsoon", lbl: "Monsoon" },
            { val: "winter", lbl: "Winter" },
            { val: "year-round", lbl: "Year-round" }
        ].forEach(season => {
            const opt = document.createElement("option");
            opt.value = season.val;
            opt.textContent = season.lbl;
            seasonSel.appendChild(opt);
        });
        seasonSel.value = filters.season;

        const catSel = document.createElement("select");
        catSel.id = "disc-category";
        catSel.setAttribute("aria-label", t("foods_all_cats"));
        [
            { val: "all", lbl: t("foods_all_cats") },
            { val: "fruits", lbl: t("disc_cat_fruits") },
            { val: "vegetables", lbl: t("disc_cat_vegetables") },
            { val: "traditional", lbl: t("disc_cat_traditional") }
        ].forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.val;
            opt.textContent = c.lbl;
            catSel.appendChild(opt);
        });
        catSel.value = filters.category;

        filterBar.append(searchIn, stateSel, regionSel, monthSel, seasonSel, catSel);
        container.appendChild(filterBar);

        // Toolbar: count, location sync, current month, reset
        const toolbar = document.createElement("div");
        toolbar.className = "foods-toolbar";
        const left = document.createElement("div");
        left.className = "foods-toolbar-left";

        const countBadge = document.createElement("span");
        countBadge.className = "badge";

        const srcBadge = document.createElement("span");
        srcBadge.className = "badge badge-accent";
        srcBadge.textContent = dataSourceMode === "supabase"
            ? t("foods_source_live")
            : `${t("foods_source_local")} (${allSeasonal.length})`;

        left.append(countBadge, srcBadge);

        const right = document.createElement("div");
        right.className = "foods-toolbar-right";

        if (preferredState) {
            const locBtn = document.createElement("button");
            locBtn.type = "button";
            locBtn.className = `pill-tab${filters.state === preferredState ? " active" : ""}`;
            const stName = window.NUTRISMART_SEASONAL_DATA?.STATE_REGION_META?.[preferredState]?.name || preferredState;
            locBtn.textContent = `📍 ${stName}`;
            locBtn.addEventListener("click", () => {
                filters.state = filters.state === preferredState ? "all" : preferredState;
                renderExplorer();
            });
            right.appendChild(locBtn);
        }

        const nowMonth = String(new Date().getMonth() + 1);
        const curMonthBtn = document.createElement("button");
        curMonthBtn.type = "button";
        curMonthBtn.className = `pill-tab${filters.month === nowMonth ? " active" : ""}`;
        curMonthBtn.textContent = `${t("disc_this_month")} (${t(MONTHS[Number(nowMonth) - 1])})`;
        curMonthBtn.addEventListener("click", () => {
            filters.month = filters.month === nowMonth ? "all" : nowMonth;
            renderExplorer();
        });
        right.appendChild(curMonthBtn);

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "text-btn";
        resetBtn.textContent = t("foods_reset_filters");
        resetBtn.addEventListener("click", () => {
            filters = { search: "", state: "all", region: "all", month: "all", season: "all", category: "all" };
            renderExplorer();
        });
        right.appendChild(resetBtn);

        toolbar.append(left, right);
        container.appendChild(toolbar);

        const grid = document.createElement("div");
        grid.className = "grid-3";
        grid.id = "discover-results";

        function populateCards() {
            const items = getFilteredItems();
            countBadge.textContent = `${items.length} ${t("foods_showing")}`;
            grid.innerHTML = "";

            if (!items.length) {
                const empty = document.createElement("div");
                empty.className = "empty-state";
                empty.textContent = t("disc_no_results");
                grid.appendChild(empty);
                return;
            }

            const lang = getLang();
            items.forEach(item => {
                const linkedFood = foodsBySlug.get(item.foodSlug);
                const card = document.createElement("article");
                card.className = "food-card";

                const top = document.createElement("div");
                top.className = "food-card-top";
                const iconBox = document.createElement("div");
                iconBox.className = "food-visual-badge";
                iconBox.textContent = getGroupIcon(item.seasonal_group, linkedFood);

                const seasonBadge = document.createElement("span");
                seasonBadge.className = "badge badge-accent";
                seasonBadge.textContent = item.season_label;
                top.append(iconBox, seasonBadge);

                const title = document.createElement("h3");
                title.textContent = item.name;

                const localName = lang !== "en" ? linkedFood?.local_names?.[lang] : linkedFood?.local_names?.hi;
                if (localName) {
                    const sub = document.createElement("p");
                    sub.textContent = localName;
                    card.append(top, title, sub);
                } else {
                    card.append(top, title);
                }

                const metaRow = document.createElement("div");
                metaRow.className = "food-meta-row";
                const grp = document.createElement("span");
                grp.className = "badge";
                grp.textContent = getGroupLabel(item.seasonal_group);
                const reg = document.createElement("span");
                reg.className = "badge";
                reg.textContent = (item.regions || []).length >= 5
                    ? t("foods_all_regions")
                    : (item.regions || []).join(", ");
                metaRow.append(grp, reg);

                const trad = document.createElement("p");
                trad.textContent = item.tradition;

                const nut = linkedFood?.nutrients || {};
                const mini = document.createElement("div");
                mini.className = "food-macros-mini";
                [
                    { lbl: t("foods_energy_100g"), val: fmtNutrient(nut.energy_kcal, "kcal") },
                    { lbl: t("nut_protein_g"), val: fmtNutrient(nut.protein_g, "g") },
                    { lbl: t("nut_fiber_g"), val: fmtNutrient(nut.fiber_g, "g") },
                    { lbl: t("nut_vit_c_mg"), val: fmtNutrient(nut.vit_c_mg, "mg") }
                ].forEach(m => {
                    const cell = document.createElement("div");
                    const s = document.createElement("span");
                    s.textContent = m.lbl;
                    const b = document.createElement("strong");
                    b.textContent = m.val;
                    cell.append(s, b);
                    mini.appendChild(cell);
                });

                const src = document.createElement("small");
                src.textContent = `${t("foods_source_col")}: ${item.source_ref}`;

                const actions = document.createElement("div");
                actions.className = "food-card-actions";
                const detBtn = document.createElement("button");
                detBtn.type = "button";
                detBtn.className = "primary-btn";
                detBtn.textContent = t("btn_view_details");
                detBtn.addEventListener("click", () => {
                    selectedDetailSlug = item.slug;
                    history.pushState(null, "", `discover.html?item=${encodeURIComponent(item.slug)}`);
                    renderExplorer();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
                actions.appendChild(detBtn);

                if (linkedFood) {
                    const cmpLink = document.createElement("a");
                    cmpLink.href = `food-detail.html?food=${encodeURIComponent(linkedFood.slug)}`;
                    cmpLink.className = "secondary-btn";
                    cmpLink.textContent = t("disc_nutrition_btn");
                    actions.appendChild(cmpLink);
                }

                card.append(metaRow, trad, mini, src, actions);
                grid.appendChild(card);
            });
        }

        searchIn.addEventListener("input", () => {
            filters.search = searchIn.value;
            populateCards();
        });
        stateSel.addEventListener("change", () => {
            filters.state = stateSel.value;
            populateCards();
        });
        regionSel.addEventListener("change", () => {
            filters.region = regionSel.value;
            populateCards();
        });
        monthSel.addEventListener("change", () => {
            filters.month = monthSel.value;
            populateCards();
        });
        seasonSel.addEventListener("change", () => {
            filters.season = seasonSel.value;
            populateCards();
        });
        catSel.addEventListener("change", () => {
            filters.category = catSel.value;
            populateCards();
        });

        populateCards();
        container.appendChild(grid);
    }

    async function init() {
        if (!document.getElementById("discover-interface")) return;

        loadFoodMap();
        useReferenceSeasonal();
        const cached = window.NutriSmartPublicCache?.read("seasonal-foods");
        if (Array.isArray(cached?.data) && cached.data.length) {
            allSeasonal = cached.data;
            dataSourceMode = "supabase";
        }

        const params = new URLSearchParams(window.location.search);
        selectedDetailSlug = params.get("item");

        // Auto-apply saved location on initial visit if user hasn't picked a filter
        const savedLoc = getSavedLocation();
        const prof = window.NutriSmartAuth?.getProfile();
        const savedState = prof?.state_code || savedLoc.stateCode || "";
        if (!selectedDetailSlug && savedState && window.NUTRISMART_SEASONAL_DATA?.STATE_REGION_META?.[savedState]) {
            filters.state = savedState;
        }

        renderExplorer();
        window.addEventListener("popstate", () => {
            selectedDetailSlug = new URLSearchParams(window.location.search).get("item");
            renderExplorer();
        });
        if (cached?.fresh) {
            window.NutriSmartDataStatus?.clear("discover-data-status");
        } else {
            void refreshSeasonalData();
        }
    }

    window.NutriSmartDiscover = {
        init,
        renderCurrentView: renderExplorer,
        getSeasonalFoods: () => allSeasonal
    };
})();
