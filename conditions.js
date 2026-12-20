/* ==========================================
   NUTRISMART INDIA — FEATURE 4: CONDITION LIBRARY
   32+ Educational Nutrition Conditions.
   Reads from Supabase when seeded, with verified reference fallback.
   Strictly educational — never diagnoses or prescribes.
   ========================================== */

"use strict";

(function () {
    let allConditions = [];
    let dataSourceMode = "reference"; // 'supabase' | 'reference'
    let searchQuery = "";
    let selectedCategory = "all";
    let conditionsRefreshPromise = null;

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getMeta() {
        return window.NUTRISMART_CONDITIONS_DATA || {
            DISCLAIMER: "",
            CONDITION_CATEGORIES: [],
            VERIFIED_CONDITIONS: []
        };
    }

    function getCategoryLabel(categoryNameOrSlug) {
        const meta = getMeta();
        const found = (meta.CONDITION_CATEGORIES || []).find(
            c => c.slug === categoryNameOrSlug || c.name === categoryNameOrSlug
        );
        return found ? t(found.key) : categoryNameOrSlug;
    }

    function useReferenceConditions() {
        const meta = getMeta();
        allConditions = (meta.VERIFIED_CONDITIONS || []).map(c => ({
            ...c,
            educational_disclaimer: meta.DISCLAIMER
        }));
        dataSourceMode = "reference";
    }

    function mapSupabaseConditions(data) {
        const meta = getMeta();
        const localBySlug = new Map(
            (meta.VERIFIED_CONDITIONS || []).map(c => [c.slug, c])
        );

        allConditions = data.map(row => {
            const guide = Array.isArray(row.condition_guides)
                ? row.condition_guides[0]
                : row.condition_guides;
            const fallback = localBySlug.get(row.slug) || {};
            return {
                slug: row.slug,
                name: row.name,
                category_slug: fallback.category_slug || row.category,
                category: row.category,
                short_summary: row.short_summary,
                what_is_condition: guide?.what_is_condition || fallback.what_is_condition || "",
                why_it_happens: guide?.why_it_happens || fallback.why_it_happens || "",
                common_signs_symptoms: guide?.common_signs_symptoms || fallback.common_signs_symptoms || "",
                how_nutrition_helps: guide?.how_nutrition_helps || fallback.how_nutrition_helps || "",
                foods_to_include: guide?.foods_to_include || fallback.foods_to_include || [],
                foods_to_limit: guide?.foods_to_limit || fallback.foods_to_limit || [],
                prevention_info: guide?.prevention_info || fallback.prevention_info || "",
                when_to_consult: guide?.when_to_consult || fallback.when_to_consult || "",
                educational_disclaimer: guide?.educational_disclaimer || meta.DISCLAIMER,
                source_note: guide?.data_sources?.name || fallback.source_note || "ICMR-NIN Dietary Guidelines for Indians 2024",
                last_verified_at: guide?.last_verified_at || fallback.last_verified_at || "2024-11-01"
            };
        });
        dataSourceMode = "supabase";
    }

    async function loadConditionsData() {
        const client = await window.NutriSmartAuth?.whenReady();
        if (!client) throw new Error("The conditions database connection is unavailable.");

        const { data, error } = await client
            .from("conditions")
            .select(`
                slug,
                name,
                category,
                short_summary,
                condition_guides(
                    what_is_condition,
                    why_it_happens,
                    common_signs_symptoms,
                    how_nutrition_helps,
                    foods_to_include,
                    foods_to_limit,
                    prevention_info,
                    when_to_consult,
                    educational_disclaimer,
                    last_verified_at,
                    data_sources(name)
                )
            `)
            .eq("is_published", true)
            .order("display_order");

        if (error) throw new Error(error.message);
        if (!Array.isArray(data)) throw new Error("The conditions database returned an invalid response.");

        if (data.length) mapSupabaseConditions(data);
        window.NutriSmartPublicCache?.write("conditions", data.length ? allConditions : []);
    }

    async function refreshConditions(force = false) {
        if (conditionsRefreshPromise) return conditionsRefreshPromise;
        const cached = window.NutriSmartPublicCache?.read("conditions");
        if (!force && cached?.fresh) return;

        window.NutriSmartDataStatus?.render(
            "conditions-data-status",
            t("data_refreshing"),
            null,
            true
        );

        conditionsRefreshPromise = loadConditionsData()
            .then(() => {
                renderCurrentView();
                window.NutriSmartDataStatus?.clear("conditions-data-status");
            })
            .catch(error => {
                console.warn("Supabase conditions lookup failed; verified local data remains available:", error);
                window.NutriSmartDataStatus?.render(
                    "conditions-data-status",
                    t("data_refresh_failed"),
                    () => refreshConditions(true)
                );
            })
            .finally(() => {
                conditionsRefreshPromise = null;
            });

        return conditionsRefreshPromise;
    }

    function getFilteredConditions() {
        const q = searchQuery.trim().toLowerCase();
        return allConditions.filter(cond => {
            if (selectedCategory !== "all" && cond.category_slug !== selectedCategory && cond.category !== selectedCategory) {
                return false;
            }
            if (q) {
                const foodsText = (cond.foods_to_include || [])
                    .map(f => typeof f === "string" ? f : f.label)
                    .join(" ");
                const haystack = [
                    cond.name,
                    cond.category,
                    cond.short_summary,
                    cond.what_is_condition,
                    cond.common_signs_symptoms,
                    cond.how_nutrition_helps,
                    foodsText
                ].join(" ").toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }

    function renderDisclaimerBanner(parent) {
        const banner = document.createElement("div");
        banner.className = "disclaimer-banner";
        banner.textContent = t("cond_disclaimer");
        parent.appendChild(banner);
    }

    function renderDetailView(container, slug) {
        const cond = allConditions.find(c => c.slug === slug);
        container.innerHTML = "";

        const backWrap = document.createElement("div");
        backWrap.className = "page-breadcrumb";
        const backBtn = document.createElement("a");
        backBtn.href = "conditions.html";
        backBtn.className = "secondary-btn";
        backBtn.textContent = t("cond_back");
        backBtn.addEventListener("click", (e) => {
            e.preventDefault();
            history.pushState(null, "", "conditions.html");
            renderCurrentView();
        });
        backWrap.appendChild(backBtn);
        container.appendChild(backWrap);

        renderDisclaimerBanner(container);

        if (!cond) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = t("cond_not_found");
            container.appendChild(empty);
            return;
        }

        document.title = `${cond.name} | NutriSmart India`;

        const card = document.createElement("article");
        card.className = "card condition-detail-card";

        const catBadge = document.createElement("span");
        catBadge.className = "badge";
        catBadge.textContent = getCategoryLabel(cond.category_slug);

        const title = document.createElement("h2");
        title.textContent = cond.name;

        const summary = document.createElement("p");
        summary.textContent = cond.short_summary;

        card.append(catBadge, title, summary);

        const sections = [
            { titleKey: "cond_sec_what", text: cond.what_is_condition },
            { titleKey: "cond_sec_why", text: cond.why_it_happens },
            { titleKey: "cond_sec_signs", text: cond.common_signs_symptoms },
            { titleKey: "cond_sec_nutrition", text: `${cond.how_nutrition_helps}${cond.prevention_info ? ` ${cond.prevention_info}` : ""}` }
        ];

        sections.forEach(sec => {
            const block = document.createElement("section");
            block.className = "condition-section";
            const h3 = document.createElement("h3");
            h3.textContent = t(sec.titleKey);
            const p = document.createElement("p");
            p.textContent = sec.text || t("data_unavailable");
            block.append(h3, p);
            card.appendChild(block);
        });

        // Relevant food sources (linked to Food Details where verified slug exists)
        const foodsSec = document.createElement("section");
        foodsSec.className = "condition-section";
        const fh3 = document.createElement("h3");
        fh3.textContent = t("cond_sec_foods");
        foodsSec.appendChild(fh3);

        const foodChips = document.createElement("div");
        foodChips.className = "condition-food-chips";
        (cond.foods_to_include || []).forEach(item => {
            const label = typeof item === "string" ? item : item.label;
            const foodSlug = typeof item === "object" ? item.foodSlug : null;
            if (foodSlug) {
                const a = document.createElement("a");
                a.href = `food-detail.html?food=${encodeURIComponent(foodSlug)}`;
                a.className = "pill-tab";
                a.textContent = `🥗 ${label} →`;
                foodChips.appendChild(a);
            } else {
                const span = document.createElement("span");
                span.className = "badge";
                span.textContent = label;
                foodChips.appendChild(span);
            }
        });
        foodsSec.appendChild(foodChips);

        if (Array.isArray(cond.foods_to_limit) && cond.foods_to_limit.length) {
            const limH4 = document.createElement("h4");
            limH4.className = "condition-subheading";
            limH4.textContent = t("cond_sec_limit");
            const ul = document.createElement("ul");
            ul.className = "nutribot-list";
            cond.foods_to_limit.forEach(txt => {
                const li = document.createElement("li");
                li.textContent = txt;
                ul.appendChild(li);
            });
            foodsSec.append(limH4, ul);
        }
        card.appendChild(foodsSec);

        // When professional guidance is needed
        const proSec = document.createElement("section");
        proSec.className = "condition-section condition-guidance-box";
        const ph3 = document.createElement("h3");
        ph3.textContent = t("cond_sec_doctor");
        const pp = document.createElement("p");
        pp.textContent = cond.when_to_consult || t("data_unavailable");
        proSec.append(ph3, pp);
        card.appendChild(proSec);

        // Reliable reference
        const srcBox = document.createElement("div");
        srcBox.className = "source-box";
        const sStrong = document.createElement("strong");
        sStrong.textContent = `${t("cond_sec_refs")}: `;
        const sSpan = document.createElement("span");
        sSpan.textContent = `${cond.source_note || t("data_unavailable")} • ${t("foods_verified_date")}: ${cond.last_verified_at || t("data_unavailable")}`;
        srcBox.append(sStrong, sSpan);
        if (/ICMR|NIN/i.test(cond.source_note || "")) {
            const refLink = document.createElement("a");
            refLink.href = "https://www.nin.res.in/dietaryguidelines/";
            refLink.target = "_blank";
            refLink.rel = "noopener noreferrer";
            refLink.className = "secondary-btn";
            refLink.textContent = "Official ICMR-NIN Dietary Guidelines";
            srcBox.appendChild(refLink);
        }
        card.appendChild(srcBox);

        container.appendChild(card);
    }

    function renderListView(container) {
        const meta = getMeta();
        document.title = `${t("conditions_title")} | NutriSmart India`;
        container.innerHTML = "";

        renderDisclaimerBanner(container);

        // Search & Category filter bar
        const filterBar = document.createElement("div");
        filterBar.className = "search-section";

        const searchInput = document.createElement("input");
        searchInput.type = "search";
        searchInput.id = "condition-search";
        searchInput.placeholder = t("cond_search_ph");
        searchInput.value = searchQuery;
        searchInput.setAttribute("aria-label", t("cond_search_ph"));

        const catSelect = document.createElement("select");
        catSelect.id = "condition-category";
        catSelect.setAttribute("aria-label", t("foods_all_cats"));

        const allOpt = document.createElement("option");
        allOpt.value = "all";
        allOpt.textContent = t("foods_all_cats");
        catSelect.appendChild(allOpt);

        (meta.CONDITION_CATEGORIES || []).forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.slug;
            opt.textContent = t(c.key);
            catSelect.appendChild(opt);
        });
        catSelect.value = selectedCategory;

        filterBar.append(searchInput, catSelect);
        container.appendChild(filterBar);

        // Category pills
        const pills = document.createElement("div");
        pills.className = "pill-tabs";

        const allPill = document.createElement("button");
        allPill.type = "button";
        allPill.className = `pill-tab${selectedCategory === "all" ? " active" : ""}`;
        allPill.textContent = t("foods_all_cats");
        allPill.addEventListener("click", () => {
            selectedCategory = "all";
            renderListView(container);
        });
        pills.appendChild(allPill);

        (meta.CONDITION_CATEGORIES || []).forEach(c => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `pill-tab${selectedCategory === c.slug ? " active" : ""}`;
            btn.textContent = t(c.key);
            btn.addEventListener("click", () => {
                selectedCategory = c.slug;
                renderListView(container);
            });
            pills.appendChild(btn);
        });
        container.appendChild(pills);

        // Toolbar badges
        const toolbar = document.createElement("div");
        toolbar.className = "foods-toolbar";
        const left = document.createElement("div");
        left.className = "foods-toolbar-left";

        const filtered = getFilteredConditions();
        const countBadge = document.createElement("span");
        countBadge.className = "badge";
        countBadge.textContent = `${filtered.length} ${t("cond_showing")}`;

        const sourceBadge = document.createElement("span");
        sourceBadge.className = "badge badge-accent";
        sourceBadge.textContent = dataSourceMode === "supabase"
            ? t("foods_source_live")
            : `${t("foods_source_local")} (${allConditions.length})`;

        left.append(countBadge, sourceBadge);

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "text-btn";
        resetBtn.textContent = t("foods_reset_filters");
        resetBtn.addEventListener("click", () => {
            searchQuery = "";
            selectedCategory = "all";
            renderListView(container);
        });

        toolbar.append(left, resetBtn);
        container.appendChild(toolbar);

        // Grid of condition cards
        const grid = document.createElement("div");
        grid.className = "grid-3";
        grid.id = "condition-results";

        function populateCards() {
            const items = getFilteredConditions();
            countBadge.textContent = `${items.length} ${t("cond_showing")}`;
            grid.innerHTML = "";

            if (!items.length) {
                const empty = document.createElement("div");
                empty.className = "empty-state";
                empty.textContent = t("cond_no_results");
                grid.appendChild(empty);
                return;
            }

            items.forEach(cond => {
                const card = document.createElement("article");
                card.className = "food-card";

                const cat = document.createElement("span");
                cat.className = "badge";
                cat.textContent = getCategoryLabel(cond.category_slug);

                const title = document.createElement("h3");
                title.textContent = cond.name;

                const sum = document.createElement("p");
                sum.textContent = cond.short_summary;

                const action = document.createElement("div");
                action.className = "food-card-actions";
                const link = document.createElement("a");
                link.href = `conditions.html?condition=${encodeURIComponent(cond.slug)}`;
                link.className = "primary-btn";
                link.textContent = t("cond_read_guide");
                link.addEventListener("click", (e) => {
                    e.preventDefault();
                    history.pushState(null, "", `conditions.html?condition=${encodeURIComponent(cond.slug)}`);
                    renderCurrentView();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
                action.appendChild(link);

                card.append(cat, title, sum, action);
                grid.appendChild(card);
            });
        }

        searchInput.addEventListener("input", () => {
            searchQuery = searchInput.value;
            populateCards();
        });
        catSelect.addEventListener("change", () => {
            selectedCategory = catSelect.value;
            renderListView(container);
        });

        populateCards();
        container.appendChild(grid);
    }

    function renderCurrentView() {
        const container = document.getElementById("conditions-interface");
        if (!container) return;

        const slug = new URLSearchParams(window.location.search).get("condition");
        if (slug) {
            renderDetailView(container, slug);
        } else {
            renderListView(container);
        }
    }

    async function init() {
        if (!document.getElementById("conditions-interface")) return;

        useReferenceConditions();
        const cached = window.NutriSmartPublicCache?.read("conditions");
        if (Array.isArray(cached?.data) && cached.data.length) {
            allConditions = cached.data;
            dataSourceMode = "supabase";
        }

        renderCurrentView();
        window.addEventListener("popstate", renderCurrentView);
        if (cached?.fresh) {
            window.NutriSmartDataStatus?.clear("conditions-data-status");
        } else {
            void refreshConditions();
        }
    }

    window.NutriSmartConditions = {
        init,
        renderCurrentView,
        getConditions: () => allConditions
    };
})();
