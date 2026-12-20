/* ==========================================
   NUTRISMART INDIA — FEATURE 1: NUTRIBOT AI
   Connects securely to the Cloudflare Worker AI endpoint.
   Never stores or exposes AI API keys in frontend code.
   ========================================== */

"use strict";

(function () {
    const CHAT_HISTORY_KEY = "nutrismart_nutribot_history";
    const MAX_HISTORY_ITEMS = 20;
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

    let chatHistory = [];
    let isSubmitting = false;
    let serviceAvailable = true;
    let healthStatusKey = "nutribot_status_offline";
    let serviceAlertKey = "";
    let lastFailedQuestion = "";

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getLang() {
        return window.NutriSmartI18n?.getCurrentLanguage() || "en";
    }

    function getConfig() {
        const cfg = window.NUTRISMART_CONFIG || {};
        return {
            apiBase: (cfg.API_BASE_URL || "").replace(/\/$/, ""),
            geminiEnabled: Boolean(cfg.SERVICES?.GEMINI),
            nutribotEnabled: Boolean(cfg.SERVICES?.NUTRIBOT)
        };
    }

    function loadHistory() {
        try {
            const raw = localStorage.getItem(CHAT_HISTORY_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            chatHistory = Array.isArray(parsed)
                ? parsed.filter(m => m && (m.role === "user" || m.role === "model") && typeof m.text === "string")
                : [];
        } catch {
            chatHistory = [];
        }
    }

    function saveHistory() {
        try {
            const trimmed = chatHistory.slice(-MAX_HISTORY_ITEMS);
            chatHistory = trimmed;
            localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(trimmed));
        } catch (err) {
            console.warn("Unable to save NutriBot chat history:", err);
        }
    }

    function getSelectedStateName() {
        try {
            const saved = JSON.parse(localStorage.getItem("nutrismart_location") || "{}");
            if (!saved?.stateCode || !Array.isArray(window.INDIAN_STATES_AND_UTS)) return "";
            return window.INDIAN_STATES_AND_UTS.find(s => s.code === saved.stateCode)?.name || "";
        } catch {
            return "";
        }
    }

    function buildGroundedPrompt(question, lang, stateName) {
        const langName = LANGUAGE_NAMES[lang] || "English";
        const recent = chatHistory.slice(-4).map(m => `${m.role === "user" ? "User" : "NutriBot"}: ${m.text}`).join("\n");
        const regionLine = stateName ? `User state/UT: ${stateName}.` : "";
        return [
            "Role: You are NutriBot, an educational Indian nutrition assistant for NutriSmart India (SDG 2 - Zero Hunger).",
            `Reply clearly and concisely in ${langName}.`,
            regionLine,
            "Rules: (1) Educational nutrition information only — never diagnose diseases, prescribe medicines, or give medical treatment dosages; suggest consulting a doctor for health conditions. (2) Never invent exact nutrient values or prices; if exact verified numbers are needed, suggest checking NutriSmart Explore Foods or say 'Data unavailable'. (3) Focus on Indian foods, nutrients, budget meal planning, and healthy eating.",
            recent ? `Recent conversation:\n${recent}` : "",
            `Current question: ${question}`
        ].filter(Boolean).join("\n\n");
    }

    function renderFormattedAnswer(parent, text) {
        const lines = String(text || "").split(/\r?\n/);
        let currentList = null;

        lines.forEach(rawLine => {
            const line = rawLine.trim();
            if (!line) {
                currentList = null;
                return;
            }

            const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
            if (bulletMatch) {
                if (!currentList) {
                    currentList = document.createElement("ul");
                    currentList.className = "nutribot-list";
                    parent.appendChild(currentList);
                }
                const li = document.createElement("li");
                li.textContent = bulletMatch[1].replace(/\*\*/g, "");
                currentList.appendChild(li);
                return;
            }

            currentList = null;
            const p = document.createElement("p");
            p.textContent = line.replace(/\*\*/g, "");
            parent.appendChild(p);
        });
    }

    function renderStarterChips() {
        const container = document.getElementById("nutribot-starter-chips");
        if (!container) return;

        container.innerHTML = "";
        const keys = [
            "nutribot_q1",
            "nutribot_q2",
            "nutribot_q3",
            "nutribot_q4"
        ];

        keys.forEach(key => {
            const text = t(key);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "pill-tab";
            btn.textContent = text;
            btn.addEventListener("click", () => {
                const input = document.getElementById("nutribot-input");
                if (input) {
                    input.value = text;
                    input.focus();
                }
            });
            container.appendChild(btn);
        });
    }

    function renderMessages() {
        const container = document.getElementById("nutribot-messages");
        if (!container) return;

        container.innerHTML = "";

        if (!chatHistory.length) {
            const welcome = document.createElement("div");
            welcome.className = "nutribot-msg nutribot-msg-bot";

            const role = document.createElement("span");
            role.className = "nutribot-msg-role";
            role.textContent = "🌿 NutriBot";

            const body = document.createElement("div");
            body.className = "nutribot-msg-body";
            const p = document.createElement("p");
            p.textContent = t("nutribot_welcome");
            body.appendChild(p);

            welcome.append(role, body);
            container.appendChild(welcome);
            return;
        }

        chatHistory.forEach(msg => {
            const item = document.createElement("div");
            item.className = `nutribot-msg ${msg.role === "user" ? "nutribot-msg-user" : "nutribot-msg-bot"}`;

            const role = document.createElement("span");
            role.className = "nutribot-msg-role";
            role.textContent = msg.role === "user" ? t("nutribot_you") : "🌿 NutriBot";

            const body = document.createElement("div");
            body.className = "nutribot-msg-body";

            if (msg.role === "user") {
                const p = document.createElement("p");
                p.textContent = msg.text;
                body.appendChild(p);
            } else {
                renderFormattedAnswer(body, msg.text);
            }

            item.append(role, body);
            container.appendChild(item);
        });

        container.scrollTop = container.scrollHeight;
    }

    function showServiceAlert(message, allowRetry = false) {
        const alertBox = document.getElementById("nutribot-service-alert");
        if (!alertBox) return;

        if (!message) {
            alertBox.hidden = true;
            alertBox.innerHTML = "";
            return;
        }

        alertBox.hidden = false;
        alertBox.className = "error-message nutribot-alert";
        alertBox.innerHTML = "";

        const span = document.createElement("span");
        span.textContent = message;
        alertBox.appendChild(span);

        if (allowRetry && lastFailedQuestion) {
            const retryBtn = document.createElement("button");
            retryBtn.type = "button";
            retryBtn.className = "secondary-btn nutribot-retry-btn";
            retryBtn.textContent = t("nutribot_retry");
            retryBtn.addEventListener("click", () => sendQuestion(lastFailedQuestion, true));
            alertBox.appendChild(retryBtn);
        }
    }

    function setLoading(loading) {
        isSubmitting = loading;
        const loader = document.getElementById("nutribot-loading");
        const sendBtn = document.getElementById("nutribot-send-btn");
        const input = document.getElementById("nutribot-input");

        if (loader) loader.hidden = !loading;
        if (sendBtn) sendBtn.disabled = loading || !serviceAvailable;
        if (input) input.disabled = loading;
    }

    async function checkWorkerHealth() {
        const badge = document.getElementById("nutribot-status-badge");
        const cfg = getConfig();

        if (!cfg.nutribotEnabled || !cfg.geminiEnabled || !cfg.apiBase) {
            serviceAvailable = false;
            healthStatusKey = "nutribot_status_disabled";
            serviceAlertKey = "nutribot_err_disabled";
            if (badge) {
                badge.className = "badge badge-unavailable";
                badge.textContent = t(healthStatusKey);
            }
            showServiceAlert(t(serviceAlertKey));
            if (!isSubmitting) setLoading(false);
            return;
        }

        try {
            const request = window.NutriSmartFetch || fetch;
            const res = await request(`${cfg.apiBase}/health`, { method: "GET" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            if (data?.geminiConfigured === false) {
                serviceAvailable = false;
                healthStatusKey = "nutribot_status_offline";
                serviceAlertKey = "nutribot_err_unavailable";
                if (badge) {
                    badge.className = "badge badge-unavailable";
                    badge.textContent = t(healthStatusKey);
                }
                showServiceAlert(t(serviceAlertKey));
            } else {
                serviceAvailable = true;
                healthStatusKey = "nutribot_status_online";
                serviceAlertKey = "";
                if (badge) {
                    badge.className = "badge";
                    badge.textContent = t(healthStatusKey);
                }
                serviceAlertKey = "";
                showServiceAlert("");
            }
        } catch {
            serviceAvailable = true; // Allow user attempt in case /health was transient
            healthStatusKey = "nutribot_status_offline";
            serviceAlertKey = "nutribot_err_unavailable";
            if (badge) {
                badge.className = "badge badge-accent";
                badge.textContent = t(healthStatusKey);
            }
            showServiceAlert(t(serviceAlertKey));
        }
        if (!isSubmitting) setLoading(false);
    }

    async function sendQuestion(questionText, isRetry = false) {
        const question = String(questionText || "").trim();
        if (!question || isSubmitting) return;

        const cfg = getConfig();
        if (!cfg.nutribotEnabled || !cfg.geminiEnabled || !cfg.apiBase) {
            showServiceAlert(t("nutribot_err_disabled"));
            return;
        }

        showServiceAlert("");
        setLoading(true);

        const lang = getLang();
        const stateName = getSelectedStateName();
        const prompt = buildGroundedPrompt(question, lang, stateName);
        const recentHistory = chatHistory.slice(-6);

        if (!isRetry) {
            chatHistory.push({ role: "user", text: question, at: new Date().toISOString() });
            saveHistory();
            renderMessages();
        }

        try {
            const requestBody = {
                    prompt,
                    question,
                    mode: "nutribot",
                    language: lang,
                    stateName,
                    history: recentHistory
                };

            const request = window.NutriSmartFetch || fetch;
            let response = await request(`${cfg.apiBase}/ai/ask`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody)
            });

            if (response.status === 404) {
                response = await request(`${cfg.apiBase}/nutribot/chat`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestBody)
                });
            }

            const contentType = response.headers.get("content-type") || "";
            const data = contentType.includes("application/json") ? await response.json() : null;

            if (!response.ok || !data?.success || !data?.answer) {
                serviceAlertKey = response.status === 429
                    ? "nutribot_err_rate_limit"
                    : "nutribot_err_unavailable";
                throw new Error(t(serviceAlertKey));
            }

            lastFailedQuestion = "";
            serviceAlertKey = "";
            chatHistory.push({ role: "model", text: data.answer, at: new Date().toISOString() });
            saveHistory();
            renderMessages();
        } catch (error) {
            lastFailedQuestion = question;
            if (!serviceAlertKey) serviceAlertKey = "nutribot_err_unavailable";
            showServiceAlert(t(serviceAlertKey) || error?.message || t("nutribot_err_unavailable"), true);
        } finally {
            setLoading(false);
        }
    }

    function bindEvents() {
        const form = document.getElementById("nutribot-form");
        const input = document.getElementById("nutribot-input");
        const clearBtn = document.getElementById("nutribot-clear-btn");

        form?.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!input) return;
            const q = input.value.trim();
            if (!q) return;
            input.value = "";
            await sendQuestion(q);
        });

        input?.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                form?.requestSubmit();
            }
        });

        clearBtn?.addEventListener("click", () => {
            chatHistory = [];
            lastFailedQuestion = "";
            serviceAlertKey = "";
            localStorage.removeItem(CHAT_HISTORY_KEY);
            showServiceAlert("");
            renderMessages();
            if (typeof window.showNotification === "function") {
                window.showNotification(t("nutribot_cleared"));
            }
        });
    }

    function refreshLanguage() {
        if (!document.getElementById("nutribot-messages")) return;
        renderStarterChips();
        renderMessages();
        showServiceAlert(serviceAlertKey ? t(serviceAlertKey) : "", Boolean(lastFailedQuestion));
        const badge = document.getElementById("nutribot-status-badge");
        if (badge) {
            badge.textContent = t(healthStatusKey);
            badge.className = healthStatusKey === "nutribot_status_online"
                ? "badge"
                : healthStatusKey === "nutribot_status_disabled"
                    ? "badge badge-unavailable"
                    : "badge badge-accent";
        }
    }

    async function init() {
        if (!document.getElementById("nutribot-messages")) return;
        loadHistory();
        renderStarterChips();
        renderMessages();
        bindEvents();
        await checkWorkerHealth();
    }

    window.NutriSmartBot = {
        init,
        refreshLanguage
    };
})();
