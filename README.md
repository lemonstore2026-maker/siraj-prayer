# سِراج لمواقيت الصلاة — SIRAJ Prayer Times

Standalone prayer-times app (separate from SIRAJ platform), burgundy-gradient identity, Arabic RTL, PWA.

- **Worldwide city search**: Open-Meteo Geocoding API (free, no key, Arabic names) — city + region + country + timezone.
- **Offline presets** (Zagazig default, Cairo, Makkah, Madinah, Riyadh, Dubai, Doha, Kuwait, Amman, Istanbul, London, Paris, New York, Toronto, Kuala Lumpur, Jakarta) + geolocation.
- **In-browser solar calculation** (PrayTimes-style, no API): methods Egyptian / Umm al-Qura / MWL / ISNA / Diyanet / Karachi / Dubai / Qatar / Kuwait / France, auto-suggested by country; Asr Shafi/Hanafi; high-latitude fallback; city-timezone-correct countdown.
- Next prayer + live countdown, Hijri/Gregorian dates, sun arc, monthly timetable, qibla compass, adhan notification + reminder (page must stay open), settings (method/madhab/12-24h).
- **PWA**: installable, works offline after first load; searching a new city needs internet.

Run: `python3 -m http.server` in this folder. Tests: `npm test`.

## Tabbed app (v2)
Bottom tab bar: **المواقيت | الأذكار | القبلة | رمضان | المزيد** (Bilal-inspired layout, SIRAJ burgundy identity, dark burgundy default + light theme).
- **المواقيت**: city pill, «بقي على» + huge countdown, sun progress ring, Hijri divider, time rows (past dimmed / next burgundy gradient / upcoming outlined), monthly table.
- **الأذكار — حصن المسلم** (`adhkar.js`): search in chapters/text, category tiles, numbered chapter list (14 chapters: morning/evening ~12 each, sleep, after-prayer, tawaf, travel, wake, clothes, bathroom, food, home, mosque, anxiety, istighfar), tap-to-count with progress ring + vibration, source per dhikr.
- **القبلة**: big burgundy ring + arrow + Kaaba icon, device compass.
- **رمضان**: SVG crescent/lantern art, next-Ramadan countdown (Hijri via Intl, `hijri.js`), imsak/iftar for selected city, downloadable SVG greeting cards, iftar/suhoor/Eid alarm toggles wired to notifications.
- **المزيد**: السبحة (presets, rounds, target 33/100), المناسبات (7 Islamic occasions + days left), المنبه (per-prayer toggles + reminder), المدن (world search + favorites + geolocation), الإعدادات (method/madhab/12-24h/theme).
- SW cache `siraj-prayer-v2`. Tests: 10/10 (`npm test`).
