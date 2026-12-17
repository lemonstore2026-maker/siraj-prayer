// SIRAJ Prayer — in-browser solar calculation (PrayTimes-style), no API dependency.
// Copied/adapted from SIRAJ platform src/services/prayer.js, extended for world cities/timezones.
const D = Math.PI / 180, R = 180 / Math.PI;
const sin = d => Math.sin(d * D), cos = d => Math.cos(d * D), tan = d => Math.tan(d * D);
const asin = x => Math.asin(x) * R, acos = x => Math.acos(Math.max(-1, Math.min(1, x))) * R,
  atan = x => Math.atan(x) * R, atan2 = (y, x) => Math.atan2(y, x) * R;
const fix = a => ((a % 360) + 360) % 360, fixH = h => ((h % 24) + 24) % 24;

export const METHODS = {
  egyptian: { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
  makkah:   { name: 'أم القرى — مكة المكرمة', fajr: 18.5, ishaMinutes: 90 },
  mwl:      { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
  isna:     { name: 'أمريكا الشمالية ISNA', fajr: 15, isha: 15 },
  diyanet:  { name: 'الشؤون الدينية التركية', fajr: 18, isha: 17 },
  karachi:  { name: 'جامعة العلوم الإسلامية — كراتشي', fajr: 18, isha: 18 },
  dubai:    { name: 'الإمارات — دبي', fajr: 18.2, isha: 18.2 },
  qatar:    { name: 'قطر', fajr: 18, ishaMinutes: 90 },
  kuwait:   { name: 'الكويت', fajr: 18, isha: 17.5 },
  france:   { name: 'اتحاد المنظمات الإسلامية — فرنسا', fajr: 12, isha: 12 },
};
export const PRAYERS = [['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];

// Auto-suggest calculation method by ISO country code.
export function methodForCountry(cc = '') {
  cc = String(cc).toUpperCase();
  if (cc === 'EG') return 'egyptian';
  if (cc === 'SA') return 'makkah';
  if (cc === 'TR') return 'diyanet';
  if (cc === 'US' || cc === 'CA') return 'isna';
  if (cc === 'AE') return 'dubai';
  if (cc === 'QA') return 'qatar';
  if (cc === 'KW') return 'kuwait';
  if (['PK','IN','BD','AF'].includes(cc)) return 'karachi';
  if (cc === 'FR') return 'france';
  return 'mwl';
}

function julian(y, m, d) {
  if (m <= 2) { y--; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPosition(jd) {
  const Dd = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * Dd), q = fix(280.459 + 0.98564736 * Dd);
  const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g)), e = 23.439 - 0.00000036 * Dd;
  const RA = fixH(atan2(cos(e) * sin(L), cos(L)) / 15);
  const decl = asin(sin(e) * sin(L));
  const eqt = q / 15 - RA;
  return { decl, eqt: ((eqt + 12) % 24 + 24) % 24 - 12 };
}

// Core: times for a calendar date (y, m=1-12, d) at lat/lng, tzOffset = UTC offset hours of the city that day.
// Returns decimal local hours {fajr,sunrise,dhuhr,asr,maghrib,isha}. High latitudes: angle times may be
// undefined when sun never reaches angle -> fall back to nearest-latitude style portion-of-night estimate.
export function prayerTimesYMD(y, m, d, { lat, lng, method = 'mwl', asrFactor = 1, tzOffset = 0 } = {}) {
  const meth = METHODS[method] || METHODS.mwl;
  const jd = julian(y, m, d) - lng / (15 * 24);
  const { decl, eqt } = sunPosition(jd);
  const dhuhr = 12 - eqt;
  const hourAngle = angle => {
    const c = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
    return (c < -1 || c > 1) ? NaN : acos(c) / 15;
  };
  const angleTime = (angle, after) => { const t = hourAngle(angle); return after ? dhuhr + t : dhuhr - t; };
  const asrAngle = -atan(1 / (asrFactor + tan(Math.abs(lat - decl))));
  let sunrise = angleTime(0.833, false), maghrib = angleTime(0.833, true);
  // Polar day/night fallback: clamp to a nominal 6h day around noon so UI never breaks (flagged via polar).
  let polar = false;
  if (Number.isNaN(sunrise) || Number.isNaN(maghrib)) { polar = true; sunrise = dhuhr - 3; maghrib = dhuhr + 3; }
  let fajr = angleTime(meth.fajr, false);
  let isha = meth.ishaMinutes ? maghrib + meth.ishaMinutes / 60 : angleTime(meth.isha, true);
  // High-latitude fallback (angle-based portion of night), e.g. London summer.
  const night = fixH(sunrise - maghrib);
  if (Number.isNaN(fajr)) fajr = sunrise - (meth.fajr / 60) * night;
  if (Number.isNaN(isha)) isha = maghrib + ((meth.isha || 18) / 60) * night;
  const raw = { fajr, sunrise, dhuhr, asr: angleTime(asrAngle, true), maghrib, isha };
  const adj = tzOffset - lng / 15, out = { polar };
  for (const k in raw) out[k] = fixH(raw[k] + adj);
  return out;
}

// Convenience wrapper for a local Date (device timezone).
export function prayerTimes(date, opts = {}) {
  return prayerTimesYMD(date.getFullYear(), date.getMonth() + 1, date.getDate(),
    { tzOffset: -date.getTimezoneOffset() / 60, ...opts });
}

export function fmtTime(h, hour12 = true) {
  h = fixH(h); let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (mm === 60) { mm = 0; hh = (hh + 1) % 24; }
  if (!hour12) return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const ap = hh < 12 ? 'ص' : 'م';
  return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${ap}`;
}

export function qiblaBearing(lat, lng) {
  const kaabaLat = 21.4225, kaabaLng = 39.8262, dLng = kaabaLng - lng;
  return fix(atan2(sin(dLng), cos(lat) * tan(kaabaLat) - sin(lat) * cos(dLng)));
}

// --- Timezone helpers (city timezone correctness) ---
export function tzOffsetHours(timeZone, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(date).reduce((a, p) => (a[p.type] = p.value, a), {});
    const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    return (asUTC - Math.floor(date.getTime() / 1000) * 1000) / 3600000;
  } catch { return -date.getTimezoneOffset() / 60; }
}
export function cityDateParts(timeZone, date = new Date()) {
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(date).reduce((a, x) => (a[x.type] = x.value, a), {});
    return { y: +p.year, m: +p.month, d: +p.day };
  } catch { return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }; }
}
// UTC instant (ms) of a city-local decimal hour on city date y-m-d.
export function cityInstant(y, m, d, decimalHour, timeZone) {
  const approx = new Date(Date.UTC(y, m - 1, d, 12));
  const off = tzOffsetHours(timeZone, approx);
  return Date.UTC(y, m - 1, d) + decimalHour * 3600000 - off * 3600000;
}
