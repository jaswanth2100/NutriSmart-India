/* ==========================================
   NUTRISMART INDIA — SUPABASE AUTH MODULE
   Uses ONLY public SUPABASE_URL & SUPABASE_ANON_KEY.
   Never place service_role or private keys here.
   ========================================== */

"use strict";

(function () {
    let supabaseClient = null;
    let currentSession = null;
    let currentUser = null;
    let currentProfile = null;
    let currentPreferences = null;
    let activeTab = "login"; // 'login' | 'register' | 'forgot' | 'recovery'
    let authStatusMessage = { text: "", type: "info" };
    let initialized = false;
    let initPromise = null;
    let supabaseLibraryPromise = null;
    let profileLoadForUserId = null;
    let profilePreferencesError = "";
    let lastDispatchedUserId = null;
    let hasDispatchedAuthState = false;
    let clientReadyResolvers = [];
    let authServiceError = "";
    let authLoading = false;

    function t(key) {
        return window.NutriSmartI18n?.t(key) || key;
    }

    function getAuthErrorMessage(error, fallback) {
        const message = typeof error?.message === "string" ? error.message : "";
        if (/failed to fetch|networkerror|load failed/i.test(message)) {
            return "Could not connect to Supabase. Verify SUPABASE_URL and check the network, then retry.";
        }
        return message || fallback;
    }

    function getConfig() {
        const cfg = window.NUTRISMART_CONFIG || {};
        return {
            url: typeof cfg.SUPABASE_URL === "string" ? cfg.SUPABASE_URL.trim() : "",
            anonKey: typeof cfg.SUPABASE_ANON_KEY === "string" ? cfg.SUPABASE_ANON_KEY.trim() : ""
        };
    }

    function hasConfig() {
        const { url, anonKey } = getConfig();
        if (!url || !anonKey || /service[_-]?role|sb_secret/i.test(anonKey)) return false;

        try {
            const parsedUrl = new URL(url);
            return parsedUrl.protocol === "https:"
                || (parsedUrl.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsedUrl.hostname));
        } catch {
            return false;
        }
    }

    function isConfigured() {
        return hasConfig() && Boolean(window.supabase?.createClient);
    }

    function loadSupabaseLibrary() {
        if (window.supabase?.createClient) return Promise.resolve();
        if (supabaseLibraryPromise) return supabaseLibraryPromise;

        supabaseLibraryPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            let settled = false;
            const timeout = setTimeout(() => {
                if (settled) return;
                settled = true;
                script.remove();
                reject(new Error("The secure sign-in library took too long to load."));
            }, 8000);

            script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
            script.async = true;
            script.onload = () => {
                if (settled) return;
                settled = true;
                clearTimeout(timeout);
                if (window.supabase?.createClient) {
                    resolve();
                } else {
                    reject(new Error("The secure sign-in library did not initialize."));
                }
            };
            script.onerror = () => {
                if (settled) return;
                settled = true;
                clearTimeout(timeout);
                reject(new Error("The secure sign-in library could not be loaded."));
            };
            document.head.appendChild(script);
        }).catch(error => {
            supabaseLibraryPromise = null;
            throw error;
        });

        return supabaseLibraryPromise;
    }

    function getRedirectUrl() {
        return `${window.location.origin}${window.location.pathname}`;
    }

    function notify(msg) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg);
        }
    }

    function setStatus(text, type = "info") {
        authStatusMessage = { text, type };
    }

    function updateHeaderAuthButton() {
        const btn = document.getElementById("header-auth-btn");
        if (!btn) return;

        if (currentUser) {
            const label = currentProfile?.full_name?.trim()
                || currentUser.user_metadata?.full_name?.trim()
                || t("auth_header_account");
            btn.textContent = `👤 ${label}`;
            btn.removeAttribute("data-i18n");
            btn.classList.add("logged-in");
        } else {
            btn.setAttribute("data-i18n", "nav_login");
            btn.textContent = t("nav_login");
            btn.classList.remove("logged-in");
        }
    }

    function dispatchAuthChange(force = false) {
        const userId = currentUser?.id || null;
        if (!force && hasDispatchedAuthState && userId === lastDispatchedUserId) return;

        hasDispatchedAuthState = true;
        lastDispatchedUserId = userId;
        window.dispatchEvent(new CustomEvent("nutrismart:authchange", {
            detail: {
                user: currentUser,
                session: currentSession,
                profile: currentProfile,
                preferences: currentPreferences
            }
        }));
    }

    function shouldLoadUserProfile() {
        return Boolean(
            document.getElementById("login-interface")
            || document.getElementById("meal-planner-interface")
            || document.getElementById("discover-interface")
        );
    }

    function loadProfileWhenNeeded() {
        const userId = currentUser?.id;
        if (!userId || !shouldLoadUserProfile() || profileLoadForUserId === userId) return;

        profileLoadForUserId = userId;
        loadUserProfileAndPreferences().then(() => {
            if (currentUser?.id !== userId) return;
            updateHeaderAuthButton();
            renderAuthView();
            dispatchAuthChange(true);
        }).catch(err => {
            profileLoadForUserId = null;
            console.warn("Profile/preferences lookup skipped:", err);
        });
    }

    async function loadUserProfileAndPreferences() {
        if (!supabaseClient || !currentUser) {
            currentProfile = null;
            currentPreferences = null;
            return;
        }

        const userId = currentUser.id;
        try {
            const [profileRes, prefRes] = await Promise.all([
                supabaseClient
                    .from("profiles")
                    .select("id, full_name, audience_group, preferred_language, state_code, district_name, city, theme")
                    .eq("id", userId)
                    .maybeSingle(),
                supabaseClient
                    .from("user_preferences")
                    .select("dietary_type, allergies, default_daily_budget_inr, household_size")
                    .eq("user_id", userId)
                    .maybeSingle()
            ]);

            if (currentUser?.id !== userId) return;
            if (!profileRes.error && profileRes.data) {
                currentProfile = profileRes.data;
            }
            if (!prefRes.error && prefRes.data) {
                currentPreferences = prefRes.data;
            }
            const lookupError = profileRes.error || prefRes.error;
            profilePreferencesError = lookupError
                ? getAuthErrorMessage(lookupError, "Account preferences could not be loaded.")
                : "";
            if (lookupError) {
                console.warn("Profile/preferences lookup failed:", lookupError);
            }
        } catch (err) {
            console.warn("Profile/preferences lookup skipped:", err);
            profilePreferencesError = getAuthErrorMessage(err, "Account preferences could not be loaded.");
        }
    }

    function createStatusBanner(message, type) {
        if (!message) return null;
        const box = document.createElement("div");
        box.className = type === "error"
            ? "error-message"
            : type === "success"
                ? "auth-success-banner"
                : "disclaimer-banner";
        box.setAttribute("role", "status");
        box.textContent = message;
        return box;
    }

    function createInputGroup(id, labelKey, type = "text", opts = {}) {
        const wrapper = document.createElement("div");
        wrapper.className = "form-field";

        const label = document.createElement("label");
        label.setAttribute("for", id);
        label.textContent = t(labelKey);

        const input = document.createElement("input");
        input.id = id;
        input.type = type;
        if (opts.required) input.required = true;
        if (opts.minLength) input.minLength = opts.minLength;
        if (opts.min !== undefined) input.min = String(opts.min);
        if (opts.max !== undefined) input.max = String(opts.max);
        if (opts.step !== undefined) input.step = String(opts.step);
        if (opts.autocomplete) input.autocomplete = opts.autocomplete;
        if (opts.placeholder) input.placeholder = opts.placeholder;
        if (opts.value !== undefined && opts.value !== null) input.value = String(opts.value);

        wrapper.append(label, input);
        return { wrapper, input };
    }

    function createSelectGroup(id, labelKey, options, selectedValue = "") {
        const wrapper = document.createElement("div");
        wrapper.className = "form-field";

        const label = document.createElement("label");
        label.setAttribute("for", id);
        label.textContent = t(labelKey);

        const select = document.createElement("select");
        select.id = id;

        options.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            select.appendChild(option);
        });

        if (selectedValue) select.value = selectedValue;
        wrapper.append(label, select);
        return { wrapper, select };
    }

    function renderUnconfiguredNotice(container) {
        const card = document.createElement("div");
        card.className = "card auth-card";

        const title = document.createElement("h3");
        title.textContent = t("auth_config_needed_title");

        const desc = document.createElement("p");
        desc.textContent = t("auth_config_needed_desc");

        const guestNote = document.createElement("div");
        guestNote.className = "disclaimer-banner";
        guestNote.textContent = t("auth_guest_note");

        card.append(title, desc, guestNote);
        container.appendChild(card);
    }

    function renderRecoveryForm(container) {
        const card = document.createElement("div");
        card.className = "card auth-card";

        const heading = document.createElement("h3");
        heading.textContent = t("auth_reset_title");

        const desc = document.createElement("p");
        desc.textContent = t("auth_reset_desc");

        const form = document.createElement("form");
        const pw1 = createInputGroup("auth-recovery-pw", "auth_new_password", "password", {
            required: true,
            minLength: 8,
            autocomplete: "new-password"
        });
        const pw2 = createInputGroup("auth-recovery-pw2", "auth_confirm_password", "password", {
            required: true,
            minLength: 8,
            autocomplete: "new-password"
        });

        const submit = document.createElement("button");
        submit.type = "submit";
        submit.className = "primary-btn";
        submit.textContent = t("auth_btn_update_pw");

        form.append(pw1.wrapper, pw2.wrapper, submit);

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const password = pw1.input.value;
            const confirm = pw2.input.value;

            if (password.length < 8) {
                setStatus(t("auth_err_pw_short"), "error");
                renderAuthView();
                return;
            }
            if (password !== confirm) {
                setStatus(t("auth_err_pw_mismatch"), "error");
                renderAuthView();
                return;
            }

            submit.disabled = true;
            try {
                const { error } = await supabaseClient.auth.updateUser({ password });
                if (error) {
                    setStatus(getAuthErrorMessage(error, "Password update is temporarily unavailable."), "error");
                } else {
                    activeTab = "login";
                    setStatus(t("auth_msg_pw_updated"), "success");
                    notify(t("auth_msg_pw_updated"));
                }
            } catch (error) {
                setStatus(getAuthErrorMessage(error, "Password update is temporarily unavailable."), "error");
            } finally {
                submit.disabled = false;
                renderAuthView();
            }
        });

        card.append(heading, desc);
        const banner = createStatusBanner(authStatusMessage.text, authStatusMessage.type);
        if (banner) card.appendChild(banner);
        card.appendChild(form);
        container.appendChild(card);
    }

    function renderGuestAuthForms(container) {
        const card = document.createElement("div");
        card.className = "card auth-card";

        const guestNote = document.createElement("div");
        guestNote.className = "disclaimer-banner";
        guestNote.textContent = t("auth_guest_note");
        card.appendChild(guestNote);

        const tabs = document.createElement("div");
        tabs.className = "pill-tabs";
        [
            { id: "login", key: "auth_tab_login" },
            { id: "register", key: "auth_tab_register" },
            { id: "forgot", key: "auth_tab_forgot" }
        ].forEach(tab => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `pill-tab${activeTab === tab.id ? " active" : ""}`;
            btn.textContent = t(tab.key);
            btn.addEventListener("click", () => {
                activeTab = tab.id;
                setStatus("", "info");
                renderAuthView();
            });
            tabs.appendChild(btn);
        });
        card.appendChild(tabs);

        const banner = createStatusBanner(authStatusMessage.text, authStatusMessage.type);
        if (banner) card.appendChild(banner);

        if (activeTab === "login") {
            const form = document.createElement("form");
            const emailField = createInputGroup("auth-login-email", "auth_email", "email", {
                required: true,
                autocomplete: "email"
            });
            const pwField = createInputGroup("auth-login-pw", "auth_password", "password", {
                required: true,
                autocomplete: "current-password"
            });

            const submit = document.createElement("button");
            submit.type = "submit";
            submit.className = "primary-btn";
            submit.textContent = t("auth_btn_signin");

            const resendBtn = document.createElement("button");
            resendBtn.type = "button";
            resendBtn.className = "secondary-btn";
            resendBtn.textContent = t("auth_btn_resend");
            resendBtn.addEventListener("click", async () => {
                const email = emailField.input.value.trim();
                if (!email) {
                    setStatus("Enter your email address first.", "error");
                    renderAuthView();
                    return;
                }
                resendBtn.disabled = true;
                try {
                    const { error } = await supabaseClient.auth.resend({
                        type: "signup",
                        email,
                        options: { emailRedirectTo: getRedirectUrl() }
                    });
                    setStatus(
                        error ? getAuthErrorMessage(error, "The verification email could not be sent.") : t("auth_msg_verify_resent"),
                        error ? "error" : "success"
                    );
                } catch (error) {
                    setStatus(getAuthErrorMessage(error, "The verification email could not be sent."), "error");
                } finally {
                    resendBtn.disabled = false;
                    renderAuthView();
                }
            });

            form.append(emailField.wrapper, pwField.wrapper, submit, resendBtn);
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                submit.disabled = true;
                try {
                    const { error } = await supabaseClient.auth.signInWithPassword({
                        email: emailField.input.value.trim(),
                        password: pwField.input.value
                    });
                    if (error) {
                        setStatus(getAuthErrorMessage(error, "Sign-in is temporarily unavailable."), "error");
                    } else {
                        setStatus(t("auth_msg_logged_in"), "success");
                        notify(t("auth_msg_logged_in"));
                    }
                } catch (error) {
                    setStatus(getAuthErrorMessage(error, "Sign-in is temporarily unavailable."), "error");
                } finally {
                    submit.disabled = false;
                    renderAuthView();
                }
            });
            card.appendChild(form);
        } else if (activeTab === "register") {
            const form = document.createElement("form");
            const nameField = createInputGroup("auth-reg-name", "auth_full_name", "text", {
                required: true,
                autocomplete: "name"
            });
            const emailField = createInputGroup("auth-reg-email", "auth_email", "email", {
                required: true,
                autocomplete: "email"
            });
            const audienceField = createSelectGroup(
                "auth-reg-audience",
                "auth_audience",
                [
                    { value: "adult", label: t("auth_audience_adult") },
                    { value: "college_student", label: t("auth_audience_student") }
                ],
                "adult"
            );
            const pwField = createInputGroup("auth-reg-pw", "auth_password", "password", {
                required: true,
                minLength: 8,
                autocomplete: "new-password"
            });
            const confirmField = createInputGroup("auth-reg-pw2", "auth_confirm_password", "password", {
                required: true,
                minLength: 8,
                autocomplete: "new-password"
            });

            const submit = document.createElement("button");
            submit.type = "submit";
            submit.className = "primary-btn";
            submit.textContent = t("auth_btn_register");

            form.append(
                nameField.wrapper,
                emailField.wrapper,
                audienceField.wrapper,
                pwField.wrapper,
                confirmField.wrapper,
                submit
            );

            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const password = pwField.input.value;
                const confirm = confirmField.input.value;

                if (password.length < 8) {
                    setStatus(t("auth_err_pw_short"), "error");
                    renderAuthView();
                    return;
                }
                if (password !== confirm) {
                    setStatus(t("auth_err_pw_mismatch"), "error");
                    renderAuthView();
                    return;
                }

                submit.disabled = true;
                try {
                    const { data, error } = await supabaseClient.auth.signUp({
                        email: emailField.input.value.trim(),
                        password,
                        options: {
                            emailRedirectTo: getRedirectUrl(),
                            data: {
                                full_name: nameField.input.value.trim(),
                                audience_group: audienceField.select.value
                            }
                        }
                    });
                    if (error) {
                        setStatus(getAuthErrorMessage(error, "Registration is temporarily unavailable."), "error");
                    } else if (data?.session) {
                        setStatus(t("auth_msg_logged_in"), "success");
                        notify(t("auth_msg_logged_in"));
                    } else {
                        setStatus(t("auth_msg_registered"), "success");
                        notify(t("auth_msg_registered"));
                    }
                } catch (error) {
                    setStatus(getAuthErrorMessage(error, "Registration is temporarily unavailable."), "error");
                } finally {
                    submit.disabled = false;
                    renderAuthView();
                }
            });
            card.appendChild(form);
        } else if (activeTab === "forgot") {
            const form = document.createElement("form");
            const emailField = createInputGroup("auth-forgot-email", "auth_email", "email", {
                required: true,
                autocomplete: "email"
            });
            const submit = document.createElement("button");
            submit.type = "submit";
            submit.className = "primary-btn";
            submit.textContent = t("auth_btn_forgot");

            form.append(emailField.wrapper, submit);
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                submit.disabled = true;
                try {
                    const { error } = await supabaseClient.auth.resetPasswordForEmail(
                        emailField.input.value.trim(),
                        { redirectTo: getRedirectUrl() }
                    );
                    if (error) {
                        setStatus(getAuthErrorMessage(error, "Password reset is temporarily unavailable."), "error");
                    } else {
                        setStatus(t("auth_msg_reset_sent"), "success");
                        notify(t("auth_msg_reset_sent"));
                    }
                } catch (error) {
                    setStatus(getAuthErrorMessage(error, "Password reset is temporarily unavailable."), "error");
                } finally {
                    submit.disabled = false;
                    renderAuthView();
                }
            });
            card.appendChild(form);
        }

        container.appendChild(card);
    }

    function renderSignedInProfile(container) {
        const wrapper = document.createElement("div");
        wrapper.className = "grid-2";

        // Account Overview Card
        const accountCard = document.createElement("div");
        accountCard.className = "card";

        const accTitle = document.createElement("h3");
        accTitle.textContent = currentProfile?.full_name || currentUser.email;

        const emailLine = document.createElement("p");
        emailLine.textContent = `Email: ${currentUser.email}`;

        const verifiedBadge = document.createElement("span");
        verifiedBadge.className = "badge";
        verifiedBadge.textContent = currentUser.email_confirmed_at
            ? "Verified Account"
            : "Pending Email Verification";

        const logoutBtn = document.createElement("button");
        logoutBtn.type = "button";
        logoutBtn.className = "secondary-btn auth-logout-btn";
        logoutBtn.textContent = t("auth_btn_logout");
        logoutBtn.addEventListener("click", async () => {
            logoutBtn.disabled = true;
            try {
                const { error } = await supabaseClient.auth.signOut();
                if (error) {
                    setStatus(getAuthErrorMessage(error, "Sign-out is temporarily unavailable."), "error");
                } else {
                    setStatus(t("auth_msg_logged_out"), "success");
                    notify(t("auth_msg_logged_out"));
                }
            } catch (error) {
                setStatus(getAuthErrorMessage(error, "Sign-out is temporarily unavailable."), "error");
            } finally {
                logoutBtn.disabled = false;
                renderAuthView();
            }
        });

        accountCard.append(accTitle, emailLine, verifiedBadge, logoutBtn);

        // Profile & Preferences Card
        const profileCard = document.createElement("div");
        profileCard.className = "card";

        const profTitle = document.createElement("h3");
        profTitle.textContent = t("auth_profile_heading");
        profileCard.appendChild(profTitle);

        const profileError = createStatusBanner(profilePreferencesError, "error");
        if (profileError) profileCard.appendChild(profileError);

        const banner = createStatusBanner(authStatusMessage.text, authStatusMessage.type);
        if (banner) profileCard.appendChild(banner);

        const form = document.createElement("form");
        const nameField = createInputGroup("prof-name", "auth_full_name", "text", {
            value: currentProfile?.full_name || currentUser.user_metadata?.full_name || ""
        });
        const audienceField = createSelectGroup(
            "prof-audience",
            "auth_audience",
            [
                { value: "adult", label: t("auth_audience_adult") },
                { value: "college_student", label: t("auth_audience_student") }
            ],
            currentProfile?.audience_group || "adult"
        );

        const stateOptions = [{ value: "", label: t("loc_select_state") }];
        if (Array.isArray(window.INDIAN_STATES_AND_UTS)) {
            window.INDIAN_STATES_AND_UTS.forEach(s => {
                stateOptions.push({ value: s.code, label: s.name });
            });
        }
        const stateField = createSelectGroup(
            "prof-state",
            "loc_select_state",
            stateOptions,
            currentProfile?.state_code || ""
        );

        const dietField = createSelectGroup(
            "prof-diet",
            "auth_dietary_type",
            [
                { value: "vegetarian", label: "Vegetarian" },
                { value: "non-vegetarian", label: "Non-vegetarian" },
                { value: "vegan", label: "Vegan" },
                { value: "eggetarian", label: "Eggetarian" }
            ],
            currentPreferences?.dietary_type || "vegetarian"
        );

        const budgetField = createInputGroup("prof-budget", "auth_budget_label", "number", {
            min: 1,
            step: "1",
            value: currentPreferences?.default_daily_budget_inr ?? ""
        });

        const householdField = createInputGroup("prof-household", "auth_household_label", "number", {
            min: 1,
            max: 20,
            value: currentPreferences?.household_size ?? 1
        });

        const allergiesField = createInputGroup("prof-allergies", "auth_allergies_label", "text", {
            value: Array.isArray(currentPreferences?.allergies)
                ? currentPreferences.allergies.join(", ")
                : ""
        });

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "primary-btn";
        saveBtn.textContent = t("auth_btn_save_profile");

        form.append(
            nameField.wrapper,
            audienceField.wrapper,
            stateField.wrapper,
            dietField.wrapper,
            budgetField.wrapper,
            householdField.wrapper,
            allergiesField.wrapper,
            saveBtn
        );

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            saveBtn.disabled = true;

            const lang = localStorage.getItem("nutrismart_language") || "en";
            const allergies = allergiesField.input.value
                .split(",")
                .map(s => s.trim())
                .filter(Boolean);
            const budgetVal = budgetField.input.value.trim();

            try {
                const [profUpd, prefUpd] = await Promise.all([
                    supabaseClient.from("profiles").upsert({
                        id: currentUser.id,
                        full_name: nameField.input.value.trim(),
                        audience_group: audienceField.select.value,
                        preferred_language: lang,
                        state_code: stateField.select.value || null
                    }),
                    supabaseClient.from("user_preferences").upsert({
                        user_id: currentUser.id,
                        dietary_type: dietField.select.value,
                        default_daily_budget_inr: budgetVal ? Number(budgetVal) : null,
                        household_size: Number(householdField.input.value) || 1,
                        allergies
                    }, { onConflict: "user_id" })
                ]);

                if (profUpd.error || prefUpd.error) {
                    setStatus(getAuthErrorMessage(
                        profUpd.error || prefUpd.error,
                        "Profile changes could not be saved."
                    ), "error");
                } else {
                    await loadUserProfileAndPreferences();
                    updateHeaderAuthButton();
                    dispatchAuthChange();
                    setStatus(t("auth_msg_profile_saved"), "success");
                    notify(t("auth_msg_profile_saved"));
                }
            } catch (error) {
                setStatus(getAuthErrorMessage(error, "Profile changes could not be saved."), "error");
            } finally {
                saveBtn.disabled = false;
                renderAuthView();
            }
        });

        profileCard.appendChild(form);
        wrapper.append(accountCard, profileCard);
        container.appendChild(wrapper);
    }

    function renderAuthView() {
        const container = document.getElementById("login-interface");
        if (!container) return;

        container.innerHTML = "";

        if (!hasConfig()) {
            renderUnconfiguredNotice(container);
            return;
        }

        if (!supabaseClient) {
            const banner = document.createElement("div");
            banner.className = authServiceError ? "error-message" : "disclaimer-banner";
            banner.setAttribute("role", authServiceError ? "alert" : "status");
            banner.textContent = authServiceError
                || window.NutriSmartI18n?.t("auth_loading")
                || "Connecting securely to your account...";
            container.appendChild(banner);

            if (authServiceError) {
                const retry = document.createElement("button");
                retry.type = "button";
                retry.className = "secondary-btn";
                retry.textContent = window.NutriSmartI18n?.t("data_retry") || "Retry";
                retry.addEventListener("click", () => {
                    authServiceError = "";
                    void init();
                }, { once: true });
                container.appendChild(retry);
            }
            return;
        }

        if (activeTab === "recovery") {
            renderRecoveryForm(container);
            return;
        }

        if (currentUser) {
            renderSignedInProfile(container);
        } else {
            renderGuestAuthForms(container);
        }
    }

    async function initializeAuth() {
        if (!hasConfig()) {
            updateHeaderAuthButton();
            renderAuthView();
            initialized = true;
            return null;
        }

        authLoading = true;
        authServiceError = "";
        renderAuthView();

        try {
            await loadSupabaseLibrary();
        } catch (error) {
            authLoading = false;
            authServiceError = window.NutriSmartI18n?.t("auth_load_error")
                || "The secure sign-in service could not be loaded.";
            console.warn("Supabase client unavailable:", error);
            updateHeaderAuthButton();
            renderAuthView();
            return null;
        }

        const isRecoveryUrl = window.location.hash.includes("type=recovery")
            || window.location.search.includes("type=recovery");

        const { url, anonKey } = getConfig();
        supabaseClient = window.supabase.createClient(url, anonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            },
            global: {
                fetch: window.NutriSmartFetch || window.fetch.bind(window)
            }
        });
        initialized = true;
        authLoading = false;
        clientReadyResolvers.splice(0).forEach(resolve => resolve(supabaseClient));

        supabaseClient.auth.onAuthStateChange((event, session) => {
            const previousUserId = currentUser?.id || null;
            currentSession = session || null;
            currentUser = session?.user || null;

            if (event === "PASSWORD_RECOVERY") {
                activeTab = "recovery";
                window.location.hash = "#login";
            } else if (event === "SIGNED_IN") {
                if (activeTab === "login" || activeTab === "register") {
                    setStatus("", "info");
                }
                if (previousUserId !== currentUser?.id) {
                    currentProfile = null;
                    currentPreferences = null;
                    profileLoadForUserId = null;
                    profilePreferencesError = "";
                }
            } else if (event === "SIGNED_OUT") {
                currentProfile = null;
                currentPreferences = null;
                profileLoadForUserId = null;
                profilePreferencesError = "";
                activeTab = "login";
            }

            updateHeaderAuthButton();
            renderAuthView();
            dispatchAuthChange();
            loadProfileWhenNeeded();
        });

        updateHeaderAuthButton();
        renderAuthView();

        try {
            const { data, error } = await supabaseClient.auth.getSession();
            if (error) {
                console.warn("Unable to refresh the saved authentication session:", error);
            }
            currentSession = data?.session || currentSession || null;
            currentUser = currentSession?.user || null;
        } catch (error) {
            console.warn("Unable to read the saved authentication session:", error);
            currentSession = null;
            currentUser = null;
        }

        if (isRecoveryUrl && currentSession) {
            activeTab = "recovery";
            window.location.hash = "#login";
        }

        updateHeaderAuthButton();
        renderAuthView();
        dispatchAuthChange();
        loadProfileWhenNeeded();
        return supabaseClient;
    }

    function init() {
        if (initialized) return Promise.resolve(supabaseClient);
        if (initPromise) return initPromise;

        initPromise = initializeAuth().finally(() => {
            if (!initialized) initPromise = null;
        });
        return initPromise;
    }

    function whenClientReady() {
        if (supabaseClient) return Promise.resolve(supabaseClient);

        let resolveClient;
        const clientPromise = new Promise(resolve => {
            resolveClient = resolve;
            clientReadyResolvers.push(resolve);
        });
        const initTask = init();

        return Promise.race([
            clientPromise,
            initTask.then(() => supabaseClient)
        ]).finally(() => {
            clientReadyResolvers = clientReadyResolvers.filter(resolve => resolve !== resolveClient);
        });
    }

    function requireAuth(message = "Please sign in to save personal data.") {
        if (currentUser) return true;
        notify(message);
        if (document.getElementById("login-interface")) {
            window.location.hash = "#login";
        } else {
            window.location.href = "login.html";
        }
        return false;
    }

    window.NutriSmartAuth = {
        init,
        whenReady: whenClientReady,
        isConfigured,
        getClient: () => supabaseClient,
        getSession: () => currentSession,
        getUser: () => currentUser,
        getAccessToken: () => currentSession?.access_token || null,
        getProfile: () => currentProfile,
        getPreferences: () => currentPreferences,
        renderAuthView,
        requireAuth
    };
})();
