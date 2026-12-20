/* ==========================================
   NUTRISMART INDIA — SHARED PAGE SHELL (HEADER & FOOTER)
   Renders consistent navigation across all separate HTML pages.
   ========================================== */

"use strict";

(function () {
    function getCurrentPageFile() {
        const file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
        return file === "" ? "index.html" : file;
    }

    function renderSharedHeader() {
        const header = document.getElementById("site-header");
        if (!header || header.children.length > 0) return;

        header.innerHTML = `
            <a href="index.html" class="logo" aria-label="NutriSmart India Home">
                <span class="logo-icon">🌿</span>
                <div>
                    <h2>NutriSmart</h2>
                    <small>INDIA</small>
                </div>
            </a>

            <button id="mobile-menu-btn" class="mobile-menu-btn"
                    type="button" aria-label="Open navigation" aria-expanded="false">
                ☰
            </button>

            <nav id="main-navigation" class="main-navigation" aria-label="Primary navigation">
                <a href="index.html" data-file="index.html" data-i18n="nav_home">Home</a>
                <a href="foods.html" data-file="foods.html" data-i18n="nav_foods">Explore Foods</a>
                <a href="conditions.html" data-file="conditions.html" data-i18n="nav_conditions">Conditions</a>
                <a href="compare.html" data-file="compare.html" data-i18n="nav_compare">Compare</a>
                <a href="substitutions.html" data-file="substitutions.html" data-i18n="nav_substitutions">Substitutions</a>
                <a href="meal-planner.html" data-file="meal-planner.html" data-i18n="nav_meal_planner">Meal Planner</a>
                <a href="nutribot.html" data-file="nutribot.html" data-i18n="nav_nutribot">NutriBot AI</a>
                <a href="location.html" data-file="location.html">Location</a>

                <div class="nav-dropdown">
                    <button type="button" id="nav-more-btn" class="nav-more-btn" aria-expanded="false" aria-haspopup="true">
                        <span data-i18n="nav_more">More</span> ▾
                    </button>
                    <div id="nav-more-menu" class="nav-dropdown-menu" role="menu">
                        <a href="index.html#nutrition-tools" data-page="nutrition-tools" data-i18n="nav_tools" role="menuitem">Nutrition Tools</a>
                        <a href="index.html#food-diary" data-page="food-diary" data-i18n="nav_diary" role="menuitem">Food Diary</a>
                        <a href="discover.html" data-file="discover.html" data-i18n="nav_discover" role="menuitem">Discover</a>
                    </div>
                </div>
            </nav>

            <div class="header-actions">
                <select id="language-selector" aria-label="Select language">
                    <option value="en">English</option>
                    <option value="ta">தமிழ்</option>
                    <option value="hi">हिन्दी</option>
                    <option value="te">తెలుగు</option>
                    <option value="ml">മലയാളം</option>
                    <option value="kn">ಕನ್ನಡ</option>
                    <option value="bn">বাংলা</option>
                    <option value="mr">मराठी</option>
                </select>

                <button id="theme-toggle" type="button" aria-label="Toggle theme">
                    🌙
                </button>

                <a href="login.html" id="header-auth-btn" class="login-btn" data-i18n="nav_login">Login</a>
            </div>
        `;
    }

    function renderSharedFooter() {
        const footer = document.getElementById("site-footer");
        if (!footer || footer.children.length > 0) return;

        footer.innerHTML = `
            <div class="footer-brand">
                <h2>🌿 NutriSmart India</h2>
                <p data-i18n="brand_tagline">Making Every Food Choice Count.</p>
                <p class="footer-slogan" data-i18n="brand_slogan">Eat Smart. Live Healthy. End Malnutrition.</p>
            </div>

            <div class="footer-links">
                <a href="foods.html" data-i18n="nav_foods">Explore Foods</a>
                <a href="conditions.html" data-i18n="nav_conditions">Conditions</a>
                <a href="compare.html" data-i18n="nav_compare">Compare</a>
                <a href="substitutions.html" data-i18n="nav_substitutions">Substitutions</a>
                <a href="meal-planner.html" data-i18n="nav_meal_planner">Meal Planner</a>
                <a href="discover.html" data-i18n="nav_discover">Discover</a>
                <a href="nutribot.html" data-i18n="nav_nutribot">NutriBot AI</a>
                <a href="location.html">Location</a>
            </div>

            <p data-i18n="footer_sdg">
                An educational nutrition platform supporting SDG 2 – Zero Hunger.
            </p>

            <p class="disclaimer" data-i18n="footer_disclaimer">
                Educational Notice: NutriSmart India provides nutrition education only and does not diagnose diseases, prescribe treatments, or replace professional medical advice.
            </p>

            <p class="copyright" data-i18n="footer_copy">
                © 2026 NutriSmart India. All rights reserved.
            </p>
        `;
    }

    function highlightActiveNav() {
        const currentFile = getCurrentPageFile();
        const matchFile = currentFile === "food-detail.html" ? "foods.html" : currentFile;

        document.querySelectorAll(".main-navigation a[data-file]").forEach(link => {
            const isMatch = link.getAttribute("data-file") === matchFile;
            if (currentFile !== "index.html" || !window.location.hash || window.location.hash === "#home") {
                link.classList.toggle("active", isMatch);
            } else {
                link.classList.remove("active");
            }
        });
    }

    window.NutriSmartLayout = {
        getCurrentPageFile,
        init() {
            renderSharedHeader();
            renderSharedFooter();
            highlightActiveNav();
        }
    };
})();
