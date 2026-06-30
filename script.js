(() => {
  "use strict";

  const form        = document.getElementById("searchForm");
  const cityInput   = document.getElementById("cityInput");
  const locateBtn   = document.getElementById("locateBtn");

  const statusPanel = document.getElementById("statusPanel");
  const loader      = document.getElementById("loader");
  const loaderText  = document.getElementById("loaderText");
  const errorBox    = document.getElementById("errorBox");
  const errorText   = document.getElementById("errorText");

  const weatherCard = document.getElementById("weatherCard");
  const emptyState  = document.getElementById("emptyState");

  const cityNameEl  = document.getElementById("cityName");
  const dateTimeEl  = document.getElementById("dateTime");
  const tempEl      = document.getElementById("temp");
  const conditionEl = document.getElementById("condition");
  const feelsLikeEl = document.getElementById("feelsLike");
  const humidityEl  = document.getElementById("humidity");
  const windEl      = document.getElementById("wind");
  const pressureEl  = document.getElementById("pressure");
  const uvEl        = document.getElementById("uv");
  const iconHost    = document.getElementById("weatherIcon");

  const body = document.body;

  const WEATHER_CODES = {
    0:  { desc: "Clear sky",            group: "clear"  },
    1:  { desc: "Mainly clear",         group: "clear"  },
    2:  { desc: "Partly cloudy",        group: "cloudy" },
    3:  { desc: "Overcast",             group: "cloudy" },
    45: { desc: "Fog",                  group: "fog"    },
    48: { desc: "Depositing rime fog",  group: "fog"    },
    51: { desc: "Light drizzle",        group: "rain"   },
    53: { desc: "Drizzle",              group: "rain"   },
    55: { desc: "Dense drizzle",        group: "rain"   },
    56: { desc: "Freezing drizzle",     group: "rain"   },
    57: { desc: "Dense freezing drizzle", group: "rain" },
    61: { desc: "Slight rain",          group: "rain"   },
    63: { desc: "Rain",                 group: "rain"   },
    65: { desc: "Heavy rain",           group: "rain"   },
    66: { desc: "Freezing rain",        group: "rain"   },
    67: { desc: "Heavy freezing rain",  group: "rain"   },
    71: { desc: "Slight snow",          group: "snow"   },
    73: { desc: "Snow",                 group: "snow"   },
    75: { desc: "Heavy snow",           group: "snow"   },
    77: { desc: "Snow grains",          group: "snow"   },
    80: { desc: "Slight rain showers",  group: "rain"   },
    81: { desc: "Rain showers",         group: "rain"   },
    82: { desc: "Violent rain showers", group: "rain"   },
    85: { desc: "Slight snow showers",  group: "snow"   },
    86: { desc: "Heavy snow showers",   group: "snow"   },
    95: { desc: "Thunderstorm",         group: "storm"  },
    96: { desc: "Thunderstorm with hail", group: "storm" },
    99: { desc: "Severe thunderstorm",  group: "storm"  }
  };

  const SKY_THEMES = {
    "day-clear":   { top: "#2e6fe0", mid: "#5d9be8", bottom: "#bfe0f6", orb: "#ffe9b8", glow: "rgba(255,220,150,0.55)", orbOpacity: 1 },
    "day-cloudy":  { top: "#5b7a99", mid: "#8fa6bc", bottom: "#cdd9e3", orb: "#ffe9b8", glow: "rgba(255,230,180,0.3)",  orbOpacity: 0.35 },
    "day-rain":    { top: "#3b4d63", mid: "#5c7186", bottom: "#8fa0ad", orb: "#cfd9e0", glow: "rgba(200,210,220,0.2)", orbOpacity: 0 },
    "day-storm":   { top: "#232b3a", mid: "#3a4456", bottom: "#5b6577", orb: "#cfd9e0", glow: "rgba(200,210,220,0.1)", orbOpacity: 0 },
    "day-snow":    { top: "#7f97ad", mid: "#a9bcc9", bottom: "#e3ebf0", orb: "#fff7e0", glow: "rgba(255,247,224,0.4)", orbOpacity: 0.5 },
    "day-fog":     { top: "#8a97a3", mid: "#aab5be", bottom: "#d4dadd", orb: "#e8ecee", glow: "rgba(255,255,255,0.2)", orbOpacity: 0.15 },

    "night-clear": { top: "#0b1330", mid: "#13244c", bottom: "#28406b", orb: "#f4e9c9", glow: "rgba(180,190,255,0.25)", orbOpacity: 1 },
    "night-cloudy":{ top: "#0e1422", mid: "#1c2538", bottom: "#33415a", orb: "#f4e9c9", glow: "rgba(180,190,255,0.12)", orbOpacity: 0.25 },
    "night-rain":  { top: "#080c16", mid: "#121a28", bottom: "#202c3d", orb: "#cfd9e0", glow: "rgba(180,190,255,0.08)", orbOpacity: 0 },
    "night-storm": { top: "#05070d", mid: "#0c111c", bottom: "#171f2c", orb: "#cfd9e0", glow: "rgba(180,190,255,0.05)", orbOpacity: 0 },
    "night-snow":  { top: "#101a30", mid: "#243650", bottom: "#3c5572", orb: "#eef3f8", glow: "rgba(220,230,255,0.2)",  orbOpacity: 0.4 },
    "night-fog":   { top: "#10151f", mid: "#1c2531", bottom: "#2c3744", orb: "#dfe5ea", glow: "rgba(200,210,220,0.1)", orbOpacity: 0.1 }
  };

  function applySkyTheme(group, isDay) {
    const key = `${isDay ? "day" : "night"}-${group}`;
    const theme = SKY_THEMES[key] || SKY_THEMES["day-clear"];
    const root = document.documentElement.style;
    root.setProperty("--sky-top", theme.top);
    root.setProperty("--sky-mid", theme.mid);
    root.setProperty("--sky-bottom", theme.bottom);
    root.setProperty("--orb-color", theme.orb);
    root.setProperty("--orb-glow", theme.glow);
    document.getElementById("orb").style.opacity = theme.orbOpacity;

    body.classList.toggle("time-day", isDay);
    body.classList.toggle("time-night", !isDay);
    ["clear", "cloudy", "rain", "snow", "storm", "fog"].forEach(g =>
      body.classList.toggle(`weather-${g}`, g === group)
    );
  }

  function iconMarkup(group, isDay) {
    if (group === "clear") {
      return `<div class="${isDay ? "icon-sun" : "icon-moon"}"></div>`;
    }
    if (group === "cloudy") {
      return `<div class="icon-cloud"></div>${isDay ? '<div class="icon-sun-small"></div>' : ""}`;
    }
    if (group === "rain") {
      return `<div class="icon-rain"><div class="icon-cloud"></div>
                <span class="drop"></span><span class="drop"></span><span class="drop"></span></div>`;
    }
    if (group === "snow") {
      return `<div class="icon-snow"><div class="icon-cloud"></div>
                <span class="flake"></span><span class="flake"></span><span class="flake"></span></div>`;
    }
    if (group === "storm") {
      return `<div class="icon-rain"><div class="icon-cloud"></div><div class="icon-bolt"></div></div>`;
    }
    if (group === "fog") {
      return `<div class="icon-fog"><span></span><span></span><span></span></div>`;
    }
    return `<div class="icon-cloud"></div>`;
  }

  function showLoading(message) {
    statusPanel.hidden = false;
    loader.hidden = false;
    errorBox.hidden = true;
    loaderText.textContent = message || "Reading the sky…";
    emptyState.hidden = true;
  }

  function showError(message) {
    statusPanel.hidden = false;
    loader.hidden = true;
    errorBox.hidden = false;
    errorText.textContent = message;
    weatherCard.hidden = true;
    emptyState.hidden = false;
  }

  function hideStatus() {
    statusPanel.hidden = true;
    loader.hidden = true;
    errorBox.hidden = true;
  }

  function setLocateBusy(isBusy) {
    locateBtn.classList.toggle("is-active", isBusy);
    locateBtn.disabled = isBusy;
  }

  function renderWeather(place, current, dailyUv) {
    const meta = WEATHER_CODES[current.weather_code] || { desc: "Unknown", group: "cloudy" };
    const isDay = current.is_day === 1;

    cityNameEl.textContent = place.label;
    dateTimeEl.textContent = formatDateTime(place.timezone);

    tempEl.textContent = `${Math.round(current.temperature_2m)}°`;
    conditionEl.textContent = meta.desc;
    feelsLikeEl.textContent = `Feels like ${Math.round(current.apparent_temperature)}°`;

    humidityEl.textContent = Math.round(current.relative_humidity_2m);
    windEl.textContent = Math.round(current.wind_speed_10m);
    pressureEl.textContent = Math.round(current.surface_pressure);
    uvEl.textContent = dailyUv != null ? dailyUv.toFixed(1) : "—";

    iconHost.innerHTML = iconMarkup(meta.group, isDay);
    applySkyTheme(meta.group, isDay);

    hideStatus();
    weatherCard.hidden = false;
    emptyState.hidden = true;
  }

  function formatDateTime(timezone) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: "long", hour: "2-digit", minute: "2-digit",
        timeZone: timezone
      }).format(new Date());
    } catch {
      return new Intl.DateTimeFormat(undefined, {
        weekday: "long", hour: "2-digit", minute: "2-digit"
      }).format(new Date());
    }
  }

  async function geocodeCity(name) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Geocoding service is unavailable right now.");
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error(`Couldn't find “${name}”. Try a different spelling or a nearby city.`);
    }
    const r = data.results[0];
    const label = [r.name, r.admin1, r.country].filter(Boolean).slice(0, 2).join(", ");
    return { latitude: r.latitude, longitude: r.longitude, label, timezone: r.timezone };
  }

  async function reverseGeocode(lat, lon) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const data = await res.json();
      const label = [data.city || data.locality, data.principalSubdivision, data.countryName]
        .filter(Boolean).slice(0, 2).join(", ");
      return label || "Your location";
    } catch {
      return "Your location";
    }
  }

  async function fetchWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure` +
      `&daily=uv_index_max&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather service is unavailable right now.");
    const data = await res.json();
    if (!data.current) throw new Error("No weather data returned for that location.");
    const dailyUv = data.daily && data.daily.uv_index_max ? data.daily.uv_index_max[0] : null;
    return { current: data.current, timezone: data.timezone, dailyUv };
  }

  async function loadByCityName(name) {
    showLoading(`Looking for ${name}…`);
    try {
      const place = await geocodeCity(name);
      showLoading(`Fetching conditions in ${place.label}…`);
      const { current, timezone, dailyUv } = await fetchWeather(place.latitude, place.longitude);
      renderWeather({ label: place.label, timezone }, current, dailyUv);
    } catch (err) {
      showError(err.message || "Something went wrong while fetching the weather.");
    }
  }

  async function loadByCoords(lat, lon) {
    showLoading("Finding your location…");
    try {
      const [label, weather] = await Promise.all([
        reverseGeocode(lat, lon),
        fetchWeather(lat, lon)
      ]);
      renderWeather({ label, timezone: weather.timezone }, weather.current, weather.dailyUv);
    } catch (err) {
      showError(err.message || "Couldn't fetch weather for your location.");
    }
  }

  function useCurrentLocation() {
    if (!("geolocation" in navigator)) {
      showError("Geolocation isn't supported by this browser.");
      return;
    }
    setLocateBusy(true);
    showLoading("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await loadByCoords(pos.coords.latitude, pos.coords.longitude);
        setLocateBusy(false);
      },
      (err) => {
        setLocateBusy(false);
        const msg = err.code === err.PERMISSION_DENIED
          ? "Location access was denied. You can search for a city instead."
          : "Couldn't determine your location. Try searching for a city instead.";
        showError(msg);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = cityInput.value.trim();
    if (value) loadByCityName(value);
  });

  locateBtn.addEventListener("click", useCurrentLocation);

  applySkyTheme("clear", true);
})();