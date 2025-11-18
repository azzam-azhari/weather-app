import { useState } from 'react';

export default function SearchBar({ initial = 'Jakarta', onSearch, onUseLocation }) {
  const [value, setValue] = useState(initial ?? '');

  function handleSubmit(e) {
    e.preventDefault();
    const q = value.trim();
    if (q) onSearch?.(q);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cari kota (mis. Jakarta)"
        className="flex-1 px-4 py-2 text-white border rounded-xl bg-white/10 placeholder:text-slate-300/60 border-white/10"
        aria-label="Ketik nama kota"
      />
      <button type="submit" className="px-4 py-2 text-white rounded-xl bg-cyan-500">
        Cari
      </button>
      <button type="button" onClick={onUseLocation} className="px-4 py-2 border rounded-xl bg-white/10 text-slate-200 border-white/10">
        Lokasi Saya
      </button>
    </form>
  );
}
