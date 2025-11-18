import { useEffect, useState } from 'react';
import SearchBar from './components/SearchBar.jsx';
import UnitToggle from './components/UnitToggle.jsx';
import CurrentCard from './components/CurrentCard.jsx';
import ForecastGrid from './components/ForecastGrid.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import Loader from './components/Loader.jsx';
import { getCurrentByCity, getForecastByCity, getCurrentByCoords, getForecastByCoords } from './lib/weather.js';

const DEFAULT_CITY = 'Depok';

export default function App() {
  const [units, setUnits] = useState(() => localStorage.getItem('units') || 'metric');
  const [city, setCity] = useState(() => localStorage.getItem('lastCity') || DEFAULT_CITY);
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // muat awal
    loadByCity(city, units);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('units', units);
    if (current) {
      // ketika unit berubah, refresh data kota saat ini
      if (current?.coord) {
        loadByCoords(current.coord.lat, current.coord.lon, units, { silent: true });
      } else if (city) {
        loadByCity(city, units, { silent: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units]);

  async function loadByCity(q, u = units, { silent = false } = {}) {
    try {
      if (!silent) {
        setLoading(true);
        setError('');
      }
      const [c, f] = await Promise.all([getCurrentByCity(q, u), getForecastByCity(q, u)]);
      setCurrent(c);
      setForecast(f);
      setCity(q);
      localStorage.setItem('lastCity', q);
    } catch (e) {
      console.error(e);
      const msg = e?.code === 'NO_API_KEY' ? 'API key tidak ditemukan. Isi VITE_OWM_API_KEY di file .env lalu restart dev server.' : 'Gagal memuat data. Pastikan nama kota benar atau coba lagi.';
      setError(msg);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  async function loadByCoords(lat, lon, u = units, { silent = false } = {}) {
    try {
      if (!silent) {
        setLoading(true);
        setError('');
      }
      const [c, f] = await Promise.all([getCurrentByCoords(lat, lon, u), getForecastByCoords(lat, lon, u)]);
      setCurrent(c);
      setForecast(f);
      setCity(`${c.name || 'Lokasi'}`);
      localStorage.setItem('lastCity', c.name || '');
    } catch (e) {
      console.error(e);
      const msg = e?.code === 'NO_API_KEY' ? 'API key tidak ditemukan. Isi VITE_OWM_API_KEY di file .env lalu restart dev server.' : 'Tidak bisa mendapatkan data lokasi. Coba aktifkan izin lokasi atau ulangi.';
      setError(msg);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  function handleSearch(q) {
    loadByCity(q);
  }

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setError('Peramban tidak mendukung geolocation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        loadByCoords(latitude, longitude);
      },
      () => setError('Izin lokasi ditolak. Aktifkan izin untuk menggunakan fitur ini.')
    );
  }

  function handleUnitChange(u) {
    if (u !== units) setUnits(u);
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
      <header className="max-w-4xl px-4 pt-8 pb-4 mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Weather<span className="text-cyan-400">.</span>
          </h1>
          <UnitToggle units={units} onChange={handleUnitChange} />
        </div>
      </header>

      <main className="max-w-4xl px-4 pb-10 mx-auto">
        <div className="mb-4">
          <SearchBar initial={city} onSearch={handleSearch} onUseLocation={handleUseLocation} />
        </div>

        {error && (
          <div className="mb-4">
            <ErrorBanner message={error} />
          </div>
        )}

        {loading ? (
          <div className="px-1 py-10">
            <Loader />
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <CurrentCard data={current} units={units} />
              <ForecastGrid days={forecast} units={units} />
            </div>
          </>
        )}

        <footer className="mt-10 text-xs text-slate-400">Sumber data: OpenWeatherMap • Aplikasi demo (React + Tailwind)</footer>
      </main>
    </div>
  );
}
