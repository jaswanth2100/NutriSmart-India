/* ==========================================
   NUTRISMART INDIA — PUBLIC FRONTEND CONFIG
   Contains ONLY public URLs and publishable keys.
   Never place secret or service_role keys here.
   ========================================== */

"use strict";

window.NUTRISMART_CONFIG = {
    API_BASE_URL: "https://nutrismart-api.kit26jaswanthkaimlb044.workers.dev/api",
    SUPABASE_URL: "https://kpagifrbnzodmgszhypy.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_XLIWX6ktdjpXQDiwE5fzHA_Hrk4lTvz",
    SERVICES: {
        GEMINI: true,
        TAVILY: true,
        NUTRIBOT: true
    }
};
