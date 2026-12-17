import { METHODS, PRAYERS, prayerTimesYMD, fmtTime, qiblaBearing, methodForCountry,
  tzOffsetHours, cityDateParts, cityInstant } from './prayer.js';
import { CHAPTERS, chapterById } from './adhkar.js';
import { upcomingOccasions, nextRamadan, isRamadan, hijriParts, defaultRamadanYear, imsakiaRows } from './hijri.js';
import { TOTAL_PAGES, pageImageUrls, clampPage, buildIndex, normalizeAr, SURAH_NAMES, JUZ_START_PAGES } from './mushaf.js';

const $ = id => document.getElementById(id);
const PRESETS = [
  { name:'الزقازيق', country:'مصر', admin:'الشرقية', lat:30.5877, lng:31.5020, timezone:'Africa/Cairo', countryCode:'EG' },
  { name:'صبيح', country:'مصر', admin:'الشرقية', lat:30.62, lng:31.55, timezone:'Africa/Cairo', countryCode:'EG' },
  { name:'القاهرة', country:'مصر', admin:'', lat:30.0444, lng:31.2357, timezone:'Africa/Cairo', countryCode:'EG' },
  { name:'مكة المكرمة', country:'السعودية', admin:'', lat:21.3891, lng:39.8579, timezone:'Asia/Riyadh', countryCode:'SA' },
  { name:'المدينة المنورة', country:'السعودية', admin:'', lat:24.4672, lng:39.6111, timezone:'Asia/Riyadh', countryCode:'SA' },
  { name:'الرياض', country:'السعودية', admin:'', lat:24.7136, lng:46.6753, timezone:'Asia/Riyadh', countryCode:'SA' },
  { name:'دبي', country:'الإمارات', admin:'', lat:25.2048, lng:55.2708, timezone:'Asia/Dubai', countryCode:'AE' },
  { name:'الدوحة', country:'قطر', admin:'', lat:25.2854, lng:51.5310, timezone:'Asia/Qatar', countryCode:'QA' },
  { name:'الكويت', country:'الكويت', admin:'', lat:29.3759, lng:47.9774, timezone:'Asia/Kuwait', countryCode:'KW' },
  { name:'عمّان', country:'الأردن', admin:'', lat:31.9454, lng:35.9284, timezone:'Asia/Amman', countryCode:'JO' },
  { name:'إسطنبول', country:'تركيا', admin:'', lat:41.0082, lng:28.9784, timezone:'Europe/Istanbul', countryCode:'TR' },
  { name:'لندن', country:'المملكة المتحدة', admin:'إنجلترا', lat:51.5074, lng:-0.1278, timezone:'Europe/London', countryCode:'GB' },
  { name:'باريس', country:'فرنسا', admin:'', lat:48.8566, lng:2.3522, timezone:'Europe/Paris', countryCode:'FR' },
  { name:'نيويورك', country:'الولايات المتحدة', admin:'', lat:40.7128, lng:-74.0060, timezone:'America/New_York', countryCode:'US' },
  { name:'تورونتو', country:'كندا', admin:'', lat:43.6532, lng:-79.3832, timezone:'America/Toronto', countryCode:'CA' },
  { name:'كوالالمبور', country:'ماليزيا', admin:'', lat:3.1390, lng:101.6869, timezone:'Asia/Kuala_Lumpur', countryCode:'MY' },
  { name:'جاكرتا', country:'إندونيسيا', admin:'', lat:-6.2088, lng:106.8456, timezone:'Asia/Jakarta', countryCode:'ID' },
];
const ICONS = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>',
  moon:'<path d="M20 15A8.5 8.5 0 1 1 9 4a7 7 0 0 0 11 11z"/>',
  sleep:'<path d="M20 15A8.5 8.5 0 1 1 9 4a7 7 0 0 0 11 11zM17 3h4l-4 4h4"/>',
  sunrise:'<path d="M5 18a7 7 0 0 1 14 0M12 5V2M4.9 9.9L3 8M19.1 9.9L21 8M2 21h20M8 21h8"/>',
  prayer:'<circle cx="13" cy="5" r="2.2"/><path d="M13 8l-3 5 4 3v5M10 13l-4 2M14 16l4 1M4 21h17"/>',
  kaaba:'<path d="M4 10l8-5 8 5v9H4zM4 10l8 4 8-4M12 14v5"/>',
  plane:'<path d="M10.5 13.5L3 11l1.5-1.5L11 11l3.5-6.5c.6-1 2.5-1 2.5.5L15 12l4.5 1L21 14.5l-6.5 1L13 20l-1.8.5.8-4z"/>',
  shirt:'<path d="M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
  door:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="15" cy="12" r="1"/>',
  food:'<path d="M4 12h16a8 8 0 0 1-16 0zM2 20h20M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4"/>',
  home:'<path d="M4 11l8-7 8 7M6 9v11h12V9M10 20v-6h4v6"/>',
  mosque:'<path d="M7 21v-8a5 5 0 0 1 10 0v8M12 8V4M3 21h18M5 21v-6M19 21v-6"/>',
  heart:'<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  beads:'<circle cx="12" cy="12" r="8" stroke-dasharray="0.1 4.2" stroke-width="3"/><path d="M12 20v2"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
};
const svgIcon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.moon}</svg>`;

let state = { city: PRESETS[0], method:'auto', asr:1, hour12:true, reminder:0, notify:false,
  theme:'dark', alarms:{ fajr:true, dhuhr:true, asr:true, maghrib:true, isha:true },
  ramadan:{ iftar:false, suhoor:false, eid:false }, favorites:[],
  tasbih:{ word:'سُبْحَانَ اللَّهِ', count:0, target:33, rounds:0, total:0 },
  mushaf:{ page:1, bookmark:0, theme:'cream' }, installDismissed:false };
try { Object.assign(state, JSON.parse(localStorage.getItem('siraj-prayer') || '{}')); } catch {}
state.mushaf = { page:1, bookmark:0, theme:'cream', ...(state.mushaf||{}) };
const save = () => localStorage.setItem('siraj-prayer', JSON.stringify(state));
const method = () => state.method === 'auto' ? methodForCountry(state.city.countryCode) : state.method;
document.documentElement.dataset.theme = state.theme || 'dark';

let monthCursor = null, fired = new Set(), currentNext = null, todayCache = null;
function toast(msg){ const t=$('toast'); t.textContent=msg; t.hidden=false; setTimeout(()=>t.hidden=true,3400); }
function dayTimes(y,m,d){
  const off = tzOffsetHours(state.city.timezone, new Date(Date.UTC(y,m-1,d,12)));
  return prayerTimesYMD(y,m,d,{ lat:state.city.lat, lng:state.city.lng,
    method:method(), asrFactor:state.asr, tzOffset:off });
}
const cityLabel = () => state.city.name + (state.city.country ? '، ' + state.city.country : '');

/* ---------- Tabs ---------- */
const TAB_OF = { chapter:'adhkar', tasbih:'more', occasions:'more', alarms:'more', cities:'more', settings:'more' };
let lastNonMushaf = 'times';
function show(view){
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  const tab = TAB_OF[view] || view;
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.body.classList.toggle('mushaf-immersive-on', view === 'mushaf');
  if (view === 'mushaf') enterMushaf();
  else { lastNonMushaf = view; hideMushafTools(true); window.scrollTo({ top:0 }); }
}
document.querySelectorAll('.tabbar button').forEach(b => b.onclick = () => show(b.dataset.tab));
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => show(b.dataset.back));
$('cityPill').onclick = () => show('cities');
$('qiblaCityPill').onclick = () => show('cities');

/* ---------- Times ---------- */
function render(){
  const { city } = state, tz = city.timezone;
  const { y,m,d } = cityDateParts(tz);
  const times = dayTimes(y,m,d), now = Date.now();
  todayCache = { y,m,d,times };
  let next = null;
  for (const [key,name] of PRAYERS){
    if (key==='sunrise') continue;
    const at = cityInstant(y,m,d,times[key],tz);
    if (at > now){ next = {key,name,at,hour:times[key]}; break; }
  }
  if (!next){
    const t = new Date(Date.UTC(y,m-1,d+1));
    const tt = dayTimes(t.getUTCFullYear(), t.getUTCMonth()+1, t.getUTCDate());
    next = { key:'fajr', name:'الفجر', hour:tt.fajr,
      at: cityInstant(t.getUTCFullYear(), t.getUTCMonth()+1, t.getUTCDate(), tt.fajr, tz) };
  }
  $('cityPillText').textContent = cityLabel();
  $('qiblaCityText').textContent = cityLabel();
  try {
    $('hijriDate').textContent = new Intl.DateTimeFormat('ar-SA-u-ca-islamic',
      { timeZone:tz, weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(new Date());
    $('gregDate').textContent = new Intl.DateTimeFormat('ar-EG',
      { timeZone:tz, day:'numeric', month:'long', year:'numeric' }).format(new Date());
  } catch {}
  $('nextName').textContent = next.name;
  $('nextTime').textContent = fmtTime(next.hour, state.hour12);
  $('methodLine').textContent = METHODS[method()].name + (state.asr===2 ? ' · عصر حنفي' : '');
  $('polarNote').hidden = !times.polar;
  $('timesList').innerHTML = PRAYERS.map(([key,name],i)=>{
    const at = cityInstant(y,m,d,times[key],tz);
    const cls = key===next.key && at>now ? 'next' : (at<=now ? 'past' : 'upcoming');
    return `<div class="time-row ${cls}" style="animation-delay:${i*60}ms">
      <span class="nm">${name}</span><span class="tm">${fmtTime(times[key], state.hour12)}</span></div>`;
  }).join('');
  // sun ring: progress sunrise->maghrib
  const sr = cityInstant(y,m,d,times.sunrise,tz), mg = cityInstant(y,m,d,times.maghrib,tz);
  const frac = Math.min(1, Math.max(0, (now-sr)/Math.max(1,(mg-sr))));
  $('sunRingProg').style.strokeDashoffset = 326.7 * (1 - frac);
  $('sunRingDot').style.transform = `rotate(${frac*360}deg)`;
  $('sunRingDot').style.transformOrigin = '60px 60px';
  const q = qiblaBearing(city.lat, city.lng);
  $('qiblaDeg').textContent = q.toFixed(1);
  if (!compassOn) $('qiblaRing').style.transform = `rotate(${q}deg)`;
  $('imsakTime').textContent = fmtTime(times.fajr, state.hour12);
  $('iftarTime').textContent = fmtTime(times.maghrib, state.hour12);
  $('iftarAlarmSub').textContent = `نبهني قبل المغرب بنصف ساعة | ${fmtTime(times.maghrib - .5, state.hour12)}`;
  $('suhoorAlarmSub').textContent = `نبهني قبل الفجر بساعة | ${fmtTime(times.fajr - 1, state.hour12)}`;
  document.querySelectorAll('#presets button').forEach(b =>
    b.classList.toggle('active', b.dataset.name === city.name));
  renderMonth(y,m,d); renderAlarms(times); renderImsakia(); refreshAlarmUI(next); tick(next);
  return next;
}
function tick(next){
  if (next) currentNext = next;
  if (!currentNext) return;
  const diff = currentNext.at - Date.now();
  if (diff <= 0){ render(); return; }
  const s = Math.floor(diff/1000);
  $('countdown').textContent =
    [Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(v=>String(v).padStart(2,'0')).join(':');
  checkNotify();
}
setInterval(()=>tick(), 1000);
setInterval(()=>render(), 60000);

function chime(){
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    [523.25,659.25,783.99].forEach((f,i)=>{
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.frequency.value=f; o.type='sine';
      g.gain.setValueAtTime(.0001, ctx.currentTime+i*.45);
      g.gain.exponentialRampToValueAtTime(.25, ctx.currentTime+i*.45+.08);
      g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime+i*.45+1.1);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime+i*.45); o.stop(ctx.currentTime+i*.45+1.2);
    });
  }catch{}
}
function fire(id, title, body){
  if (fired.has(id)) return; fired.add(id);
  if ('Notification' in window && Notification.permission==='granted')
    new Notification('سِراج لمواقيت الصلاة', { body: title + ' · ' + body, icon:'icons/icon-192.png' });
  toast(title + ' · ' + body); chime();
  if (navigator.vibrate) navigator.vibrate([200,100,200]);
}
function checkNotify(){
  if (!state.notify || !todayCache) return;
  const { y,m,d,times } = todayCache, tz = state.city.timezone, now = Date.now();
  const due = (at, windowMs=60000) => now >= at && now < at + windowMs;
  for (const [key,name] of PRAYERS){
    if (key==='sunrise' || !state.alarms[key]) continue;
    const at = cityInstant(y,m,d,times[key],tz);
    if (due(at)) fire(at+':adhan', `حان الآن وقت ${name}`, `${state.city.name} — ${fmtTime(times[key], state.hour12)}`);
    if (state.reminder && due(at - state.reminder*60000))
      fire(at+':rem', `اقترب أذان ${name}`, `بعد ${state.reminder} دقائق — ${state.city.name}`);
  }
  const inRamadan = isRamadan();
  if (state.ramadan.iftar && inRamadan){
    const at = cityInstant(y,m,d,times.maghrib - .5,tz);
    if (due(at)) fire(at+':iftar', 'منبه الإفطار', `المغرب ${fmtTime(times.maghrib, state.hour12)} — ${state.city.name}`);
  }
  if (state.ramadan.suhoor && inRamadan){
    const at = cityInstant(y,m,d,times.fajr - 1,tz);
    if (due(at)) fire(at+':suhoor', 'منبه السحور', `الفجر ${fmtTime(times.fajr, state.hour12)} — ${state.city.name}`);
  }
  if (state.ramadan.eid){
    const h = hijriParts();
    if (h.m === 10 && h.d === 1){
      const at = cityInstant(y,m,d,times.sunrise - .5,tz);
      if (due(at)) fire(at+':eid', 'عيد فطر مبارك', 'صلاة العيد بعد الشروق — تقبل الله منا ومنكم');
    }
  }
}
function renderMonth(cy, cm, todayD){
  if (!monthCursor) monthCursor = { y:cy, m:cm };
  const { y, m } = monthCursor;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  $('monthTitle').textContent = new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'})
    .format(new Date(Date.UTC(y,m-1,15))) + ' — ' + state.city.name;
  let html = '<tr><th>اليوم</th>' + PRAYERS.map(([,n])=>`<th>${n}</th>`).join('') + '</tr>';
  for (let d=1; d<=days; d++){
    const t = dayTimes(y,m,d);
    html += `<tr class="${y===cy&&m===cm&&d===todayD?'today':''}"><td>${d}</td>` +
      PRAYERS.map(([k])=>`<td>${fmtTime(t[k], state.hour12)}</td>`).join('') + '</tr>';
  }
  $('monthTable').innerHTML = html;
}
$('prevMonth').onclick = ()=>{ monthCursor.m--; if(monthCursor.m<1){monthCursor.m=12;monthCursor.y--;} render(); };
$('nextMonth').onclick = ()=>{ monthCursor.m++; if(monthCursor.m>12){monthCursor.m=1;monthCursor.y++;} render(); };

/* ---------- Adhkar ---------- */
function renderAdhkar(filter=''){
  const q = filter.trim();
  const tiles = CHAPTERS.filter(c => c.tile);
  $('adhkarTiles').innerHTML = tiles.map(c =>
    `<button class="tile" data-ch="${c.id}">${svgIcon(c.icon)}<span>${c.tile}</span></button>`).join('');
  const list = CHAPTERS.filter(c => !q || c.title.includes(q) ||
    c.items.some(i => i.text.includes(q)));
  $('chapterList').innerHTML = list.length ? list.map(c =>
    `<button class="chapter-row" data-ch="${c.id}">
      <span class="num">${CHAPTERS.indexOf(c)+1}</span><span>${c.title}</span>
      <span class="chev">‹</span></button>`).join('')
    : '<p class="muted center">لا نتائج — جرّب كلمة أخرى.</p>';
  document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => openChapter(b.dataset.ch));
}
$('adhkarSearch').addEventListener('input', e => renderAdhkar(e.target.value));
function openChapter(id){
  const c = chapterById(id); if (!c) return;
  $('chapterTitle').textContent = c.title;
  $('chapterItems').innerHTML = c.items.map((item,i)=>`
    <div class="dhikr-card">
      <p class="dhikr-text">${item.text}</p>
      <div class="dhikr-meta"><span class="dhikr-src">${item.source}</span>
        <button class="count-btn" data-i="${i}" data-repeat="${item.repeat}">
          <svg class="count-ring" viewBox="0 0 42 42"><circle class="track" cx="21" cy="21" r="17"/>
          <circle class="prog" cx="21" cy="21" r="17" stroke-dasharray="106.8" stroke-dashoffset="106.8"/></svg>
          <span class="cnt">0 / ${item.repeat}</span></button>
      </div></div>`).join('');
  document.querySelectorAll('.count-btn').forEach(btn=>{
    let n = 0; const rep = +btn.dataset.repeat;
    btn.onclick = ()=>{
      if (n >= rep){ n = 0; }
      else { n++; if (navigator.vibrate) navigator.vibrate(n===rep ? [120,60,180] : 25); }
      btn.querySelector('.cnt').textContent = `${n} / ${rep}`;
      btn.querySelector('.prog').style.strokeDashoffset = 106.8 * (1 - n/rep);
      btn.classList.toggle('done', n >= rep);
    };
  });
  show('chapter');
}

/* ---------- Qibla compass ---------- */
let compassOn = false;
$('compassBtn').onclick = async ()=>{
  try{
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission)
      await DeviceOrientationEvent.requestPermission();
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    compassOn = true;
    $('compassNote').textContent = 'حرّك الهاتف أفقيًا؛ السهم يشير للقبلة.';
  }catch{ $('compassNote').textContent = 'تعذّر تفعيل البوصلة على هذا الجهاز.'; }
};
function onOrient(e){
  const heading = e.webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null);
  if (heading == null) return;
  $('qiblaRing').style.transform = `rotate(${qiblaBearing(state.city.lat, state.city.lng) - heading}deg)`;
}

/* ---------- Ramadan ---------- */
function ramadanCardSVG(title, sub, c1, c2){
  return `<svg viewBox="0 0 336 448" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g${c1.slice(1)}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <rect width="336" height="448" fill="url(#g${c1.slice(1)})"/>
  <path d="M228 58a62 62 0 1 0 40 98 76 76 0 0 1-40-98z" fill="#E9B85B"/>
  <g fill="#FFE9B8"><circle cx="52" cy="70" r="3"/><circle cx="286" cy="196" r="2.6"/><circle cx="70" cy="170" r="2.4"/><circle cx="150" cy="52" r="2.4"/></g>
  <path d="M0 372 Q84 340 168 366 T336 360 V448 H0Z" fill="rgba(0,0,0,.3)"/>
  <g fill="#2A0E18"><rect x="216" y="318" width="76" height="46"/><path d="M230 318a24 24 0 0 1 48 0z"/><rect x="204" y="296" width="10" height="68"/><path d="M201 296l8-16 8 16z"/></g>
  <text x="168" y="248" text-anchor="middle" font-family="Cairo,sans-serif" font-size="42" font-weight="900" fill="#FFF7F0">${title}</text>
  <text x="168" y="292" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="21" fill="#F3D9DE">${sub}</text>
  <text x="168" y="424" text-anchor="middle" font-family="Cairo,sans-serif" font-size="17" font-weight="800" fill="#E9B85B">سِراج ☾</text></svg>`;
}
function renderRamadan(){
  const r = nextRamadan();
  if (r){
    $('ramadanCount').textContent = r.daysLeft === 0
      ? `رمضان ${r.hijriYear} هـ — الشهر الكريم جارٍ، تقبل الله صيامكم`
      : `بقي على رمضان ${r.hijriYear} هـ: ${r.daysLeft} يومًا (${new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric'}).format(r.date)})`;
  }
  const cards = [
    ['رمضان كريم','كل عام وأنتم بخير','#7A1E38','#4A1420'],
    ['تقبل الله صيامكم','وجعل أيامكم نورًا وبركة','#93314B','#5A1428'],
    ['أهلًا رمضان','شهر القرآن والقيام','#4A1420','#2A0E18'],
  ];
  $('ramadanCards').innerHTML = cards.map(([t,s,c1,c2],i)=>
    `<div class="rcard">${ramadanCardSVG(t,s,c1,c2)}
     <button class="btn ghost small-btn" data-card="${i}">تنزيل البطاقة</button></div>`).join('');
  document.querySelectorAll('[data-card]').forEach(b => b.onclick = ()=>{
    const [t,s,c1,c2] = cards[+b.dataset.card];
    const blob = new Blob([ramadanCardSVG(t,s,c1,c2)], { type:'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'siraj-ramadan-card.svg'; a.click();
    URL.revokeObjectURL(a.href);
  });
  $('iftarToggle').checked = state.ramadan.iftar;
  $('suhoorToggle').checked = state.ramadan.suhoor;
  $('eidToggle').checked = state.ramadan.eid;
}

/* ---------- Imsakia (Ramadan timetable) ---------- */
let imsakiaYear = defaultRamadanYear();
function imsakiaData(){
  return imsakiaRows(imsakiaYear, (y,m,d)=>dayTimes(y,m,d));
}
const IMSAKIA_COLS = [['fajr','الإمساك'],['sunrise','الشروق'],['dhuhr','الظهر'],
  ['asr','العصر'],['maghrib','المغرب / الإفطار'],['isha','العشاء']];
function renderImsakia(){
  const sel = $('imsakiaYearSel'); if (!sel) return;
  if (!sel.options.length){
    const base = defaultRamadanYear();
    for (let y = base - 1; y <= base + 2; y++){
      const o = document.createElement('option');
      o.value = y; o.textContent = y + ' هـ'; sel.appendChild(o);
    }
    sel.value = String(imsakiaYear);
  }
  const rows = imsakiaData();
  const { y:cy, m:cm, d:cd } = cityDateParts(state.city.timezone);
  const wd = new Intl.DateTimeFormat('ar-EG',{weekday:'long',timeZone:'UTC'});
  const gd = new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',timeZone:'UTC'});
  $('imsakiaSub').textContent =
    `إمساكية رمضان ${imsakiaYear} هـ — ${cityLabel()} · ${METHODS[method()].name}` +
    (rows.length ? ` · ${rows.length} يومًا` : '');
  $('imsakiaTable').innerHTML =
    '<tr><th>اليوم</th><th>التاريخ الهجري</th><th>التاريخ الميلادي</th>' +
    IMSAKIA_COLS.map(([,n])=>`<th>${n}</th>`).join('') + '</tr>' +
    rows.map(r=>{
      const today = r.y===cy && r.m===cm && r.d===cd;
      return `<tr class="${today?'today':''}"><td>${wd.format(r.date)}</td>` +
        `<td>${r.hijriDay} رمضان</td><td>${gd.format(r.date)}</td>` +
        IMSAKIA_COLS.map(([k])=>`<td>${fmtTime(r.times[k], state.hour12)}</td>`).join('') + '</tr>';
    }).join('');
}
$('imsakiaYearSel').onchange = e=>{ imsakiaYear = +e.target.value; renderImsakia(); };
$('imsakiaPrint').onclick = ()=>window.print();
$('imsakiaDownload').onclick = ()=>{
  const rows = imsakiaData();
  const wd = new Intl.DateTimeFormat('ar-EG',{weekday:'long',timeZone:'UTC'});
  const gd = new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const body = rows.map(r=>`<tr><td>${wd.format(r.date)}</td><td>${r.hijriDay} رمضان ${imsakiaYear} هـ</td>` +
    `<td>${gd.format(r.date)}</td>` +
    IMSAKIA_COLS.map(([k])=>`<td>${fmtTime(r.times[k], state.hour12)}</td>`).join('') + '</tr>').join('');
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>إمساكية رمضان ${imsakiaYear} هـ — ${cityLabel()}</title>
<style>body{font-family:Tajawal,system-ui,sans-serif;color:#2B1A1E;margin:24px}
h1{color:#7A1E38;text-align:center}table{width:100%;border-collapse:collapse}
th{background:linear-gradient(135deg,#93314B,#7A1E38);color:#fff;padding:10px 6px}
td{padding:8px 6px;text-align:center;border-bottom:1px solid #EBDCDD}
tr:nth-child(even) td{background:#FBF0F2}.note{color:#7A6A6E;text-align:center}</style></head><body>
<h1>🌙 إمساكية رمضان ${imsakiaYear} هـ</h1>
<p class="note">${cityLabel()} · ${METHODS[method()].name} · سِراج لمواقيت الصلاة</p>
<table><tr><th>اليوم</th><th>التاريخ الهجري</th><th>التاريخ الميلادي</th>${IMSAKIA_COLS.map(([,n])=>`<th>${n}</th>`).join('')}</tr>${body}</table>
<p class="note">الإمساك هو وقت الفجر، والإفطار وقت المغرب. التواريخ الهجرية بالحساب الفلكي التقريبي، وقد تختلف بيوم حسب رؤية الهلال.</p>
</body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type:'text/html' }));
  a.download = `imsakia-ramadan-${imsakiaYear}-${state.city.name}.html`; a.click();
  URL.revokeObjectURL(a.href);
  toast('نُزّلت الإمساكية — افتحها واطبعها أو احفظها PDF');
};
$('imsakiaShare').onclick = async ()=>{
  const rows = imsakiaData(), first = rows[0], last = rows[rows.length-1];
  const gd = new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const text = `🌙 إمساكية رمضان ${imsakiaYear} هـ — ${cityLabel()}\n` +
    (first ? `أول رمضان: ${gd.format(first.date)} · إمساك ${fmtTime(first.times.fajr, state.hour12)} · إفطار ${fmtTime(first.times.maghrib, state.hour12)}\n` : '') +
    (last ? `آخر يوم: ${gd.format(last.date)} · إفطار ${fmtTime(last.times.maghrib, state.hour12)}\n` : '') +
    'من تطبيق سِراج لمواقيت الصلاة';
  try{
    if (navigator.share) await navigator.share({ title:'إمساكية رمضان — سِراج', text, url:location.href });
    else { await navigator.clipboard.writeText(text + '\n' + location.href); toast('نُسخت الإمساكية — الصقها وشاركها'); }
  }catch{}
};

for (const [id,key] of [['iftarToggle','iftar'],['suhoorToggle','suhoor'],['eidToggle','eid']])
  $(id).onchange = async e=>{
    state.ramadan[key] = e.target.checked; save();
    if (e.target.checked){
      state.notify = true; save(); refreshAlarmUI();
      if ('Notification' in window && Notification.permission==='default')
        await Notification.requestPermission();
      toast('المنبه يعمل ما دامت الصفحة مفتوحة');
    }
  };

/* ---------- More ---------- */
const MORE = [
  ['tasbih','السبحة','beads'],['occasions','المناسبات','calendar'],['alarms','المنبه','bell'],
  ['cities','المدن','pin'],['settings','الإعدادات','sliders'],['install','ثبّت التطبيق','bell'],
];
$('moreList').innerHTML = MORE.map(([v,name,icon],i)=>
  `<button class="more-row ${i%2?'alt':''}" data-view="${v}">${svgIcon(icon)}<span>${name}</span><span class="chev">‹</span></button>`).join('');
document.querySelectorAll('.more-row').forEach(b => b.onclick = () =>
  b.dataset.view === 'install' ? openInstallSheet() : show(b.dataset.view));

/* Tasbih */
const TASBIH_WORDS = ['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','أَسْتَغْفِرُ اللَّهَ','لَا إِلَهَ إِلَّا اللَّهُ'];
function renderTasbih(){
  const t = state.tasbih;
  $('tasbihPresets').innerHTML = TASBIH_WORDS.map(w =>
    `<button class="${w===t.word?'active':''}" data-w="${w}">${w}</button>`).join('');
  document.querySelectorAll('#tasbihPresets button').forEach(b => b.onclick = ()=>{
    state.tasbih.word = b.dataset.w; state.tasbih.count = 0; save(); renderTasbih();
  });
  $('tasbihWord').textContent = t.word;
  $('tasbihCount').textContent = t.count;
  $('tasbihTarget').textContent = 'من ' + t.target;
  $('tasbihRounds').textContent = t.rounds;
  $('tasbihTotal').textContent = t.total;
  $('tasbihTargetBtn').textContent = 'الهدف: ' + t.target;
}
$('tasbihBtn').onclick = ()=>{
  const t = state.tasbih; t.count++; t.total++;
  if (navigator.vibrate) navigator.vibrate(t.count >= t.target ? [120,60,180] : 20);
  if (t.count >= t.target){ t.rounds++; t.count = 0; toast('أتممت جولة — تقبل الله'); }
  save(); renderTasbih();
};
$('tasbihTargetBtn').onclick = ()=>{
  state.tasbih.target = state.tasbih.target === 33 ? 100 : 33; save(); renderTasbih();
};
$('tasbihReset').onclick = ()=>{ state.tasbih = { ...state.tasbih, count:0, rounds:0, total:0 }; save(); renderTasbih(); };

/* Occasions */
function renderOccasions(){
  $('occList').innerHTML = upcomingOccasions().map(o=>`
    <div class="occ-row"><span><b>${o.name}</b>
      <small>${new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(o.date)} · ${o.hijriYear} هـ</small></span>
      <span class="occ-days">${o.daysLeft===0?'اليوم':o.daysLeft===1?'غدًا':'بعد '+o.daysLeft+' يومًا'}</span></div>`).join('');
}

/* Alarms */
function renderAlarms(times){
  const html = PRAYERS.filter(([k])=>k!=='sunrise').map(([key,name])=>`
    <label class="toggle-row"><span><b>${name}</b>
      <small>${times ? fmtTime(times[key], state.hour12) : ''} — ${state.city.name}</small></span>
      <input type="checkbox" data-alarm="${key}" ${state.alarms[key]?'checked':''}><i></i></label>`).join('');
  $('alarmList').innerHTML = html;
  $('alarmSheetList').innerHTML = html;
  document.querySelectorAll('[data-alarm]').forEach(c => c.onchange = ()=>{
    state.alarms[c.dataset.alarm] = c.checked; save();
    document.querySelectorAll(`[data-alarm="${c.dataset.alarm}"]`)
      .forEach(x => x.checked = c.checked);
  });
}
/* Alarm sheet (opened from header icon + countdown pill) */
function refreshAlarmUI(next){
  const on = !!state.notify;
  document.querySelectorAll('[data-alarm-open]').forEach(b=>{
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.title = on ? 'منبه الأذان مفعّل — اضغط للضبط' : 'منبه الأذان — اضغط للتفعيل والضبط';
  });
  $('sheetNotifyChk').checked = on;
  $('notifyChk').checked = on;
  $('sheetReminderSel').value = String(state.reminder);
  $('reminderSel').value = String(state.reminder);
  const n = next || currentNext;
  $('alarmSheetSub').textContent = cityLabel() +
    (n ? ` · الصلاة القادمة: ${n.name} ${fmtTime(n.hour, state.hour12)}` : '') +
    (on ? ' · المنبه مفعّل' : ' · المنبه متوقف');
}
function openAlarmSheet(){ refreshAlarmUI(); $('alarmSheet').hidden = false; }
function closeAlarmSheet(){ $('alarmSheet').hidden = true; }
document.querySelectorAll('[data-alarm-open]').forEach(b => b.onclick = openAlarmSheet);
$('alarmSheetX').onclick = closeAlarmSheet;
$('alarmSheet').addEventListener('click', e=>{ if (e.target === $('alarmSheet')) closeAlarmSheet(); });
document.addEventListener('keydown', e=>{ if (e.key === 'Escape') closeAlarmSheet(); });
async function setNotify(on){
  state.notify = on; save(); refreshAlarmUI();
  if (on && 'Notification' in window && Notification.permission==='default')
    await Notification.requestPermission();
  if (on) toast('التنبيه يعمل ما دامت الصفحة مفتوحة');
}
$('sheetNotifyChk').onchange = e=>setNotify(e.target.checked);
$('sheetReminderSel').onchange = e=>{ state.reminder=+e.target.value; save(); refreshAlarmUI(); };
$('alarmTestBtn').onclick = async ()=>{
  if ('Notification' in window && Notification.permission==='default')
    await Notification.requestPermission();
  const body = `تجربة منبه سِراج — ${cityLabel()}`;
  if ('Notification' in window && Notification.permission==='granted')
    new Notification('سِراج لمواقيت الصلاة', { body, icon:'icons/icon-192.png' });
  else if ('Notification' in window && Notification.permission==='denied')
    toast('الإشعارات محظورة من المتصفح — فعّلها من إعدادات الموقع');
  toast('🔔 ' + body); chime();
  if (navigator.vibrate) navigator.vibrate([200,100,200]);
};
$('notifyChk').checked = state.notify;
$('notifyChk').onchange = e=>setNotify(e.target.checked);
$('reminderSel').value = String(state.reminder);
$('reminderSel').onchange = e=>{ state.reminder=+e.target.value; save(); refreshAlarmUI(); };

/* Cities: search, presets, favorites, geolocation */
let debounce, aborter;
$('citySearch').addEventListener('input', e=>{
  clearTimeout(debounce);
  const q = e.target.value.trim(), box = $('searchResults');
  if (q.length < 2){ box.hidden = true; return; }
  debounce = setTimeout(async ()=>{
    box.hidden = false;
    box.innerHTML = '<div class="empty">جارٍ البحث في مدن العالم…</div>';
    aborter?.abort(); aborter = new AbortController();
    try{
      const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=ar&format=json&name='
        + encodeURIComponent(q), { signal: aborter.signal });
      const results = (await res.json()).results || [];
      if (!results.length){ box.innerHTML = '<div class="empty">لا نتائج — جرّب اسمًا آخر أو بالإنجليزية.</div>'; return; }
      box.innerHTML = '';
      for (const r of results){
        const b = document.createElement('button');
        b.innerHTML = '<b></b><span></span>';
        b.querySelector('b').textContent = r.name;
        b.querySelector('span').textContent =
          [r.admin1, r.country].filter(Boolean).join(' · ') + (r.timezone ? ' · ' + r.timezone : '');
        b.onclick = ()=>{
          setCity({ name:r.name, country:r.country||'', admin:r.admin1||'',
            lat:r.latitude, lng:r.longitude, timezone:r.timezone||'UTC', countryCode:r.country_code||'' });
          box.hidden = true; $('citySearch').value = ''; show('times');
        };
        box.appendChild(b);
      }
    }catch(err){
      if (err.name !== 'AbortError')
        box.innerHTML = '<div class="empty">تعذّر البحث (يلزم إنترنت) — اختر من المدن السريعة.</div>';
    }
  }, 350);
});
document.addEventListener('click', e=>{
  if (!e.target.closest('.search-box')) $('searchResults').hidden = true;
});
function setCity(city){
  state.city = city; monthCursor = null; fired.clear(); save(); render();
  toast('تم اختيار ' + city.name + (city.country ? ' — ' + city.country : ''));
}
$('presets').innerHTML = '';
for (const p of PRESETS){
  const b = document.createElement('button');
  b.textContent = p.name; b.dataset.name = p.name;
  b.onclick = ()=>{ setCity(p); show('times'); };
  $('presets').appendChild(b);
}
function renderFavorites(){
  $('favList').innerHTML = state.favorites.length ? state.favorites.map((f,i)=>`
    <div class="fav-row" data-fav="${i}"><span>★ ${f.name}${f.country?' — '+f.country:''}</span>
    <button class="del" data-del="${i}" aria-label="حذف">✕</button></div>`).join('')
    : '<p class="muted">لا مدن مفضلة بعد.</p>';
  document.querySelectorAll('[data-fav]').forEach(r => r.onclick = e=>{
    if (e.target.dataset.del !== undefined) return;
    setCity(state.favorites[+r.dataset.fav]); show('times');
  });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = ()=>{
    state.favorites.splice(+b.dataset.del,1); save(); renderFavorites();
  });
}
$('favAdd').onclick = ()=>{
  if (!state.favorites.some(f => f.name===state.city.name && f.lat===state.city.lat))
    state.favorites.push(state.city);
  save(); renderFavorites(); toast('أُضيفت ' + state.city.name + ' للمفضلة');
};
$('geoBtn').onclick = ()=>{
  if (!navigator.geolocation){ toast('المتصفح لا يدعم تحديد الموقع'); return; }
  toast('جارٍ تحديد موقعك…');
  navigator.geolocation.getCurrentPosition(async pos=>{
    const { latitude:lat, longitude:lng } = pos.coords;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    let name='موقعي الحالي', country='', admin='', countryCode='';
    try{
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`);
      const j = await r.json();
      name = j.city || j.locality || name; country = j.countryName || '';
      admin = j.principalSubdivision || ''; countryCode = j.countryCode || '';
    }catch{}
    setCity({ name, country, admin, lat, lng, timezone, countryCode }); show('times');
  }, ()=>toast('تعذّر تحديد الموقع — ابحث عن مدينتك بالاسم'), { timeout:10000 });
};

/* Settings */
const methodSel = $('methodSel');
for (const [k,v] of Object.entries(METHODS)){
  const o = document.createElement('option'); o.value=k; o.textContent=v.name; methodSel.appendChild(o);
}
methodSel.value = state.method; $('asrSel').value = String(state.asr);
$('hourSel').value = state.hour12 ? '12' : '24'; $('themeSel').value = state.theme || 'dark';
methodSel.onchange = e=>{ state.method=e.target.value; save(); render(); };
$('asrSel').onchange = e=>{ state.asr=+e.target.value; save(); render(); };
$('hourSel').onchange = e=>{ state.hour12=e.target.value==='12'; save(); render(); };
$('themeSel').onchange = e=>{ state.theme=e.target.value;
  document.documentElement.dataset.theme = state.theme; save(); };


/* ---------- Mushaf (Madinah 604 pages, Uthmani) ---------- */
let mushafIndex = null, mushafMetaTried = false;
async function loadMushafMeta(){
  if (mushafIndex || mushafMetaTried) return;
  mushafMetaTried = true;
  try{
    const cached = localStorage.getItem('siraj-mushaf-meta');
    if (cached) mushafIndex = buildIndex(JSON.parse(cached));
    const res = await fetch('https://api.alquran.cloud/v1/meta');
    const j = await res.json();
    if (j?.data?.surahs?.references?.length === 114){
      mushafIndex = buildIndex(j.data);
      try{ localStorage.setItem('siraj-mushaf-meta', JSON.stringify(j.data)); }catch{}
    }
  }catch{}
  renderMushafMeta(); renderIndex();
}
function renderMushafMeta(){
  const p = state.mushaf.page;
  const info = mushafIndex ? mushafIndex.pageInfo(p) : null;
  $('mushafMeta').innerHTML =
    `<span>${info?.surahs?.length ? 'سورة ' + info.surahs.join(' · ') : 'المصحف'}</span>` +
    `<span>الجزء ${info?.juz ?? ''}${info?.hizb ? ' · الحزب ' + info.hizb : ''}</span>`;
  $('mushafPageNo').textContent = `صفحة ${p} / ${TOTAL_PAGES}`;
  $('mushafJump').value = p;
  $('mushafBookmark').textContent = state.mushaf.bookmark === p
    ? '🔖 هذه علامتك' : (state.mushaf.bookmark ? `🔖 علامة: ${state.mushaf.bookmark}` : '🔖 علامة');
  $('mushafContinue').textContent = `أكمل من صفحة ${p}`;
}
function openMushafPage(p){
  p = clampPage(p); state.mushaf.page = p; save();
  const img = $('mushafImg'), urls = pageImageUrls(p);
  $('mushafError').hidden = true; $('mushafLoading').hidden = false;
  img.style.visibility = 'hidden';
  let i = 0;
  img.onload = ()=>{ $('mushafLoading').hidden = true; img.style.visibility = 'visible'; };
  img.onerror = ()=>{
    if (++i < urls.length) img.src = urls[i];
    else { $('mushafLoading').hidden = true; $('mushafError').hidden = false; }
  };
  img.src = urls[0];
  // preload neighbours for smooth turns + offline cache
  [p-1, p+1].filter(n => n >= 1 && n <= TOTAL_PAGES)
    .forEach(n => { const im = new Image(); im.src = pageImageUrls(n)[0]; });
  renderMushafMeta();
}
$('mushafNext').onclick = ()=>openMushafPage(state.mushaf.page + 1);
$('mushafPrev').onclick = ()=>openMushafPage(state.mushaf.page - 1);
$('mushafRetry').onclick = ()=>openMushafPage(state.mushaf.page);
$('mushafJump').onchange = e=>openMushafPage(+e.target.value);
$('mushafContinue').onclick = ()=>openMushafPage(state.mushaf.page);
$('mushafBookmark').onclick = ()=>{
  if (state.mushaf.bookmark && state.mushaf.bookmark !== state.mushaf.page)
    openMushafPage(state.mushaf.bookmark);
  else { state.mushaf.bookmark = state.mushaf.page; save(); renderMushafMeta();
    toast('حُفظت علامتك عند صفحة ' + state.mushaf.page); }
};
$('mushafBookmark').oncontextmenu = e=>{ e.preventDefault();
  state.mushaf.bookmark = state.mushaf.page; save(); renderMushafMeta();
  toast('حُفظت علامتك عند صفحة ' + state.mushaf.page); };
$('mushafTheme').value = state.mushaf.theme || 'cream';
$('mushafFrame').className = 'mushaf-frame ' + (state.mushaf.theme || 'cream');
$('mushafTheme').onchange = e=>{
  state.mushaf.theme = e.target.value; save();
  $('mushafFrame').className = 'mushaf-frame ' + state.mushaf.theme;
};
/* Immersive reader: tap toggles tools, swipe turns page, tools auto-hide */
let toolsTimer = null, hintTimer = null;
const immersiveEl = () => $('mushafImmersive');
function hideMushafTools(force){
  clearTimeout(toolsTimer);
  if (!force && !$('mushafIndex').hidden) return; // keep tools while index sheet open
  immersiveEl().classList.remove('tools-visible');
}
function showMushafTools(ms = 3000){
  immersiveEl().classList.add('tools-visible');
  immersiveEl().classList.remove('hint-visible');
  clearTimeout(toolsTimer);
  toolsTimer = setTimeout(()=>hideMushafTools(), ms);
}
function toggleMushafTools(){
  immersiveEl().classList.contains('tools-visible') ? hideMushafTools(true) : showMushafTools();
}
function enterMushaf(){
  loadMushafMeta();
  if (!$('mushafImg').src) openMushafPage(state.mushaf.page);
  showMushafTools(2800); // brief reveal so tools are discoverable, then auto-hide
  clearTimeout(hintTimer);
  hintTimer = setTimeout(()=>{
    if (!immersiveEl().classList.contains('tools-visible')){
      immersiveEl().classList.add('hint-visible');
      hintTimer = setTimeout(()=>immersiveEl().classList.remove('hint-visible'), 2600);
    }
  }, 3000);
}
$('mushafExit').onclick = ()=>{
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  $('mushafIndex').hidden = true;
  show(lastNonMushaf || 'times');
};
$('mushafFullscreen').onclick = async ()=>{
  try{
    if (document.fullscreenElement) await document.exitFullscreen();
    else await immersiveEl().requestFullscreen();
    showMushafTools();
  }catch{ toast('ملء الشاشة غير متاح في هذا المتصفح'); }
};
let press = null;
$('mushafFrame').addEventListener('pointerdown', e=>{
  press = { x:e.clientX, y:e.clientY, t:Date.now() };
});
$('mushafFrame').addEventListener('pointerup', e=>{
  if (!press) return;
  const dx = e.clientX - press.x, dy = e.clientY - press.y, dt = Date.now() - press.t;
  press = null;
  if (e.target.closest('button,input,select,a')) return;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4){
    // swipe: turn page, do NOT toggle tools (RTL book: right = next)
    openMushafPage(state.mushaf.page + (dx > 0 ? 1 : -1));
  } else if (Math.abs(dx) < 14 && Math.abs(dy) < 14 && dt < 450){
    toggleMushafTools(); // tap
  }
});
$('mushafFrame').addEventListener('pointercancel', ()=>{ press = null; });
for (const bar of ['mushafTopBar','mushafBottomBar']){
  $(bar).addEventListener('pointerdown', ()=>showMushafTools(4500));
  $(bar).addEventListener('focusin', ()=>{ clearTimeout(toolsTimer); });
  $(bar).addEventListener('focusout', ()=>showMushafTools(3000));
}
document.addEventListener('keydown', e=>{
  if (!$('view-mushaf').classList.contains('active')) return;
  if (e.key === 'ArrowLeft') openMushafPage(state.mushaf.page + 1);
  if (e.key === 'ArrowRight') openMushafPage(state.mushaf.page - 1);
  if (e.key === 'Escape'){
    if (!$('mushafIndex').hidden){ $('mushafIndex').hidden = true; showMushafTools(); }
    else hideMushafTools(true);
  }
});
let indexMode = 'surahs';
$('mushafIndexBtn').onclick = ()=>{
  const el = $('mushafIndex'); el.hidden = !el.hidden;
  if (!el.hidden){ loadMushafMeta(); renderIndex(); clearTimeout(toolsTimer);
    immersiveEl().classList.add('tools-visible'); }
  else showMushafTools();
};
$('mushafIndexX').onclick = ()=>{ $('mushafIndex').hidden = true; showMushafTools(); };
document.querySelectorAll('[data-idx]').forEach(b => b.onclick = ()=>{
  indexMode = b.dataset.idx;
  document.querySelectorAll('[data-idx]').forEach(x => x.classList.toggle('active', x === b));
  $('surahSearch').style.display = indexMode === 'surahs' ? '' : 'none';
  renderIndex();
});
$('surahSearch').addEventListener('input', renderIndex);
function renderIndex(){
  const box = $('indexList'); if (!box) return;
  if (indexMode === 'juzs'){
    const juzs = mushafIndex?.juzs?.length ? mushafIndex.juzs
      : JUZ_START_PAGES.map((page,i)=>({ number:i+1, page }));
    box.innerHTML = juzs.map(j=>`
      <button class="index-row" data-page="${j.page}"><span class="num">${j.number}</span>
      <span>الجزء ${j.number}${j.surah ? `<small>يبدأ بـ ${j.surah} · آية ${j.ayah}</small>` : ''}</span>
      <span class="pg">صفحة ${j.page}</span></button>`).join('');
  } else {
    const q = normalizeAr($('surahSearch').value);
    const surahs = mushafIndex?.surahs?.length ? mushafIndex.surahs
      : SURAH_NAMES.map((name,i)=>({ number:i+1, name, page:0 }));
    const list = surahs.filter(s => !q || normalizeAr(s.name).includes(q) || String(s.number) === q);
    box.innerHTML = list.length ? list.map(s=>`
      <button class="index-row" data-page="${s.page}" ${s.page ? '' : 'disabled'}>
      <span class="num">${s.number}</span>
      <span>سورة ${s.name}${s.ayahs ? `<small>${s.revelation} · ${s.ayahs} آية</small>` : ''}</span>
      <span class="pg">${s.page ? 'صفحة ' + s.page : '…'}</span></button>`).join('')
      : '<p class="muted center">لا نتائج.</p>';
  }
  box.querySelectorAll('[data-page]').forEach(b => b.onclick = ()=>{
    if (+b.dataset.page) { openMushafPage(+b.dataset.page); $('mushafIndex').hidden = true;
      hideMushafTools(true); }
  });
}
/* entering the mushaf tab is handled by show() -> enterMushaf() */

/* ---------- PWA install flow ---------- */
let deferredPrompt = null;
const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function refreshInstallUI(){
  const showIt = !isStandalone();
  document.querySelectorAll('[data-install]').forEach(b => b.hidden = !showIt);
  $('installBanner').hidden = !(showIt && !state.installDismissed);
  const row = document.querySelector('.more-row[data-view="install"]');
  if (row) row.style.display = showIt ? '' : 'none';
}
window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault(); deferredPrompt = e; refreshInstallUI();
});
window.addEventListener('appinstalled', ()=>{
  deferredPrompt = null; $('installSheet').hidden = true; refreshInstallUI();
  toast('تم تثبيت سِراج — تقبل الله');
});
async function promptInstall(){
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null; refreshInstallUI();
  return outcome === 'accepted';
}
function openInstallSheet(){
  if (isStandalone()){ toast('التطبيق مثبّت بالفعل على جهازك'); return; }
  const steps = isIOS()
    ? ['اضغط زر <b>المشاركة</b> ⤴ أسفل الشاشة في سفاري.',
       'اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.',
       'اضغط <b>«إضافة»</b> — ستظهر أيقونة سِراج على شاشتك.']
    : deferredPrompt
      ? ['اضغط <b>«ثبّت الآن»</b> بالأسفل.', 'أكّد التثبيت في النافذة التي تظهر.']
      : ['افتح قائمة المتصفح <b>⋮</b> أعلى الشاشة.',
         'اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.',
         'أكّد — ستظهر أيقونة سِراج على شاشتك.'];
  $('installSteps').innerHTML = steps.map(s => `<li>${s}</li>`).join('');
  $('installNow').hidden = !deferredPrompt;
  $('installSheet').hidden = false;
}
document.querySelectorAll('[data-install]').forEach(b => b.onclick = async ()=>{
  if (!(await promptInstall())) openInstallSheet();
});
$('installNow').onclick = async ()=>{ if (await promptInstall()) $('installSheet').hidden = true; };
$('installSheetX').onclick = ()=>{ $('installSheet').hidden = true; };
$('installSheet').addEventListener('click', e=>{
  if (e.target === $('installSheet')) $('installSheet').hidden = true;
});
$('installBannerX').onclick = ()=>{
  state.installDismissed = true; save(); refreshInstallUI();
};
refreshInstallUI();

renderAdhkar(); renderRamadan(); renderTasbih(); renderOccasions(); renderFavorites(); render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
