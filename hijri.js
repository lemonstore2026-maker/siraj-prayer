// Hijri helpers via Intl islamic-umalqura (approximate; moon sighting may differ by a day).
const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day:'numeric', month:'numeric', year:'numeric' });
export function hijriParts(date = new Date()) {
  const p = fmt.formatToParts(date).reduce((a, x) => (a[x.type] = x.value, a), {});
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
