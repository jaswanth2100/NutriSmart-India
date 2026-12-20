const rateLimitStore = new Map();

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const rawAllowed = (env.ALLOWED_ORIGINS || "").trim();

  let allowOrigin = "*";
  if (rawAllowed) {
    const allowedList = rawAllowed.split(",").map(s => s.trim()).filter(Boolean);
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    if (origin && (allowedList.includes(origin) || isLocal)) {
      allowOrigin = origin;
    } else if (allowedList.length > 0) {
      allowOrigin = allowedList[0];
    }
  }

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

function response(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

function checkRateLimit(request, limit = 30, windowMs = 60_000) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count += 1;
  return true;
}

async function verifySupabaseUser(request, env) {
  const supabaseUrl = (env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || "").trim();
  if (!supabaseUrl || !supabaseAnonKey) {
    return { configured: false, user: null };
  }

  const authHeader = request.headers.get("Authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return { configured: true, user: null };
  }

  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: "GET",
    headers: {
      "apikey": supabaseAnonKey,
      "Authorization": `Bearer ${match[1].trim()}`
    }
  });

  if (!res.ok) {
    return { configured: true, user: null };
  }

  const user = await res.json();
  return { configured: true, user };
}

const LANGUAGE_LABELS = {
  en: "English",
  ta: "Tamil",
  hi: "Hindi",
  te: "Telugu",
  ml: "Malayalam",
  kn: "Kannada",
  bn: "Bengali",
  mr: "Marathi"
};

function buildNutriBotSystemInstruction(language = "en", stateName = "") {
  const langLabel = LANGUAGE_LABELS[language] || "English";
  const regionNote = stateName ? `The user's selected region/state is ${stateName}.` : "";
  return [
    "You are NutriBot, the educational nutrition assistant for NutriSmart India (supporting SDG 2: Zero Hunger).",
    "Help users understand Indian foods, nutrients, budget-friendly meal planning, and everyday healthy eating.",
    `Always reply clearly and concisely in ${langLabel}.`,
    regionNote,
    "STRICT SAFETY & ACCURACY RULES:",
    "1. Educational only: NEVER diagnose diseases, prescribe medications, or give clinical treatment dosages. Recommend consulting a qualified doctor or registered dietitian for medical concerns.",
    "2. NEVER invent or guess exact nutrient numbers, calories, food prices, or statistics. If an exact lab value or local price is not verified, say 'Data unavailable' or direct the user to NutriSmart's Explore Foods page.",
    "3. Prefer guidance consistent with ICMR-NIN Dietary Guidelines for Indians 2024 and ICMR-NIN Indian Food Composition Tables 2017."
  ].filter(Boolean).join(" ");
}

async function askGemini(prompt, env, options = {}) {
  if (!env.GEMINI_API_KEY) {
    const err = new Error("AI service is not configured on the server.");
    err.status = 503;
    throw err;
  }

  const contents = [];
  if (Array.isArray(options.history)) {
    options.history.slice(-6).forEach(turn => {
      if (turn && typeof turn.text === "string" && turn.text.trim()) {
        const role = turn.role === "model" ? "model" : "user";
        contents.push({
          role,
          parts: [{ text: turn.text.trim().slice(0, 1500) }]
        });
      }
    });
  }
  contents.push({
    role: "user",
    parts: [{ text: prompt }]
  });

  const payload = { contents };
  if (options.useNutriBotRules) {
    payload.systemInstruction = {
      parts: [{ text: buildNutriBotSystemInstruction(options.language, options.stateName) }]
    };
  }

  const result = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY
      },
      body: JSON.stringify(payload)
    }
  );

  let data = null;
  try {
    data = await result.json();
  } catch {
    data = null;
  }

  if (!result.ok) {
    const err = new Error("AI service is temporarily unavailable.");
    err.status = result.status === 429 ? 429 : 502;
    throw err;
  }

  return data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("") || "No response received.";
}

async function searchTavily(query, env) {
  if (!env.TAVILY_API_KEY) {
    throw new Error("Tavily API key is not configured.");
  }

  const result = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      api_key: env.TAVILY_API_KEY,
      query,
      search_depth: "basic",
      max_results: 5,
      include_answer: true
    })
  });

  const data = await result.json();

  if (!result.ok) {
    throw new Error("Tavily search failed.");
  }

  return data;
}

const INDIAN_STATE_NAME_TO_CODE = {
  "andhra pradesh": "AP",
  "arunachal pradesh": "AR",
  "assam": "AS",
  "bihar": "BR",
  "chhattisgarh": "CG",
  "goa": "GA",
  "gujarat": "GJ",
  "haryana": "HR",
  "himachal pradesh": "HP",
  "jharkhand": "JH",
  "karnataka": "KA",
  "kerala": "KL",
  "madhya pradesh": "MP",
  "maharashtra": "MH",
  "manipur": "MN",
  "meghalaya": "ML",
  "mizoram": "MZ",
  "nagaland": "NL",
  "odisha": "OD",
  "orissa": "OD",
  "punjab": "PB",
  "rajasthan": "RJ",
  "sikkim": "SK",
  "tamil nadu": "TN",
  "telangana": "TG",
  "tripura": "TR",
  "uttar pradesh": "UP",
  "uttarakhand": "UK",
  "west bengal": "WB",
  "andaman and nicobar islands": "AN",
  "chandigarh": "CH",
  "dadra and nagar haveli and daman and diu": "DH",
  "delhi": "DL",
  "nct of delhi": "DL",
  "jammu and kashmir": "JK",
  "ladakh": "LA",
  "lakshadweep": "LD",
  "puducherry": "PY",
  "pondicherry": "PY"
};

async function reverseGeocodeIndia(latitude, longitude) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&addressdetails=1`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "NutriSmartIndia/1.0 (https://nutrismart.india)"
    }
  });

  if (!res.ok) {
    throw new Error("Reverse geocoding failed.");
  }

  const data = await res.json();
  const addr = data.address || {};
  const stateName = (addr.state || addr.state_district || "").trim();
  const stateCode = INDIAN_STATE_NAME_TO_CODE[stateName.toLowerCase()] || "";
  const district = (addr.state_district || addr.county || "").trim();
  const city = (addr.city || addr.town || addr.village || addr.suburb || "").trim();

  return {
    stateCode,
    stateName,
    district,
    city,
    displayName: [city, district, stateName].filter(Boolean).join(", ")
  };
}

const GOOGLE_PLACE_CATEGORY_LABELS = {
  food: "Food markets and groceries",
  government: "Government food access",
  health: "Nutrition and healthcare",
  fitness: "Healthy lifestyle and essential services",
  water: "Drinking water facilities",
  education: "Schools and colleges",
  essential: "Banks and public facilities"
};

async function googlePlacesTextSearch(env, textQuery, latitude, longitude, radiusMeters = 5000) {
  if (!env.GOOGLE_MAPS_API_KEY) {
    const err = new Error("Google Places API is not configured on the server.");
    err.status = 503;
    throw err;
  }

  const payload = {
    textQuery,
    maxResultCount: 20,
    regionCode: "IN"
  };
  if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
    payload.locationBias = {
      circle: {
        center: { latitude, longitude },
        radius: radiusMeters
      }
    };
  }

  const result = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": env.GOOGLE_MAPS_API_KEY,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.internationalPhoneNumber,places.regularOpeningHours"
    },
    body: JSON.stringify(payload)
  });

  let data = null;
  try {
    data = await result.json();
  } catch {
    data = null;
  }
  if (!result.ok) {
    const err = new Error("Google Places search is temporarily unavailable.");
    err.status = result.status === 429 ? 429 : 502;
    throw err;
  }
  return Array.isArray(data?.places) ? data.places : [];
}

function calculateDistanceKm(originLatitude, originLongitude, placeLatitude, placeLongitude) {
  const toRadians = value => value * Math.PI / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(placeLatitude - originLatitude);
  const dLon = toRadians(placeLongitude - originLongitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(originLatitude)) * Math.cos(toRadians(placeLatitude)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Check whether the backend is running
      if (path === "/api/health" && request.method === "GET") {
        return response({
          success: true,
          service: "NutriSmart India API",
          geminiConfigured: Boolean(env.GEMINI_API_KEY),
          nutribotConfigured: Boolean(env.GEMINI_API_KEY),
          tavilyConfigured: Boolean(env.TAVILY_API_KEY),
          placesConfigured: Boolean(env.GOOGLE_MAPS_API_KEY),
          supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY)
        }, 200, corsHeaders);
      }

      // Verify Supabase JWT session on the backend
      if (path === "/api/auth/me" && request.method === "GET") {
        const auth = await verifySupabaseUser(request, env);
        if (!auth.configured) {
          return response({ success: false, error: "Supabase auth is not configured." }, 503, corsHeaders);
        }
        if (!auth.user) {
          return response({ success: false, error: "Unauthorized." }, 401, corsHeaders);
        }
        return response({
          success: true,
          user: {
            id: auth.user.id,
            email: auth.user.email
          }
        }, 200, corsHeaders);
      }

      // Reverse geocode coordinates within India via OpenStreetMap Nominatim
      if (path === "/api/locations/reverse-geocode" && request.method === "POST") {
        if (!checkRateLimit(request, 20, 60_000)) {
          return response({ success: false, error: "Rate limit exceeded. Please try again shortly." }, 429, corsHeaders);
        }

        const body = await request.json();
        const lat = Number(body.latitude);
        const lon = Number(body.longitude);

        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return response({ success: false, error: "Valid latitude and longitude are required." }, 400, corsHeaders);
        }

        const geo = await reverseGeocodeIndia(lat, lon);
        return response({ success: true, ...geo }, 200, corsHeaders);
      }

      // Google Places API (New) search through the server. API key never reaches the browser.
      if (path === "/api/locations/search" && request.method === "POST") {
        if (!checkRateLimit(request, 20, 60_000)) {
          return response({ success: false, error: "Rate limit exceeded. Please try again shortly." }, 429, corsHeaders);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return response({ success: false, error: "Invalid JSON request body." }, 400, corsHeaders);
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return response({ success: false, error: "Invalid JSON request body." }, 400, corsHeaders);
        }

        const hasLatitude = body.latitude !== undefined && body.latitude !== null && body.latitude !== "";
        const hasLongitude = body.longitude !== undefined && body.longitude !== null && body.longitude !== "";
        if (hasLatitude !== hasLongitude) {
          return response({ success: false, error: "Both latitude and longitude are required." }, 400, corsHeaders);
        }

        const query = typeof body.query === "string" ? body.query.trim().slice(0, 300) : "";
        if (!query && !hasLatitude) {
          return response({ success: false, error: "A location is required." }, 400, corsHeaders);
        }

        let latitude;
        let longitude;
        let location;
        if (hasLatitude) {
          latitude = Number(body.latitude);
          longitude = Number(body.longitude);
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
              latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            return response({ success: false, error: "Valid latitude and longitude are required." }, 400, corsHeaders);
          }
          location = {
            name: query || "Current location",
            latitude,
            longitude
          };
        }

        const categories = Array.isArray(body.categories) ? body.categories : [];
        const validCategories = [...new Set(categories.filter(category =>
          Object.prototype.hasOwnProperty.call(GOOGLE_PLACE_CATEGORY_LABELS, category)
        ))];
        if (!validCategories.length) {
          return response({ success: false, error: "Select at least one service category." }, 400, corsHeaders);
        }

        if (!location) {
          const locationPlaces = await googlePlacesTextSearch(env, `${query}, India`, null, null, 5000);
          if (!locationPlaces.length) {
            return response({ success: false, error: "Location not found. Try another city, district or PIN code." }, 404, corsHeaders);
          }

          const matchedLocation = locationPlaces[0];
          latitude = Number(matchedLocation.location?.latitude);
          longitude = Number(matchedLocation.location?.longitude);
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            return response({ success: false, error: "The location coordinates are unavailable." }, 404, corsHeaders);
          }
          location = {
            name: matchedLocation.formattedAddress || matchedLocation.displayName?.text || query,
            latitude,
            longitude
          };
        }

        const categoryQueries = {
          food: "vegetable market fruit market supermarket grocery store",
          government: "PDS fair price ration shop Anganwadi centre",
          health: "hospital primary health centre clinic pharmacy",
          fitness: "gym yoga centre park walking track",
          water: "drinking water facility public park",
          education: "school college university",
          essential: "bank ATM bus station public transport"
        };

        const unique = new Map();
        for (const category of validCategories) {
          const nearbyLocation = hasLatitude
            ? `${latitude}, ${longitude}`
            : query;
          const places = await googlePlacesTextSearch(
            env,
            `${categoryQueries[category]} near ${nearbyLocation}, India`,
            latitude,
            longitude,
            8000
          );
          for (const place of places) {
            if (!place.id || unique.has(place.id)) continue;
            const placeLatitude = Number(place.location?.latitude);
            const placeLongitude = Number(place.location?.longitude);
            if (!Number.isFinite(placeLatitude) || !Number.isFinite(placeLongitude)) continue;
            const distanceKm = calculateDistanceKm(latitude, longitude, placeLatitude, placeLongitude);
            unique.set(place.id, {
              id: place.id,
              name: place.displayName?.text || "Unnamed place",
              category: GOOGLE_PLACE_CATEGORY_LABELS[category],
              address: place.formattedAddress || "Address not available",
              phone: place.internationalPhoneNumber || "Not listed",
              openingHours: place.regularOpeningHours?.weekdayDescriptions?.join("; ") || "Not listed",
              rating: typeof place.rating === "number" ? place.rating : null,
              latitude: placeLatitude,
              longitude: placeLongitude,
              distanceKm: Number(distanceKm.toFixed(1)),
              directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(placeLatitude + "," + placeLongitude)}`
            });
          }
        }

        return response({
          success: true,
          location,
          places: [...unique.values()].sort((a, b) =>
            (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999)
          )
        }, 200, corsHeaders);
      }

      // AI Budget Meal Generator endpoint (selects ONLY from verified template IDs)
      if (path === "/api/meal-plans/generate" && request.method === "POST") {
        if (!checkRateLimit(request, 20, 60_000)) {
          return response({ success: false, error: "Rate limit exceeded. Please try again shortly." }, 429, corsHeaders);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return response({ success: false, error: "Invalid JSON request body." }, 400, corsHeaders);
        }

        const duration = Number(body.duration) === 7 ? 7 : 1;
        const budget = Number(body.budget);
        const people = Math.max(1, Math.min(20, Number(body.people) || 1));
        if (!Number.isFinite(budget) || budget <= 0) {
          return response({ success: false, error: "A positive daily budget is required." }, 400, corsHeaders);
        }

        const candidates = body.candidates || {};
        const slots = ["breakfast", "lunch", "evening_snack", "dinner"];
        for (const s of slots) {
          if (!Array.isArray(candidates[s]) || candidates[s].length === 0) {
            return response({ success: false, error: `No verified meal candidates available for ${s}.` }, 400, corsHeaders);
          }
        }

        const langLabel = LANGUAGE_LABELS[body.language] || "English";
        const aiPrompt = [
          `You are helping organize a ${duration}-day Indian meal plan for ${people} person(s) with a daily budget of INR ${budget}, dietary preference "${body.preference || "vegetarian"}", style "${body.foodStyle || "balanced"}", region "${body.region || "Pan-India"}", avoiding "${body.allergies || "none"}".`,
          `Choose ONLY from these verified meal template IDs (avoid repeating IDs across days in a 7-day plan whenever possible):`,
          JSON.stringify(candidates),
          `Return STRICT JSON only with no markdown fences: {"days":[{"day":1,"breakfast":"<id>","lunch":"<id>","evening_snack":"<id>","dinner":"<id>"}],"tip":"<1 short educational tip in ${langLabel}>"}.`,
          `Never invent IDs, nutrient values, or prices.`
        ].join("\n");

        try {
          const raw = await askGemini(aiPrompt, env, { useNutriBotRules: false });
          const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
          const parsed = JSON.parse(cleaned);
          if (!Array.isArray(parsed?.days) || parsed.days.length !== duration) {
            throw new Error("Invalid AI plan shape.");
          }
          return response({
            success: true,
            source: "ai",
            selection: parsed
          }, 200, corsHeaders);
        } catch (aiErr) {
          return response({
            success: false,
            error: "AI meal selection unavailable."
          }, 503, corsHeaders);
        }
      }

      // Gemini AI / NutriBot endpoint
      if ((path === "/api/ai/ask" || path === "/api/nutribot/chat") && request.method === "POST") {
        if (!checkRateLimit(request, 25, 60_000)) {
          return response({ success: false, error: "Rate limit exceeded. Please try again shortly." }, 429, corsHeaders);
        }

        let body;
        try {
          body = await request.json();
        } catch {
          return response({ success: false, error: "Invalid JSON request body." }, 400, corsHeaders);
        }

        const userText = (typeof body.question === "string" && body.question.trim())
          ? body.question.trim()
          : (typeof body.prompt === "string" ? body.prompt.trim() : "");

        if (!userText || userText.length > 4000) {
          return response({ success: false, error: "A valid prompt (max 4000 characters) is required." }, 400, corsHeaders);
        }

        const answer = await askGemini(userText, env, {
          useNutriBotRules: path === "/api/nutribot/chat" || body.mode === "nutribot",
          language: typeof body.language === "string" ? body.language : "en",
          stateName: typeof body.stateName === "string" ? body.stateName.slice(0, 80) : "",
          history: Array.isArray(body.history) ? body.history : []
        });

        return response({
          success: true,
          answer
        }, 200, corsHeaders);
      }

      // Tavily web search endpoint
      if (path === "/api/search" && request.method === "POST") {
        if (!checkRateLimit(request, 25, 60_000)) {
          return response({ success: false, error: "Rate limit exceeded. Please try again shortly." }, 429, corsHeaders);
        }

        const body = await request.json();

        if (!body.query || typeof body.query !== "string" || body.query.trim().length > 400) {
          return response({ success: false, error: "A valid search query (max 400 characters) is required." }, 400, corsHeaders);
        }

        const results = await searchTavily(body.query.trim(), env);

        return response({
          success: true,
          results
        }, 200, corsHeaders);
      }

      return response({ success: false, error: "API route not found." }, 404, corsHeaders);

    } catch (error) {
      console.error("Worker error:", error);
      const status = Number.isInteger(error?.status) ? error.status : 500;
      const safeMessage = status >= 500 && status !== 502 && status !== 503
        ? "Unable to process request right now."
        : (error?.message || "Unable to process request right now.");
      return response({
        success: false,
        error: safeMessage
      }, status, corsHeaders);
    }
  }
};
