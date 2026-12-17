// Hijri helpers via Intl islamic-umalqura (approximate; moon sighting may differ by a day).
const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day:'numeric', month:'numeric', year:'numeric' });
export function hijriParts(date = new Date(), timeZone) {
  const f = timeZone ? new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',
    { day:'numeric', month:'numeric', year:'numeric', timeZone }) : fmt;
  const p = f.formatToParts(date).reduce((a, x) => (a[x.type] = x.value, a), {});
  return { d: +p.day, m: +p.month, y: +p.year };
}
export const OCCASIONS = [
  { id:'ramadan', name:'أول رمضان', m:9, d:1 },
  { id:'fitr', name:'عيد الفطر', m:10, d:1 },
  { id:'arafah', name:'يوم عرفة', m:12, d:9 },
  { id:'adha', name:'عيد الأضحى', m:12, d:10 },
  { id:'newyear', name:'رأس السنة الهجرية', m:1, d:1 },
  { id:'ashura', name:'يوم عاشوراء', m:1, d:10 },
  { id:'mawlid', name:'المولد النبوي', m:3, d:12 },
];
// Scan forward once, find next occurrence of each occasion (today counts).
export function upcomingOccasions(from = new Date()) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const found = new Map();
  for (let i = 0; i < 400 && found.size < OCCASIONS.length; i++) {
    const date = new Date(start.getTime() + i * 86400000);
    const h = hijriParts(date);
    for (const o of OCCASIONS)
      if (!found.has(o.id) && h.m === o.m && h.d === o.d)
        found.set(o.id, { ...o, date, hijriYear: h.y, daysLeft: i });
  }
  return OCCASIONS.map(o => found.get(o.id)).filter(Boolean)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
export function nextRamadan(from = new Date()) {
  return upcomingOccasions(from).find(o => o.id === 'ramadan') || null;
}
export function isRamadan(date = new Date()) { return hijriParts(date).m === 9; }

// --- Ramadan imsakia helpers ---
// Default imsakia year: current Ramadan if we are in it, else the next one.
export function defaultRamadanYear(from = new Date()) {
  const h = hijriParts(from);
  return h.m <= 9 ? h.y : h.y + 1;
}
const _ramadanCache = new Map();
// All days of Ramadan for a Hijri year as Gregorian calendar dates (UTC-noon
// anchored so DST/device timezone never shifts a row). 29 or 30 entries.
export function ramadanMonth(hijriYear) {
  if (_ramadanCache.has(hijriYear)) return _ramadanCache.get(hijriYear);
  // Estimate the Gregorian year, then scan for 1 Ramadan of the target year.
  const estYear = Math.floor(hijriYear * 0.970224 + 621.577);
  let start = null;
  for (let i = 0; i < 800 && !start; i++) {
    const date = new Date(Date.UTC(estYear - 1, 0, 1 + i, 12));
    const h = hijriParts(date, 'UTC');
    if (h.y === hijriYear && h.m === 9 && h.d === 1) start = date;
  }
  const days = [];
  if (start) {
    for (let i = 0; i < 31; i++) {
      const date = new Date(start.getTime() + i * 86400000);
      const h = hijriParts(date, 'UTC');
      if (h.m !== 9 || h.y !== hijriYear) break;
      days.push({ date, hijriDay: h.d, hijriMonth: 9, hijriYear,
        y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() });
    }
  }
  _ramadanCache.set(hijriYear, days);
  return days;
}
// Imsakia rows: attach prayer times via callback timesForDate(y, m, d).
export function imsakiaRows(hijriYear, timesForDate) {
  return ramadanMonth(hijriYear).map(day => ({ ...day, times: timesForDate(day.y, day.m, day.d) }));
}
