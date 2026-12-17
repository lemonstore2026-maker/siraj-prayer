# سِراج لمواقيت الصلاة — SIRAJ Prayer Times

Standalone prayer-times app (separate from SIRAJ platform), burgundy-gradient identity, Arabic RTL, PWA.

- **Worldwide city search**: Open-Meteo Geocoding API (free, no key, Arabic names) — city + region + country + timezone.
- **Offline presets** (Zagazig default, Cairo, Makkah, Madinah, Riyadh, Dubai, Doha, Kuwait, Amman, Istanbul, London, Paris, New York, Toronto, Kuala Lumpur, Jakarta) + geolocation.
- **In-browser solar calculation** (PrayTimes-style, no API): methods Egyptian / Umm al-Qura / MWL / ISNA / Diyanet / Karachi / Dubai / Qatar / Kuwait / France, auto-suggested by country; Asr Shafi/Hanafi; high-latitude fallback; city-timezone-correct countdown.
- Next prayer + live countdown, Hijri/Gregorian dates, sun arc, monthly timetable, qibla compass, adhan notification + reminder (page must stay open), settings (method/madhab/12-24h).
- **PWA**: installable, works offline after first load; searching a new city needs internet.

Run: `python3 -m http.server` in this folder. Tests: `npm test`.
