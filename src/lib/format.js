const LOCALE = 'id-ID';

export function unitSymbol(units) {
  return units === 'imperial' ? '°F' : '°C';
}

export function windUnit(units) {
  return units === 'imperial' ? 'mph' : 'm/s';
}

export function round1(n) {
  return Math.round(n * 10) / 10;
}

export function formatTemp(n, units) {
  return `${Math.round(n)}${unitSymbol(units)}`;
}

/**
 * Konversi detik UTC + offset zona (detik) -> Date (lokal kota target)
 */
export function fromUtcWithOffset(utcSeconds, tzOffsetSeconds) {
  return new Date((utcSeconds + tzOffsetSeconds) * 1000);
}

export function formatTime(utcSeconds, tzOffsetSeconds) {
  const d = fromUtcWithOffset(utcSeconds, tzOffsetSeconds);
  return d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
}

export function formatDayName(utcSeconds, tzOffsetSeconds) {
  const d = fromUtcWithOffset(utcSeconds, tzOffsetSeconds);
  return d.toLocaleDateString(LOCALE, { weekday: 'long' });
}

export function yyyyMmDd(utcSeconds, tzOffsetSeconds) {
  const d = fromUtcWithOffset(utcSeconds, tzOffsetSeconds);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function hourLocal(utcSeconds, tzOffsetSeconds) {
  const d = fromUtcWithOffset(utcSeconds, tzOffsetSeconds);
  return d.getUTCHours();
}
