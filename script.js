/* ==========================================
   NUTRISMART INDIA
   Main JavaScript
   Gemini and Tavily use secure backend APIs.
   Never place API keys in this file.
========================================== */

"use strict";

/* ==========================================
   1. CONFIGURATION
========================================== */

const CONFIG = window.NUTRISMART_CONFIG || {
    API_BASE_URL:"/api",
    SERVICES: {
        GEMINI: true,
        TAVILY: true,
        NUTRIBOT: false
    }
};

const API_BASE = CONFIG.API_BASE_URL.replace(/\/$/, "");

const STORAGE = {
    language: "nutrismart_language",
    theme: "nutrismart_theme",
    location: "nutrismart_location",
    diary: "nutrismart_diary"
};

const PUBLIC_CACHE_PREFIX = "nutrismart:public:v1:";
const PUBLIC_CACHE_TTL_MS = 15 * 60 * 1000;
const PUBLIC_CACHE_MAX_STALE_MS = 7 * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

window.NutriSmartPublicCache = {
    read(key) {
        try {
            const raw = sessionStorage.getItem(`${PUBLIC_CACHE_PREFIX}${key}`);
            if (!raw) return null;

            const entry = JSON.parse(raw);
            const age = Date.now() - entry.savedAt;
            if (!Number.isFinite(age) || age < 0 || age > PUBLIC_CACHE_MAX_STALE_MS) {
                sessionStorage.removeItem(`${PUBLIC_CACHE_PREFIX}${key}`);
                return null;
            }

            return { data: entry.data, fresh: age < PUBLIC_CACHE_TTL_MS };
        } catch (error) {
            console.warn("Public data cache read skipped:", error);
            return null;
        }
    },
    write(key, data) {
        try {
            sessionStorage.setItem(`${PUBLIC_CACHE_PREFIX}${key}`, JSON.stringify({
                savedAt: Date.now(),
                data
            }));
        } catch (error) {
            console.warn("Public data cache write skipped:", error);
        }
    }
};

window.NutriSmartDataStatus = {
    render(id, message, retry, loading = false) {
        const host = document.getElementById(id);
        if (!host) return;

        host.replaceChildren();
        host.hidden = !message;
        host.setAttribute("aria-busy", String(Boolean(loading)));
        if (!message) return;

        const banner = document.createElement("div");
        banner.className = loading ? "data-status loading-state" : "data-status error-message";
        banner.setAttribute("role", loading ? "status" : "alert");

        if (loading) {
            const spinner = document.createElement("span");
            spinner.className = "loading-spinner";
            spinner.setAttribute("aria-hidden", "true");
            banner.appendChild(spinner);
        }

        const text = document.createElement("span");
        text.textContent = message;
        banner.appendChild(text);

        if (typeof retry === "function") {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "secondary-btn";
            button.textContent = tr("data_retry", "Retry");
            button.addEventListener("click", retry, { once: true });
            banner.appendChild(button);
        }

        host.appendChild(banner);
    },
    clear(id) {
        this.render(id, "");
    }
};

async function fetchWithTimeout(input, options = {}) {
    const controller = new AbortController();
    const originalSignal = options.signal || (input instanceof Request ? input.signal : null);
    const forwardAbort = () => controller.abort();

    if (originalSignal?.aborted) {
        controller.abort();
    } else {
        originalSignal?.addEventListener("abort", forwardAbort, { once: true });
    }

    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
        return await fetch(input, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timeout);
        originalSignal?.removeEventListener("abort", forwardAbort);
    }
}

window.NutriSmartFetch = fetchWithTimeout;

let foods = [];


/* ==========================================
   2. SAFE STORAGE
========================================== */

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Storage error:", error);
        return false;
    }
}

function getData(key, fallback = null) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}


/* ==========================================
   3. API CONNECTION
========================================== */

async function apiRequest(endpoint, options = {}) {
    let response;
    try {
        response = await fetchWithTimeout(`${API_BASE}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }
        });
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("The request timed out. Please try again.");
        }
        throw error;
    }

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }

    if (!contentType.includes("application/json")) {
        throw new Error("The server returned an invalid response.");
    }

    return response.json();
}

function showNotification(message) {
    const notification = document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(showNotification.timer);

    showNotification.timer = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

function showError(container, message) {
    if (!container) return;

    container.innerHTML = "";

    const paragraph = document.createElement("p");
    paragraph.className = "error-message";
    paragraph.textContent = message;

    container.appendChild(paragraph);
}


/* ==========================================
   4. PAGE NAVIGATION
========================================== */

const LEGACY_HASH_TO_PAGE = {
    "foods": "foods.html",
    "food-detail": "food-detail.html",
    "conditions": "conditions.html",
    "compare": "compare.html",
    "substitutions": "substitutions.html",
    "meal-planner": "meal-planner.html",
    "discover": "discover.html",
};

function navigateToPage() {
    const pages = document.querySelectorAll("main > .page");
    if (pages.length <= 1) {
        return;
    }

    const pageId = location.hash.replace("#", "") || "home";

    if (LEGACY_HASH_TO_PAGE[pageId]) {
        window.location.href = LEGACY_HASH_TO_PAGE[pageId];
        return;
    }

    let pageFound = false;

    pages.forEach(page => {
        const active = page.id === pageId;
        page.classList.toggle("active", active);

        if (active) pageFound = true;
    });

    if (!pageFound) {
        document.getElementById("home")?.classList.add("active");
    }

    const morePages = new Set(["nutrition-tools", "food-diary", "discover"]);
    document.querySelectorAll(".main-navigation a").forEach(link => {
        const matchesPage = link.dataset.page === pageId;
        const matchesHome = !pageFound && link.getAttribute("data-file") === "index.html";
        link.classList.toggle("active", matchesPage || matchesHome);
    });

    const moreBtn = document.getElementById("nav-more-btn");
    if (moreBtn) {
        moreBtn.classList.toggle("active", morePages.has(pageId));
    }

    document.getElementById("main-navigation")
        ?.classList.remove("open");

    document.getElementById("mobile-menu-btn")
        ?.setAttribute("aria-expanded", "false");

    document.getElementById("nav-more-menu")
        ?.classList.remove("open");

    moreBtn?.setAttribute("aria-expanded", "false");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("hashchange", navigateToPage);


/* ==========================================
   5. MOBILE NAVIGATION
========================================== */

function setupMobileNavigation() {
    const button = document.getElementById("mobile-menu-btn");
    const navigation = document.getElementById("main-navigation");
    const moreBtn = document.getElementById("nav-more-btn");
    const moreMenu = document.getElementById("nav-more-menu");

    button?.addEventListener("click", () => {
        const opened = navigation.classList.toggle("open");

        button.setAttribute("aria-expanded", String(opened));
    });

    moreBtn?.addEventListener("click", (event) => {
        event.stopPropagation();
        const opened = moreMenu?.classList.toggle("open");
        moreBtn.setAttribute("aria-expanded", String(Boolean(opened)));
    });

    document.addEventListener("click", (event) => {
        if (moreMenu && !moreMenu.contains(event.target) && event.target !== moreBtn) {
            moreMenu.classList.remove("open");
            moreBtn?.setAttribute("aria-expanded", "false");
        }
    });
}


/* ==========================================
   6. DARK AND LIGHT THEME
========================================== */

function setupTheme() {
    const button = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem(STORAGE.theme);

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    updateThemeButton();

    button?.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        const theme = document.body.classList.contains("dark-mode")
            ? "dark"
            : "light";

        localStorage.setItem(STORAGE.theme, theme);

        updateThemeButton();
    });
}

function updateThemeButton() {
    const button = document.getElementById("theme-toggle");

    if (!button) return;

    button.textContent = document.body.classList.contains("dark-mode")
        ? "☀️"
        : "🌙";
}


/* ==========================================
   7. LANGUAGE SELECTION
========================================== */

const LANGUAGE_NAMES = {
    en: "English",
    ta: "Tamil",
    hi: "Hindi",
    te: "Telugu",
    ml: "Malayalam",
    kn: "Kannada",
    bn: "Bengali",
    mr: "Marathi"
};

function tr(key, fallback = "") {
    return window.NutriSmartI18n?.t(key) || fallback || key;
}

function setupLanguage() {
    const selector = document.getElementById("language-selector");

    if (!selector) return;

    const savedLanguage = localStorage.getItem(STORAGE.language) || "en";

    selector.value = savedLanguage;
    window.NutriSmartI18n?.applyTranslations(savedLanguage);

    selector.addEventListener("change", () => {
        const language = selector.value;

        localStorage.setItem(STORAGE.language, language);
        window.NutriSmartI18n?.applyTranslations(language);
        window.NutriSmartAuth?.renderAuthView();
        window.NutriSmartFoods?.renderCurrentView();
        window.NutriSmartConditions?.renderCurrentView();
        window.NutriSmartMealPlanner?.renderCurrentView();
        window.NutriSmartDiscover?.renderCurrentView();
        window.NutriSmartBot?.refreshLanguage();

        if (!window.NutriSmartMealPlanner && document.getElementById("meal-planner-interface")) setupMealPlanner();
        if (document.getElementById("nutrition-tools-interface")) setupNutritionTools();
        if (document.getElementById("food-diary-interface")) setupFoodDiary();
        if (document.getElementById("compare-interface")) setupComparison();
        const stateOpt = document.querySelector('#state-selector option[value=""]');
        if (stateOpt) {
            stateOpt.textContent = tr("loc_select_state", "Select State / UT");
        }
        const foodStateOpt = document.querySelector('#food-state option[value="all"]');
        if (foodStateOpt) {
            foodStateOpt.textContent = tr("foods_all_states", "All States / UTs");
        }

        const message = window.NutriSmartI18n?.t("lang_changed", language)
            || `${LANGUAGE_NAMES[language]} selected.`;

        showNotification(message);
    });
}


/* ==========================================
   8. LOCATION SYSTEM (28 STATES + 8 UTs)
========================================== */

const INDIAN_STATES_AND_UTS = [
    { code: "AP", name: "Andhra Pradesh" },
    { code: "AR", name: "Arunachal Pradesh" },
    { code: "AS", name: "Assam" },
    { code: "BR", name: "Bihar" },
    { code: "CG", name: "Chhattisgarh" },
    { code: "GA", name: "Goa" },
    { code: "GJ", name: "Gujarat" },
    { code: "HR", name: "Haryana" },
    { code: "HP", name: "Himachal Pradesh" },
    { code: "JH", name: "Jharkhand" },
    { code: "KA", name: "Karnataka" },
    { code: "KL", name: "Kerala" },
    { code: "MP", name: "Madhya Pradesh" },
    { code: "MH", name: "Maharashtra" },
    { code: "MN", name: "Manipur" },
    { code: "ML", name: "Meghalaya" },
    { code: "MZ", name: "Mizoram" },
    { code: "NL", name: "Nagaland" },
    { code: "OD", name: "Odisha" },
    { code: "PB", name: "Punjab" },
    { code: "RJ", name: "Rajasthan" },
    { code: "SK", name: "Sikkim" },
    { code: "TN", name: "Tamil Nadu" },
    { code: "TG", name: "Telangana" },
    { code: "TR", name: "Tripura" },
    { code: "UP", name: "Uttar Pradesh" },
    { code: "UK", name: "Uttarakhand" },
    { code: "WB", name: "West Bengal" },
    { code: "AN", name: "Andaman and Nicobar Islands" },
    { code: "CH", name: "Chandigarh" },
    { code: "DH", name: "Dadra and Nagar Haveli and Daman and Diu" },
    { code: "DL", name: "Delhi" },
    { code: "JK", name: "Jammu and Kashmir" },
    { code: "LA", name: "Ladakh" },
    { code: "LD", name: "Lakshadweep" },
    { code: "PY", name: "Puducherry" }
];
window.INDIAN_STATES_AND_UTS = INDIAN_STATES_AND_UTS;

function populateStateDropdown(selectElement, states, defaultLabel) {
    if (!selectElement) return;
    selectElement.innerHTML = "";
    const firstOption = document.createElement("option");
    firstOption.value = selectElement.id === "food-state" ? "all" : "";
    firstOption.textContent = defaultLabel;
    selectElement.appendChild(firstOption);

    states.forEach(state => {
        const option = document.createElement("option");
        option.value = state.code;
        option.textContent = state.name;
        selectElement.appendChild(option);
    });
}

function loadStates() {
    const stateSelector = document.getElementById("state-selector");
    const foodStateSelector = document.getElementById("food-state");

    if (!stateSelector && !foodStateSelector) return;

    const lang = localStorage.getItem(STORAGE.language) || "en";
    populateStateDropdown(
        stateSelector,
        INDIAN_STATES_AND_UTS,
        window.NutriSmartI18n?.t("loc_select_state", lang) || "Select State / UT"
    );
    populateStateDropdown(
        foodStateSelector,
        INDIAN_STATES_AND_UTS,
        window.NutriSmartI18n?.t("foods_all_states", lang) || "All States / UTs"
    );

    const saved = getData(STORAGE.location);

    if (saved?.stateCode && stateSelector) {
        stateSelector.value = saved.stateCode;
    }

    const districtInput = document.getElementById("district-input");
    if (districtInput && (saved?.districtName || saved?.districtCode)) {
        districtInput.value = saved.districtName || saved.districtCode;
    }

    if (saved?.city) {
        const cityInput = document.getElementById("city-input");
        if (cityInput) cityInput.value = saved.city;
    }
}

function updateLocationStatus(message) {
    const status = document.getElementById("location-status");

    if (status) status.textContent = message;
}

function setupLocation() {
    const stateSelector = document.getElementById("state-selector");
    const districtInput = document.getElementById("district-input");
    const cityInput = document.getElementById("city-input");

    if (!stateSelector) return;

    document.getElementById("save-location")
        ?.addEventListener("click", () => {

            const stateCode = stateSelector.value;
            const districtName = districtInput ? districtInput.value.trim() : "";
            const city = cityInput ? cityInput.value.trim() : "";

            if (!stateCode) {
                updateLocationStatus(
                    window.NutriSmartI18n?.t("loc_status_need_state")
                        || "Please select a state or Union Territory."
                );
                return;
            }

            const locationData = {
                stateCode,
                districtName,
                city,
                savedAt: new Date().toISOString()
            };

            saveData(STORAGE.location, locationData);

            const savedMsg = window.NutriSmartI18n?.t("loc_status_saved")
                || "Location saved successfully.";
            updateLocationStatus(savedMsg);

            showNotification(savedMsg);
        });

    document.getElementById("clear-location")
        ?.addEventListener("click", () => {

            localStorage.removeItem(STORAGE.location);

            stateSelector.value = "";
            if (districtInput) districtInput.value = "";
            if (cityInput) cityInput.value = "";

            updateLocationStatus(
                window.NutriSmartI18n?.t("loc_status_cleared") || "Saved location cleared."
            );
        });

    document.getElementById("detect-location")
        ?.addEventListener("click", detectCurrentLocation);
}

function detectCurrentLocation() {
    if (!navigator.geolocation) {
        updateLocationStatus(
            tr("loc_geo_unsupported", "Location detection is not supported by this browser.")
        );
        return;
    }

    updateLocationStatus(tr("loc_geo_requesting", "Requesting location permission..."));

    navigator.geolocation.getCurrentPosition(
        async position => {
            try {
                const result = await apiRequest(
                    "/locations/reverse-geocode",
                    {
                        method: "POST",
                        body: JSON.stringify({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude
                        })
                    }
                );

                const locationData = {
                    stateCode: result.stateCode || "",
                    districtName: result.district || result.districtCode || "",
                    city: result.city || "",
                    savedAt: new Date().toISOString()
                };

                saveData(STORAGE.location, locationData);

                loadStates();

                updateLocationStatus(
                    result.displayName || tr("loc_geo_detected", "Location detected.")
                );

            } catch (error) {
                updateLocationStatus(
                    tr("loc_geo_fallback", "Location detected, but reverse lookup service is unavailable. Please select your State / UT manually.")
                );
            }
        },

        error => {
            updateLocationStatus(
                error.code === 1
                    ? tr("loc_geo_denied", "Location permission was denied.")
                    : tr("loc_geo_error", "Unable to detect your location.")
            );
        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}


/* ==========================================
   9. EXPLORE FOODS (handled by foods.js)
========================================== */


/* ==========================================
   10. FOOD COMPARISON
========================================== */

async function setupComparison() {
    const container = document.getElementById("compare-interface");

    if (!container) return;

    container.innerHTML = `
        <div class="card">
            <h3>${tr("cmp_heading", "Select foods to compare")}</h3>

            <div class="grid-2">
                <select id="compare-food-one" aria-label="First food">
                    <option value="">${tr("cmp_first", "Select first food")}</option>
                </select>

                <select id="compare-food-two" aria-label="Second food">
                    <option value="">${tr("cmp_second", "Select second food")}</option>
                </select>
            </div>

            <button id="compare-button" type="button" class="primary-btn">
                ${tr("cmp_btn", "Compare Foods")}
            </button>

            <div id="compare-results"></div>
        </div>
    `;

    const refFoods = window.NUTRISMART_FOODS_DATA?.VERIFIED_FOODS || [];
    if (!foods.length && refFoods.length) {
        foods = refFoods;
    }

    const first = document.getElementById("compare-food-one");
    const second = document.getElementById("compare-food-two");

    foods.forEach(food => {
        [first, second].forEach(selector => {
            const option = document.createElement("option");
            option.value = food.slug || food.id;
            option.textContent = food.name;
            selector?.appendChild(option);
        });
    });

    const addSlug = new URLSearchParams(window.location.search).get("add");
    if (addSlug && first && foods.some(f => (f.slug || f.id) === addSlug)) {
        first.value = addSlug;
        const fallbackSecond = foods.find(f => (f.slug || f.id) !== addSlug);
        if (fallbackSecond && second) {
            second.value = fallbackSecond.slug || fallbackSecond.id;
            compareFoods();
        }
    }

    document.getElementById("compare-button")
        ?.addEventListener("click", compareFoods);
}

async function compareFoods() {
    const firstId = document.getElementById("compare-food-one")?.value;
    const secondId = document.getElementById("compare-food-two")?.value;

    const output = document.getElementById("compare-results");
    if (!output) return;

    if (!firstId || !secondId || firstId === secondId) {
        output.textContent = tr("cmp_need_two", "Select two different foods.");
        return;
    }

    const firstFood = foods.find(f => (f.slug || f.id) === firstId);
    const secondFood = foods.find(f => (f.slug || f.id) === secondId);
    const metaList = window.NUTRISMART_FOODS_DATA?.NUTRIENT_META || [];

    if (!firstFood || !secondFood || !metaList.length) {
        output.textContent = tr("cmp_unavailable", "Comparison data is unavailable.");
        return;
    }

    const fmt = (val, unit) => {
        if (val === null || val === undefined || Number.isNaN(Number(val))) {
            return tr("data_unavailable", "Data unavailable");
        }
        return `${Number(val).toFixed(2).replace(/\.?0+$/, "")} ${unit}`;
    };

    const wrapper = document.createElement("div");
    wrapper.className = "table-wrapper";

    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const header = document.createElement("tr");
    [tr("foods_nutrient_col", "Nutrient"), firstFood.name, secondFood.name].forEach(value => {
        const cell = document.createElement("th");
        cell.textContent = value;
        header.appendChild(cell);
    });
    thead.appendChild(header);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    const metaRows = [
        { label: tr("foods_serving", "Serving size"), a: firstFood.serving_label || tr("data_unavailable"), b: secondFood.serving_label || tr("data_unavailable") },
        ...metaList.map(m => ({
            label: tr(`nut_${m.code}`, m.name),
            a: fmt(firstFood.nutrients?.[m.code], m.unit),
            b: fmt(secondFood.nutrients?.[m.code], m.unit)
        }))
    ];

    metaRows.forEach(item => {
        const row = document.createElement("tr");
        [item.label, item.a, item.b].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            if (value === tr("data_unavailable", "Data unavailable")) {
                cell.className = "badge-unavailable";
            }
            row.appendChild(cell);
        });
        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    wrapper.appendChild(table);
    output.innerHTML = "";
    output.appendChild(wrapper);
}


/* ==========================================
   11. MEAL PLANNER
========================================== */

function setupMealPlanner() {
    const container = document.getElementById("meal-planner-interface");

    if (!container) return;

    container.innerHTML = `
        <div class="card">
            <form id="meal-planner-form">

                <label for="meal-budget">${tr("mp_budget", "Daily budget (₹)")}</label>
                <input id="meal-budget" type="number" min="1" required>

                <label for="meal-people">${tr("mp_people", "Number of people")}</label>
                <input id="meal-people" type="number" min="1" value="1" required>

                <label for="meal-diet">${tr("mp_diet", "Food preference")}</label>
                <select id="meal-diet">
                    <option value="vegetarian">${tr("diet_vegetarian", "Vegetarian")}</option>
                    <option value="non-vegetarian">${tr("diet_non_vegetarian", "Non-vegetarian")}</option>
                    <option value="vegan">${tr("diet_vegan", "Vegan")}</option>
                </select>

                <label for="meal-duration">${tr("mp_duration", "Plan duration")}</label>
                <select id="meal-duration">
                    <option value="1">${tr("mp_one_day", "One day")}</option>
                    <option value="7">${tr("mp_seven_days", "Seven days")}</option>
                </select>

                <label for="meal-allergies">${tr("mp_allergies", "Allergies / foods to avoid")}</label>
                <input id="meal-allergies" type="text">

                <button type="submit" class="primary-btn">
                    ${tr("mp_generate", "Generate Meal Plan")}
                </button>

            </form>

            <div id="meal-plan-results"></div>
        </div>
    `;

    document.getElementById("meal-planner-form")
        .addEventListener("submit", generateMealPlan);
}

async function generateMealPlan(event) {
    event.preventDefault();

    const output = document.getElementById("meal-plan-results");

    const locationData = getData(STORAGE.location, {});

    const requestData = {
        budget: Number(document.getElementById("meal-budget").value),
        people: Number(document.getElementById("meal-people").value),
        preference: document.getElementById("meal-diet").value,
        duration: Number(document.getElementById("meal-duration").value),
        allergies: document.getElementById("meal-allergies").value.trim(),
        location: locationData,
        language: localStorage.getItem(STORAGE.language) || "en"
    };

    if (requestData.budget <= 0 || requestData.people <= 0) {
        output.textContent = tr("mp_invalid", "Enter a valid budget and number of people.");
        return;
    }

    output.textContent = tr("mp_preparing", "Preparing your meal plan...");

    try {
        const result = await apiRequest("/meal-plans/generate", {
            method: "POST",
            body: JSON.stringify(requestData)
        });

        output.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = tr("mp_your_plan", "Your Meal Plan");

        const content = document.createElement("pre");
        content.textContent = JSON.stringify(result.plan, null, 2);

        output.append(heading, content);

    } catch (error) {
        output.textContent =
            tr("mp_unavailable", "Meal planning service is not connected or the required verified data is unavailable.");
    }
}


/* ==========================================
   12. NUTRIENT CALCULATOR
========================================== */

function setupNutritionTools() {
    const container =
        document.getElementById("nutrition-tools-interface");

    if (!container) return;

    container.innerHTML = `
        <div class="tool-card">
            <h3>Nutrient Calculator</h3>
            <p>Enter verified nutrient values per 100g and a serving quantity.</p>

            <form id="nutrient-calculator-form">
                <label for="nutrient-food-name">${tr("diary_food", "Food name")}</label>
                <input id="nutrient-food-name" type="text" required>

                <label for="nutrient-quantity">${tr("mp_total_qty", "Quantity")} (g)</label>
                <input id="nutrient-quantity" type="number" min="0.1" step="any" required>

                <label for="nutrient-energy">${tr("nut_energy_kcal", "Energy")} per 100g (kcal)</label>
                <input id="nutrient-energy" type="number" min="0" step="any" required>

                <label for="nutrient-protein">${tr("nut_protein_g", "Protein")} per 100g (g)</label>
                <input id="nutrient-protein" type="number" min="0" step="any" required>

                <label for="nutrient-carbohydrates">${tr("nut_carbs_g", "Carbohydrates")} per 100g (g)</label>
                <input id="nutrient-carbohydrates" type="number" min="0" step="any" required>

                <label for="nutrient-fat">${tr("nut_fat_g", "Fat")} per 100g (g)</label>
                <input id="nutrient-fat" type="number" min="0" step="any" required>

                <label for="nutrient-fibre">${tr("nut_fiber_g", "Fibre")} per 100g (g)</label>
                <input id="nutrient-fibre" type="number" min="0" step="any" required>

                <button class="primary-btn" type="submit">Calculate nutrients</button>
            </form>

            <div id="nutrient-calculator-result" aria-live="polite"></div>
        </div>
        <div class="tool-card">
            <h3>Age-group Nutrition Guidance</h3>
            <label for="nutrition-age-group">Select age or life stage</label>
            <select id="nutrition-age-group">
                <option value="">Select age or life stage</option>
                <option value="child">Children</option>
                <option value="teen">Adolescents</option>
                <option value="adult">Adults</option>
                <option value="pregnancy">Pregnancy</option>
                <option value="lactation">Lactation</option>
                <option value="senior">Senior citizens</option>
            </select>
            <button id="nutrition-guidance-button" class="secondary-btn" type="button">Get Guidance</button>
            <div id="nutrition-guidance-result" aria-live="polite"></div>
        </div>
    `;

    document.getElementById("nutrient-calculator-form")
        .addEventListener("submit", event => {
            event.preventDefault();

            const form = event.currentTarget;
            if (!form.reportValidity()) return;

            const quantity = Number(document.getElementById("nutrient-quantity").value);
            const nutrients = [
                [tr("nut_energy_kcal", "Energy"), "nutrient-energy", "kcal"],
                [tr("nut_protein_g", "Protein"), "nutrient-protein", "g"],
                [tr("nut_carbs_g", "Carbohydrates"), "nutrient-carbohydrates", "g"],
                [tr("nut_fat_g", "Fat"), "nutrient-fat", "g"],
                [tr("nut_fiber_g", "Fibre"), "nutrient-fibre", "g"]
            ];
            const output = document.getElementById("nutrient-calculator-result");
            const heading = document.createElement("h3");
            heading.textContent = `${document.getElementById("nutrient-food-name").value.trim()} (${quantity}g)`;
            const list = document.createElement("ul");

            nutrients.forEach(([label, inputId, unit]) => {
                const amountPer100g = Number(document.getElementById(inputId).value);
                const item = document.createElement("li");
                item.textContent = `${label}: ${(amountPer100g * quantity / 100).toFixed(2)} ${unit}`;
                list.appendChild(item);
            });

            output.replaceChildren(heading, list);
        });

    document.getElementById("nutrition-guidance-button")
        .addEventListener("click", () => {
            const guidanceByGroup = {
                child: ["Children", "Focus on varied meals, adequate energy, protein, fruits, vegetables and food hygiene. Use age-specific growth charts for assessment."],
                teen: ["Adolescents", "Support growth with balanced meals, iron-rich foods, calcium sources, protein and adequate energy."],
                adult: ["Adults", "Maintain a varied diet with whole grains, pulses, vegetables, fruits and appropriate protein and fat sources."],
                pregnancy: ["Pregnancy", "Follow antenatal nutrition guidance. Pay attention to dietary diversity and recommended prenatal care. Consult a qualified healthcare professional."],
                lactation: ["Lactation", "Prioritise adequate food, hydration and dietary diversity. Seek professional advice for individual requirements."],
                senior: ["Senior citizens", "Focus on protein-rich foods, fibre, hydration, calcium sources and foods that are easy to chew and digest."]
            };
            const group = document.getElementById("nutrition-age-group").value;
            const output = document.getElementById("nutrition-guidance-result");
            const guidance = guidanceByGroup[group];
            output.textContent = guidance
                ? `${guidance[0]}: ${guidance[1]} General educational guidance only.`
                : "Please select an age group.";
        });
}


/* ==========================================
   13. FOOD DIARY
========================================== */

function setupFoodDiary() {
    const container = document.getElementById("food-diary-interface");

    if (!container) return;

    container.innerHTML = `
        <div class="card">
            <h3>${tr("diary_add_title", "Add Food Entry")}</h3>

            <form id="diary-form">

                <label for="diary-food">${tr("diary_food", "Food name")}</label>
                <input id="diary-food" type="text" required>

                <label for="diary-meal">${tr("diary_meal", "Meal")}</label>
                <select id="diary-meal">
                    <option value="Breakfast">${tr("diary_breakfast", "Breakfast")}</option>
                    <option value="Lunch">${tr("diary_lunch", "Lunch")}</option>
                    <option value="Snack">${tr("diary_snack", "Snack")}</option>
                    <option value="Dinner">${tr("diary_dinner", "Dinner")}</option>
                </select>

                <label for="diary-portion">${tr("diary_portion", "Portion description")}</label>
                <input id="diary-portion" type="text" required>

                <button type="submit" class="primary-btn">
                    ${tr("diary_add_btn", "Add Entry")}
                </button>

            </form>

            <div id="diary-entries"></div>
        </div>
    `;

    document.getElementById("diary-form")
        .addEventListener("submit", addDiaryEntry);

    displayDiary();
}

function addDiaryEntry(event) {
    event.preventDefault();

    const entries = getData(STORAGE.diary, []);

    entries.push({
        id: crypto.randomUUID(),
        food: document.getElementById("diary-food").value.trim(),
        meal: document.getElementById("diary-meal").value,
        portion: document.getElementById("diary-portion").value.trim(),
        date: new Date().toISOString().slice(0, 10)
    });

    if (!saveData(STORAGE.diary, entries)) {
        showNotification(tr("diary_save_err", "Unable to save diary entry."));
        return;
    }

    event.target.reset();

    displayDiary();

    showNotification(tr("diary_added", "Food entry added."));
}

function displayDiary() {
    const container = document.getElementById("diary-entries");

    if (!container) return;

    const entries = getData(STORAGE.diary, []);
    const today = new Date().toISOString().slice(0, 10);

    const todayEntries = entries.filter(entry => entry.date === today);

    container.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = tr("diary_today", "Today's Entries");

    container.appendChild(heading);

    if (!todayEntries.length) {
        container.append(tr("diary_empty", "No food entries recorded today."));
        return;
    }

    const mealMap = {
        Breakfast: tr("diary_breakfast", "Breakfast"),
        Lunch: tr("diary_lunch", "Lunch"),
        Snack: tr("diary_snack", "Snack"),
        Dinner: tr("diary_dinner", "Dinner")
    };

    todayEntries.forEach(entry => {
        const row = document.createElement("div");
        row.className = "card";

        const details = document.createElement("p");
        details.textContent =
            `${mealMap[entry.meal] || entry.meal}: ${entry.food} — ${entry.portion}`;

        const remove = document.createElement("button");
        remove.textContent = tr("diary_delete", "Delete");
        remove.className = "secondary-btn";

        remove.addEventListener("click", () => {
            deleteDiaryEntry(entry.id);
        });

        row.append(details, remove);
        container.appendChild(row);
    });
}

function deleteDiaryEntry(id) {
    const entries = getData(STORAGE.diary, []);

    saveData(
        STORAGE.diary,
        entries.filter(entry => entry.id !== id)
    );

    displayDiary();
}


/* ==========================================
   15. SUPABASE AUTHENTICATION & PROFILE
========================================== */

function setupLogin() {
    if (window.NutriSmartAuth) {
        window.NutriSmartAuth.renderAuthView();
        return;
    }

    const container = document.getElementById("login-interface");
    if (!container) return;

    container.innerHTML = "";
    const card = document.createElement("div");
    card.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = "Account access";
    const msg = document.createElement("p");
    msg.textContent = "Authentication module is loading.";
    card.append(heading, msg);
    container.appendChild(card);
}


/* ==========================================
   16B. SUBSTITUTIONS
========================================== */

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function setupSubstitutionsPage() {
    const container = document.getElementById("substitutions-interface");
    if (!container) return;
    const foods = window.NUTRISMART_FOODS_DATA?.VERIFIED_FOODS || [];
    if (!foods.length) {
        container.innerHTML = '<div class="empty-state"><p>Verified food data is unavailable.</p></div>';
        return;
    }

    const options = foods.map(food =>
        `<option value="${escapeHtml(food.slug)}">${escapeHtml(food.name)}</option>`
    ).join("");
    container.innerHTML = `
        <div class="card">
            <form id="substitution-form">
                <label for="substitution-food">Choose a food</label>
                <select id="substitution-food">${options}</select>
                <label for="substitution-reason">Substitution reason</label>
                <select id="substitution-reason">
                    <option value="protein">Higher protein</option>
                    <option value="fiber">More fibre</option>
                    <option value="affordable">Budget-friendly option</option>
                    <option value="vegetarian">Vegetarian alternative</option>
                </select>
                <button type="submit" class="primary-btn">Find alternatives</button>
            </form>
            <div id="substitution-results" aria-live="polite"></div>
        </div>
    `;

    document.getElementById("substitution-form").addEventListener("submit", event => {
        event.preventDefault();
        const slug = document.getElementById("substitution-food").value;
        const reason = document.getElementById("substitution-reason").value;
        const original = foods.find(food => food.slug === slug);
        const originalCategory = original.category_slug;
        const compareVerifiedValues = (a, b, nutrientCode) => {
            const aValue = a.nutrients?.[nutrientCode];
            const bValue = b.nutrients?.[nutrientCode];
            const aAvailable = typeof aValue === "number" && Number.isFinite(aValue);
            const bAvailable = typeof bValue === "number" && Number.isFinite(bValue);
            if (aAvailable !== bAvailable) return aAvailable ? -1 : 1;
            return aAvailable ? bValue - aValue : 0;
        };
        let alternatives = foods.filter(food =>
            food.slug !== slug &&
            (!originalCategory || food.category_slug === originalCategory || reason === "affordable" || reason === "vegetarian")
        );
        if (reason === "protein") {
            alternatives.sort((a, b) => compareVerifiedValues(a, b, "protein_g"));
        } else if (reason === "fiber") {
            alternatives.sort((a, b) => compareVerifiedValues(a, b, "fiber_g"));
        } else if (reason === "vegetarian") {
            alternatives = alternatives.filter(food => food.dietary_type !== "non-vegetarian");
        }

        const results = alternatives.slice(0, 6);
        document.getElementById("substitution-results").innerHTML = results.length
            ? `<h3>Alternative candidates</h3>${results.map(food => `
                <article class="card">
                    <h4>${escapeHtml(food.name)}</h4>
                    <p>Protein: ${food.nutrients?.protein_g ?? "Data unavailable"} g · Fibre: ${food.nutrients?.fiber_g ?? "Data unavailable"} g per 100 g</p>
                    <p>Price data: ${window.NUTRISMART_FOODS_DATA?.VERIFIED_FOODS ? "Use the budget meal planner for verified prices" : "Data unavailable"}</p>
                </article>
            `).join("")}`
            : '<p class="error-message">No suitable verified alternatives were found.</p>';
    });
}

/* ==========================================
   16. INITIALIZE WEBSITE
========================================== */

async function initializeNutriSmart() {
    window.NutriSmartLayout?.init();

    setupMobileNavigation();
    setupTheme();
    setupLanguage();
    setupLocation();

    if (!window.NutriSmartMealPlanner) {
        setupMealPlanner();
    }
    setupNutritionTools();
    setupFoodDiary();
    setupLogin();
    setupSubstitutionsPage();

    navigateToPage();

    // Remove loading screen immediately once core shell is ready
    document.getElementById("loading-screen")?.remove();

    // Load only services relevant to the current page non-blockingly
    const tasks = [
        window.NutriSmartAuth?.init(),
        loadStates()
    ];

    if (window.NutriSmartFoods) {
        tasks.push(window.NutriSmartFoods.init());
    }
    if (window.NutriSmartConditions) {
        tasks.push(window.NutriSmartConditions.init());
    }
    if (window.NutriSmartMealPlanner) {
        tasks.push(window.NutriSmartMealPlanner.init());
    }
    if (window.NutriSmartDiscover) {
        tasks.push(window.NutriSmartDiscover.init());
    }
    if (window.NutriSmartBot) {
        tasks.push(window.NutriSmartBot.init());
    }
    if (document.getElementById("compare-interface")) {
        tasks.push(setupComparison());
    }
    await Promise.allSettled(tasks);
}

document.addEventListener("DOMContentLoaded", initializeNutriSmart);