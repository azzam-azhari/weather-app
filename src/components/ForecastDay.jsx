import { formatTemp, formatDayName } from '../lib/format.js';

export default function ForecastDay({ day, units }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
      <div className="text-sm text-slate-300">{formatDayName(day.dt, day.tz)}</div>
      <img src={day.iconUrl} alt={day.description} className="h-14 w-14 mx-auto my-2" />
      <div className="text-slate-200 text-xs mb-1">{day.description}</div>
      <div className="flex justify-center gap-2 text-sm">
        <span className="font-semibold">{formatTemp(day.max, units)}</span>
        <span className="text-slate-400">/</span>
        <span className="text-slate-300">{formatTemp(day.min, units)}</span>
      </div>
    </div>
  );
}
