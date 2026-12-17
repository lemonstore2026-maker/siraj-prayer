import { METHODS, PRAYERS, prayerTimesYMD, fmtTime, qiblaBearing, methodForCountry,
  tzOffsetHours, cityDateParts, cityInstant } from './prayer.js';

const $ = id => document.getElementById(id);
const PRESETS = [
  { name:'الزقازيق', country:'مصر', admin:'الشرقية', lat:30.5877, lng:31.5020, timezone:'Africa/Cairo', countryCode:'EG' },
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
const ICONS = { fajr:'🌅', sunrise:'☀️', dhuhr:'🌞', asr:'🌤️', maghrib:'🌇', isha:'🌙' };

let state = { city: PRESETS[0], method:'auto', asr:1, hour12:true, reminder:0, notify:false };
try { Object.assign(state, JSON.parse(localStorage.getItem('siraj-prayer') || '{}')); } catch {}
const save = () => localStorage.setItem('siraj-prayer', JSON.stringify(state));
const method = () => state.method === 'auto' ? methodForCountry(state.city.countryCode) : state.method;

let monthCursor = null; // {y,m}
let fired = new Set();

function toast(msg){ const t=$('toast'); t.textContent=msg; t.hidden=false; setTimeout(()=>t.hidden=true,3400); }

function dayTimes(y,m,d){
  const off = tzOffsetHours(state.city.timezone, new Date(Date.UTC(y,m-1,d,12)));
  return prayerTimesYMD(y,m,d,{ lat:state.city.lat, lng:state.city.lng,
    method:method(), asrFactor:state.asr, tzOffset:off });
}

function render(){
  const { city } = state, tz = city.timezone;
  const { y,m,d } = cityDateParts(tz);
  const times = dayTimes(y,m,d);
  const now = Date.now();
  // next prayer (skip sunrise as a prayer, but show it in cards)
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
  $('cityName').textContent = city.name;
  $('cityMeta').textContent = [city.admin, city.country].filter(Boolean).join(' · ');
  try {
    $('hijriDate').textContent = new Intl.DateTimeFormat('ar-SA-u-ca-islamic',
      { timeZone:tz, day:'numeric', month:'long', year:'numeric' }).format(new Date());
    $('gregDate').textContent = new Intl.DateTimeFormat('ar-EG',
      { timeZone:tz, weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(new Date());
  } catch {}
  $('nextName').textContent = next.name;
  $('nextTime').textContent = fmtTime(next.hour, state.hour12);
  $('methodLine').textContent = 'طريقة الحساب: ' + METHODS[method()].name +
    (state.asr===2 ? ' · عصر حنفي' : ' · عصر الجمهور') + ' · توقيت ' + tz;
  $('polarNote').hidden = !times.polar;

  $('timesGrid').innerHTML = PRAYERS.map(([key,name],i)=>{
    const at = cityInstant(y,m,d,times[key],tz);
    const cls = key===next.key && at>now ? 'next' : (at<=now ? 'past' : '');
    return `<div class="time-card ${cls}" style="animation-delay:${i*60}ms">
      <div class="ic">${ICONS[key]}</div><div class="nm">${name}</div>
      <div class="tm">${fmtTime(times[key], state.hour12)}</div></div>`;
  }).join('');

  // sun arc position between sunrise and maghrib
  const sr = cityInstant(y,m,d,times.sunrise,tz), mg = cityInstant(y,m,d,times.maghrib,tz);
  const frac = Math.min(1, Math.max(0, (now-sr)/Math.max(1,(mg-sr))));
  const ang = Math.PI*(1-frac);
  $('sunDot').setAttribute('cx', 160+150*Math.cos(ang));
  $('sunDot').setAttribute('cy', 82-56*Math.sin(ang));

  const q = qiblaBearing(city.lat, city.lng);
  $('qiblaDeg').textContent = q.toFixed(1);
  $('qiblaNeedle').style.transform = `rotate(${q}deg)`;

  document.querySelectorAll('#presets button').forEach(b =>
    b.classList.toggle('active', b.dataset.name === city.name));
  renderMonth(y,m,d);
  tick(next);
  return next;
}

let currentNext = null;
function tick(next){
  if (next) currentNext = next;
  if (!currentNext) return;
  const diff = currentNext.at - Date.now();
  if (diff <= 0){ render(); return; }
  const s = Math.floor(diff/1000);
  $('countdown').textContent =
    [Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(v=>String(v).padStart(2,'0')).join(':');
  checkNotify(currentNext, diff);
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
function checkNotify(next, diff){
  if (!state.notify) return;
  const marks = [0, ...(state.reminder ? [state.reminder*60000] : [])];
  for (const mark of marks){
    const id = next.at + ':' + mark;
    if (diff <= mark + 1000 && diff > mark - 60000 && !fired.has(id)){
      fired.add(id);
      const title = mark ? `اقترب أذان ${next.name}` : `حان الآن وقت ${next.name}`;
      const body = `${state.city.name} — ${fmtTime(next.hour, state.hour12)}`;
      if ('Notification' in window && Notification.permission==='granted')
        new Notification('سِراج لمواقيت الصلاة', { body: title + ' · ' + body, icon:'icons/icon-192.png' });
      toast(title + ' · ' + body); chime();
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
    const isToday = y===cy && m===cm && d===todayD;
    html += `<tr class="${isToday?'today':''}"><td>${d}</td>` +
      PRAYERS.map(([k])=>`<td>${fmtTime(t[k], state.hour12)}</td>`).join('') + '</tr>';
  }
  $('monthTable').innerHTML = html;
}
$('prevMonth').onclick = ()=>{ monthCursor.m--; if(monthCursor.m<1){monthCursor.m=12;monthCursor.y--;} render(); };
$('nextMonth').onclick = ()=>{ monthCursor.m++; if(monthCursor.m>12){monthCursor.m=1;monthCursor.y++;} render(); };

// --- City search (Open-Meteo geocoding, worldwide, Arabic) ---
let debounce, aborter;
$('citySearch').addEventListener('input', e=>{
  clearTimeout(debounce);
  const q = e.target.value.trim();
  const box = $('searchResults');
  if (q.length < 2){ box.hidden = true; return; }
  debounce = setTimeout(async ()=>{
    box.hidden = false;
    box.innerHTML = '<div class="empty">جارٍ البحث في مدن العالم…</div>';
    aborter?.abort(); aborter = new AbortController();
    try{
      const url = 'https://geocoding-api.open-meteo.com/v1/search?count=10&language=ar&format=json&name='
        + encodeURIComponent(q);
      const res = await fetch(url, { signal: aborter.signal });
      const data = await res.json();
      const results = data.results || [];
      if (!results.length){ box.innerHTML = '<div class="empty">لا نتائج — جرّب اسمًا آخر أو بالإنجليزية.</div>'; return; }
      box.innerHTML = '';
      for (const r of results){
        const b = document.createElement('button');
        b.innerHTML = `<b></b><span></span>`;
        b.querySelector('b').textContent = r.name;
        b.querySelector('span').textContent =
          [r.admin1, r.country].filter(Boolean).join(' · ') + (r.timezone ? ' · ' + r.timezone : '');
        b.onclick = ()=>{
          setCity({ name:r.name, country:r.country||'', admin:r.admin1||'',
            lat:r.latitude, lng:r.longitude, timezone:r.timezone||'UTC', countryCode:r.country_code||'' });
          box.hidden = true; $('citySearch').value = '';
        };
        box.appendChild(b);
      }
    }catch(err){
      if (err.name !== 'AbortError')
        box.innerHTML = '<div class="empty">تعذّر البحث (يلزم إنترنت) — اختر من المدن السريعة أسفل.</div>';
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

// presets
$('presets').innerHTML = '';
for (const p of PRESETS){
  const b = document.createElement('button');
  b.textContent = p.name; b.dataset.name = p.name;
  b.onclick = ()=>setCity(p);
  $('presets').appendChild(b);
}

// geolocation
$('geoBtn').onclick = ()=>{
  if (!navigator.geolocation){ toast('المتصفح لا يدعم تحديد الموقع'); return; }
  toast('جارٍ تحديد موقعك…');
  navigator.geolocation.getCurrentPosition(async pos=>{
    const { latitude:lat, longitude:lng } = pos.coords;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    let name = 'موقعي الحالي', country = '', admin = '', countryCode = '';
    try{
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`);
      const j = await r.json();
      name = j.city || j.locality || name; country = j.countryName || '';
      admin = j.principalSubdivision || ''; countryCode = j.countryCode || '';
    }catch{}
    setCity({ name, country, admin, lat, lng, timezone, countryCode });
  }, ()=>toast('تعذّر تحديد الموقع — ابحث عن مدينتك بالاسم'), { timeout:10000 });
};

// compass
$('compassBtn').onclick = async ()=>{
  try{
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission)
      await DeviceOrientationEvent.requestPermission();
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    $('compassNote').textContent = 'حرّك الهاتف أفقيًا؛ السهم يشير للقبلة.';
  }catch{ $('compassNote').textContent = 'تعذّر تفعيل البوصلة على هذا الجهاز.'; }
};
function onOrient(e){
  const heading = e.webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null);
  if (heading == null) return;
  const q = qiblaBearing(state.city.lat, state.city.lng);
  $('qiblaNeedle').style.transform = `rotate(${q - heading}deg)`;
}

// settings
const methodSel = $('methodSel');
for (const [k,v] of Object.entries(METHODS)){
  const o = document.createElement('option'); o.value=k; o.textContent=v.name; methodSel.appendChild(o);
}
function syncSettings(){
  methodSel.value = state.method; $('asrSel').value = String(state.asr);
  $('hourSel').value = state.hour12 ? '12' : '24';
  $('reminderSel').value = String(state.reminder); $('notifyChk').checked = state.notify;
}
$('settingsBtn').onclick = ()=>{ syncSettings(); $('settingsDlg').showModal(); };
methodSel.onchange = e=>{ state.method=e.target.value; save(); render(); };
$('asrSel').onchange = e=>{ state.asr=+e.target.value; save(); render(); };
$('hourSel').onchange = e=>{ state.hour12=e.target.value==='12'; save(); render(); };
$('reminderSel').onchange = e=>{ state.reminder=+e.target.value; save(); };
$('notifyChk').onchange = async e=>{
  state.notify = e.target.checked; save();
  if (state.notify && 'Notification' in window && Notification.permission==='default')
    await Notification.requestPermission();
  if (state.notify) toast('التنبيه يعمل ما دامت الصفحة مفتوحة');
};

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
