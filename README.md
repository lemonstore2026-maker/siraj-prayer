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

## Mushaf + install (v3)
- **المصحف tab** (6 tabs: المواقيت | الأذكار | المصحف | القبلة | رمضان | المزيد): 604-page Madinah Mushaf page images (Uthmani script) from Quran.com CDN (`android.quran.com/data/width_1260/pageNNN.png`, verified live pages 1/2/300/604 on 2026-12-17) with jsDelivr Madani mirror fallback; surah index (114, search, Makki/Madani, ayah count) + juz index (30) from api.alquran.cloud meta (cached), page jump, swipe/buttons/keyboard, bookmark + continue reading, cream/sepia/night page themes, SW runtime cache-first for pages/meta (offline after first load). Immersive reader: entering the tab fills the screen (100dvh, no tab bar/chrome, dark burgundy backdrop), tools hidden and toggled by tap with ~3s auto-hide, swipe turns pages, exit button returns to previous tab, optional Fullscreen API toggle.
- **Install flow**: `beforeinstallprompt` capture, «ثبّت التطبيق» button in header + المزيد + dismissible first-visit banner, iOS Safari sheet (مشاركة ← إضافة إلى الشاشة الرئيسية), Android fallback steps, standalone detection hides install UI; manifest complete (short_name سِراج, maskable 192/512, burgundy theme/background), apple meta tags. SW cache `siraj-prayer-v3`. Tests: 14/14.

## Alarm icon + Ramadan imsakia (v6)
- **Alarm icon**: prominent burgundy/gold alarm-clock SVG button in the header and a gold «المنبه» pill next to the countdown (status dot + aria-pressed reflect on/off); both open an alarm sheet with adhan notification toggle, per-prayer toggles with today's times, reminder-before minutes, and a test-notification button (permission request + notification/toast/chime/vibration). Sheet and المزيد > المنبه controls stay in sync.
- **إمساكية رمضان** in the رمضان tab: full month table for the selected city (weekday, Hijri + Gregorian dates, الإمساك/الفجر، الشروق، الظهر، العصر، المغرب/الإفطار، العشاء), computed with prayer.js + hijri.js in the city timezone/method; year selector (default next Ramadan, 1448 = 29 days from 8 Feb 2027), today highlighted during Ramadan, print stylesheet (imsakia only), downloadable standalone HTML imsakia, and share (Web Share/clipboard). Hijri dates approximate (moon sighting note in UI).
- SW cache `siraj-prayer-v6`. Tests: 21/21.

## Mushaf contrast fix (v7)
- Madinah page PNGs are transparent with black text; the immersive frame was transparent, so the dark burgundy backdrop showed through = black-on-burgundy unreadable. Every theme now paints an explicit page background (cream #FBF6E9 / sepia #F3E5C8 / night #14100E) and night fully inverts the image (`invert(1) hue-rotate(180deg)`) for light text on near-black. SW cache `siraj-prayer-v7`. Tests: 22/22.

## Mushaf light paper in dark mode (v8)
- Per Mahmoud: Mushaf page background stays LIGHT cream paper (#FBF6E9) even in dark/night mode — not inverted, `filter:none`, black text readable; immersive backdrop around the page stays dark burgundy. SW cache `siraj-prayer-v8`.
