// src/api/weather.js

const API_BASE = 'https://api.openweathermap.org/data/2.5';
const API_KEY = import.meta.env.VITE_OWM_API_KEY;

function ensureKey() {
  if (!API_KEY) {
    const e = new Error('API key tidak ditemukan. Isi VITE_OWM_API_KEY di .env');
    e.code = 'NO_API_KEY';
    throw e;
  }
}

export function iconUrl(code) {
  const c = code || '01d'; // fallback agar tidak menghasilkan .../undefined@2x.png
  return `https://openweathermap.org/img/wn/${c}@2x.png`;
}

function buildUrl(path, params = {}) {
  const url = new URL(`${API_BASE}/${path}`);
  const search = new URLSearchParams({
    appid: API_KEY,
    units: 'metric', // default; bisa dioverride lewat params
    lang: 'id',
    ...params,
  });
  url.search = search.toString();
  return url.toString();
}

async function jsonFetch(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      // Coba ambil pesan error dari JSON OWM (punya field "message")
      let message = res.statusText;
      try {
        const errJson = await res.json();
        message = errJson?.message || message;
      } catch {
        message = await res.text().catch(() => res.statusText);
      }
      const e = new Error(message || 'HTTP error');
      e.status = res.status;
      throw e;
    }
    return await res.json();
  } catch (err) {
    // Network error (mis. offline)
    if (err.name === 'TypeError' && !('status' in err)) {
      const e = new Error('Gagal terhubung ke server (network error)');
      e.code = 'NETWORK_ERROR';
      throw e;
    }
    throw err;
  }
}

/** ================= CURRENT WEATHER ================== */
export async function getCurrentByCity(city, units = 'metric') {
  ensureKey();
  const url = buildUrl('weather', { q: city, units });
  const data = await jsonFetch(url);
  return normalizeCurrent(data);
}

export async function getCurrentByCoords(lat, lon, units = 'metric') {
  ensureKey();
  const url = buildUrl('weather', { lat, lon, units });
  const data = await jsonFetch(url);
  return normalizeCurrent(data);
}

function normalizeCurrent(d) {
  const w = d.weather?.[0] ?? {};
  return {
    id: w.id ?? null,
    icon: w.icon ?? null,
    iconUrl: iconUrl(w.icon),
    description: capitalize(w.description || ''),
    name: d.name ?? '',
    country: d.sys?.country ?? '',
    temp: d.main?.temp ?? null,
    feelsLike: d.main?.feels_like ?? null,
    humidity: d.main?.humidity ?? null,
    wind: d.wind?.speed ?? null,
    sunrise: d.sys?.sunrise ?? null,
    sunset: d.sys?.sunset ?? null,
    timezone: d.timezone ?? 0,
    dt: d.dt ?? 0,
    coord: d.coord ?? {},
  };
}

/** ================= 5-DAY / 3-HOUR FORECAST ================== */
export async function getForecastByCity(city, units = 'metric') {
  ensureKey();
  const url = buildUrl('forecast', { q: city, units });
  const data = await jsonFetch(url);
  return normalizeForecast(data);
}

export async function getForecastByCoords(lat, lon, units = 'metric') {
  ensureKey();
  const url = buildUrl('forecast', { lat, lon, units });
  const data = await jsonFetch(url);
  return normalizeForecast(data);
}

import { yyyyMmDd, hourLocal } from './format.js';

function normalizeForecast(d) {
  const tz = d.city?.timezone ?? 0;
  const list = Array.isArray(d.list) ? d.list : [];

  // Kelompokkan per hari lokal
  const groups = new Map();
  for (const item of list) {
    const key = yyyyMmDd(item.dt, tz);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }

  // Ringkas menjadi {date, min, max, icon, description}; ambil maks 5 hari
  const days = [];
  for (const [date, items] of groups.entries()) {
    if (!items.length) continue;

    // Pilih sekitar tengah hari (11–14) agar ikonnya representatif
    let midday =
      items.find((x) => {
        const h = hourLocal(x.dt, tz);
        return h >= 11 && h <= 14;
      }) || items[Math.floor(items.length / 2)];

    const temps = items.map((x) => x?.main?.temp).filter((t) => typeof t === 'number');

    const min = temps.length ? Math.min(...temps) : null;
    const max = temps.length ? Math.max(...temps) : null;

    const w = midday.weather?.[0] ?? {};
    days.push({
      date, // "YYYY-MM-DD" (lokal)
      dt: midday.dt,
      tz,
      min,
      max,
      icon: w.icon ?? null,
      iconUrl: iconUrl(w.icon),
      description: capitalize(w.description || ''),
    });
  }

  days.sort((a, b) => a.dt - b.dt);
  return days.slice(0, 5);
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
