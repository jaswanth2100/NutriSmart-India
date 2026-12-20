"use strict";

const locationInput = document.getElementById("locationInput");
const searchBtn = document.getElementById("searchBtn");
const gpsBtn = document.getElementById("gpsBtn");
const filterBtn = document.getElementById("filterBtn");
const statusText = document.getElementById("status");
const resultsBox = document.getElementById("results");
const resultCount = document.getElementById("resultCount");
const locationState = document.getElementById("locationState");
const locationDistrict = document.getElementById("locationDistrict");
const locationCity = document.getElementById("locationCity");
const locationPin = document.getElementById("locationPin");

let currentLocation = null;
let isSearching = false;
const API_BASE = (window.NUTRISMART_CONFIG?.API_BASE_URL || "/api").replace(/\/$/, "");
const LOCATION_REQUEST_TIMEOUT_MS = 8000;

const INDIAN_STATES = [
    "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
    "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
    "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu",
    "Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands",
    "Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh",
    "Lakshadweep","Puducherry"
];

if (locationState) {
    INDIAN_STATES.forEach(state => {
        const option = document.createElement("option");
        option.value = state;
        option.textContent = state;
        locationState.appendChild(option);
    });
}

function buildManualLocationQuery() {
    const structuredParts = [
        locationCity?.value.trim(),
        locationDistrict?.value.trim(),
        locationPin?.value.trim(),
        locationState?.value
    ].filter(Boolean).join(", ");
    if (structuredParts) return structuredParts;
    return locationInput.value.trim();
}

[locationDistrict, locationCity, locationPin, locationState].forEach(field => {
    field?.addEventListener("input", () => {
        locationInput.value = "";
        currentLocation = null;
    });
    field?.addEventListener("change", () => {
        locationInput.value = "";
        currentLocation = null;
    });
});

locationInput.addEventListener("input", () => {
    if (locationInput.value.trim()) {
        if (locationDistrict) locationDistrict.value = "";
        if (locationCity) locationCity.value = "";
        if (locationPin) locationPin.value = "";
        if (locationState) locationState.value = "";
        currentLocation = null;
    }
});

function setStatus(message) {
    statusText.textContent = message;
}

function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getSelectedCategories() {
    return Array.from(document.querySelectorAll(".category-grid input:checked"))
        .map(input => input.value);
}

function showEmptyState(message, icon = "📍") {
    resultsBox.innerHTML = `
        <div class="empty-state">
            <span>${icon}</span>
            <p>${escapeHTML(message)}</p>
        </div>
    `;
}

function showRetryState(message) {
    showEmptyState(message, "⚠️");
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "secondary-btn";
    retry.textContent = window.NutriSmartI18n?.t("data_retry") || "Retry";
    retry.addEventListener("click", () => void searchServices(), { once: true });
    resultsBox.querySelector(".empty-state")?.appendChild(retry);
}

function showLoadingState() {
    resultsBox.innerHTML = `
        <div class="empty-state loading-state" role="status" aria-live="polite">
            <span class="loading-spinner" aria-hidden="true"></span>
            <p>Finding real nearby services...</p>
        </div>
    `;
    resultsBox.setAttribute("aria-busy", "true");
    resultCount.textContent = "Searching...";
}

async function locationFetchWithTimeout(input, options = {}) {
    if (window.NutriSmartFetch) return window.NutriSmartFetch(input, options);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOCATION_REQUEST_TIMEOUT_MS);
    try {
        return await fetch(input, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timeout);
    }
}

async function workerSearch(query, categories, coordinates) {
    const body = { query, categories };
    if (coordinates) Object.assign(body, coordinates);
    const response = await locationFetchWithTimeout(`${API_BASE}/locations/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    let data;
    try {
        data = await response.json();
    } catch {
        throw new Error("The location service returned an invalid response.");
    }
    if (!response.ok || data?.success !== true) {
        throw new Error(data?.error || "Location search is temporarily unavailable.");
    }
    if (!Array.isArray(data.places)) {
        throw new Error("The location service returned an invalid results list.");
    }
    return data;
}

async function searchServices() {
    const hasCoordinates = Number.isFinite(currentLocation?.latitude) &&
        Number.isFinite(currentLocation?.longitude);
    if (!hasCoordinates && !currentLocation && !locationInput.value.trim()) {
        setStatus("Please enter a location or use your current location.");
        return;
    }

    const categories = getSelectedCategories();
    if (!categories.length) {
        setStatus("Please select at least one service category.");
        return;
    }

    if (isSearching) return;
    isSearching = true;
    const query = currentLocation?.manualQuery || locationInput.value.trim() || "Current location";
    const coordinates = hasCoordinates
        ? { latitude: currentLocation.latitude, longitude: currentLocation.longitude }
        : null;
    showLoadingState();
    setStatus("Searching Google Places for nearby services...");
    filterBtn.disabled = true;

    try {
        const data = await workerSearch(query, categories, coordinates);
        currentLocation = { ...currentLocation, ...data.location };
        displayResults(data.places);
    } catch (error) {
        showRetryState(error.message || "Nearby services could not be loaded. Please try again.");
        resultCount.textContent = "Unavailable";
        setStatus(error.message || "Nearby services could not be loaded. Please try again.");
    } finally {
        isSearching = false;
        filterBtn.disabled = false;
        resultsBox.setAttribute("aria-busy", "false");
    }
}

function displayResults(places) {
    resultCount.textContent = `${places.length} ${places.length === 1 ? "place" : "places"}`;
    if (!places.length) {
        showEmptyState("No nearby places were found for the selected services. Try another location or category.");
        setStatus("Search completed. No nearby places were found.");
        return;
    }

    resultsBox.innerHTML = places.map(place => {
        const rating = typeof place.rating === "number"
            ? `Rating: ${place.rating} / 5`
            : "Rating not listed";
        const distance = typeof place.distanceKm === "number"
            ? `${place.distanceKm} km away`
            : "Distance unavailable";
        const hasCoordinates = typeof place.latitude === "number" &&
            Number.isFinite(place.latitude) &&
            typeof place.longitude === "number" &&
            Number.isFinite(place.longitude);
        const destination = hasCoordinates
            ? `${Number(place.latitude)},${Number(place.longitude)}`
            : "";
        const locationUrl = hasCoordinates
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`
            : "";
        const directionsUrl = hasCoordinates
            ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
            : "";

        return `
            <article class="place-card">
                <span class="place-category">${escapeHTML(place.category)}</span>
                <h3>${escapeHTML(place.name)}</h3>
                <p class="place-address">${escapeHTML(place.address)}</p>
                <p>Phone: ${escapeHTML(place.phone)}</p>
                <p>Hours: ${escapeHTML(place.openingHours)}</p>
                <p>${escapeHTML(rating)} · ${escapeHTML(distance)}</p>
                ${hasCoordinates ? `
                    <p class="place-coordinates">Location: ${escapeHTML(destination)}</p>
                    <div class="place-links">
                        <a class="map-link" href="${escapeHTML(locationUrl)}"
                           target="_blank" rel="noopener noreferrer">View location</a>
                        <a class="map-link" href="${escapeHTML(directionsUrl)}"
                           target="_blank" rel="noopener noreferrer">Get directions →</a>
                    </div>
                ` : '<p class="place-coordinates">Location coordinates unavailable</p>'}
            </article>
        `;
    }).join("");

    resultsBox.setAttribute("aria-busy", "false");
    setStatus("Showing Google Places results. Verify details before visiting.");
}

async function handleSearch() {
    const place = buildManualLocationQuery();
    if (!place) {
        setStatus("Please enter a city, district, village or PIN code.");
        locationInput.focus();
        return;
    }

    currentLocation = { manualQuery: place };
    searchBtn.disabled = true;
    try {
        await searchServices();
    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", handleSearch);
locationInput.addEventListener("keydown", event => {
    if (event.key === "Enter") handleSearch();
});
filterBtn.addEventListener("click", searchServices);

gpsBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        setStatus("Your browser does not support location access.");
        return;
    }

    gpsBtn.disabled = true;
    setStatus("Requesting location permission...");

    navigator.geolocation.getCurrentPosition(
        async position => {
            const query = "Current location";
            locationInput.value = query;
            currentLocation = {
                manualQuery: query,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };
            setStatus("Current location identified. Searching selected services...");
            try {
                await searchServices();
            } finally {
                gpsBtn.disabled = false;
            }
        },
        error => {
            setStatus(error.code === 1
                ? "Location permission denied. Enter your location manually."
                : "Unable to get your location. Try manual search.");
            gpsBtn.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 15000 }
    );
});
