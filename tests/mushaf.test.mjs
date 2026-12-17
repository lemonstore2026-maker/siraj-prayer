import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOTAL_PAGES, pageImageUrls, clampPage, juzOfPage, buildIndex, normalizeAr, SURAH_NAMES } from '../mushaf.js';

test('mushaf page urls: quran.com primary, jsdelivr fallback, padding', () => {
  assert.equal(TOTAL_PAGES, 604);
  assert.equal(pageImageUrls(1)[0], 'https://android.quran.com/data/width_1260/page001.png');
  assert.equal(pageImageUrls(604)[0], 'https://android.quran.com/data/width_1260/page604.png');
  assert.ok(pageImageUrls(300)[1].includes('p300.png'));
  assert.equal(clampPage(0), 1); assert.equal(clampPage(9999), 604); assert.equal(clampPage('x'), 1);
});

test('juz of page (Madinah layout)', () => {
  assert.equal(juzOfPage(1), 1); assert.equal(juzOfPage(21), 1);
  assert.equal(juzOfPage(22), 2); assert.equal(juzOfPage(302), 16);
  assert.equal(juzOfPage(604), 30);
  assert.equal(SURAH_NAMES.length, 114);
  assert.equal(normalizeAr('البقرة'), 'البقره'.replace('ال',''));
});

test('buildIndex from alquran meta shape', () => {
  const meta = {
    surahs:{ references:[
      {number:1,name:'x',numberOfAyahs:7,revelationType:'Meccan'},
      {number:2,name:'x',numberOfAyahs:286,revelationType:'Medinan'}]},
    pages:{ references:[{surah:1,ayah:1},{surah:2,ayah:1},{surah:2,ayah:6}] },
    juzs:{ references:[{surah:1,ayah:1},{surah:2,ayah:142}] },
    hizbQuarters:{ references:[{surah:1,ayah:1},{surah:2,ayah:26},{surah:2,ayah:44},{surah:2,ayah:60},{surah:2,ayah:75}] },
  };
  const idx = buildIndex(meta);
  assert.equal(idx.surahs[0].page, 1); assert.equal(idx.surahs[1].page, 2);
  assert.equal(idx.surahs[1].revelation, 'مدنية'); assert.equal(idx.surahs[1].ayahs, 286);
  assert.equal(idx.pageInfo(1).juz, 1); assert.equal(idx.pageInfo(1).hizb, 1);
  assert.deepEqual(idx.pageInfo(2).surahs, ['البقرة']);
});

test('mushaf tab + install flow wiring, manifest complete', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tabs = [...html.matchAll(/data-tab="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(tabs, ['times','adhkar','mushaf','qibla','ramadan','more']);
  for (const s of ['المصحف','ثبّت التطبيق','apple-mobile-web-app-capable','apple-touch-icon','installSheet','mushafImg'])
    assert.ok(html.includes(s), s);
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const s of ['beforeinstallprompt','display-mode: standalone','إضافة إلى الشاشة الرئيسية','appinstalled'])
    assert.ok(app.includes(s), s);
  const man = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(man.name, 'سِراج لمواقيت الصلاة');
  assert.equal(man.short_name, 'سِراج');
  assert.equal(man.display, 'standalone');
  assert.equal(man.theme_color, '#7A1E38'); assert.equal(man.background_color, '#4A1420');
  assert.ok(man.icons.some(i => i.sizes === '192x192' && i.purpose === 'maskable'));
  assert.ok(man.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'));
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('siraj-prayer-v8') && sw.includes('mushaf.js') && sw.includes('android.quran.com'));
});

test('mushaf immersive full-screen reader wiring', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const s of ['mushafImmersive','mushafTopBar','mushafBottomBar','mushafExit','mushafFullscreen','mushafHint'])
    assert.ok(html.includes(s), s);
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  for (const s of ['100dvh','body.mushaf-immersive-on .tabbar','tools-visible','max-height:100dvh'])
    assert.ok(css.includes(s), s);
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const s of ['enterMushaf','toggleMushafTools','requestFullscreen','pointerup','lastNonMushaf'])
    assert.ok(app.includes(s), s);
});

test('mushaf page light paper in dark mode (v8, not inverted)', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const v8 = css.slice(css.indexOf('light paper in dark mode (v8)'));
  // Night/dark: LIGHT cream paper behind page, no filter, black text readable.
  assert.ok(v8.includes('.mushaf-frame.night{background:#FBF6E9}'));
  assert.ok(v8.includes('.mushaf-frame.night img{background:#FBF6E9;filter:none'));
  assert.ok(v8.includes('.mushaf-immersive .mushaf-frame.night{background:#FBF6E9}'));
  assert.ok(v8.includes('.mushaf-immersive .mushaf-frame.night img{background:#FBF6E9;filter:none'));
  assert.ok(!v8.includes('filter:invert'), 'v8 night must not invert');
  // Cream/sepia explicit paper backgrounds remain (v7).
  assert.ok(css.includes('.mushaf-immersive .mushaf-frame.cream{background:#FBF6E9}'));
  assert.ok(css.includes('.mushaf-immersive .mushaf-frame.sepia{background:#F3E5C8}'));
  // v8 override wins cascade over v7 invert and v5 immersive blocks.
  assert.ok(css.indexOf('light paper in dark mode (v8)') > css.indexOf('contrast fix (v7)'));
  assert.ok(css.indexOf('contrast fix (v7)') > css.indexOf('immersive full-screen reader (v5)'));
});
