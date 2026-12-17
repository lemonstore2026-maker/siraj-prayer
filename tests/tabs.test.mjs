import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS, chapterById } from '../adhkar.js';
import { upcomingOccasions, nextRamadan, hijriParts } from '../hijri.js';

test('adhkar chapters integrity: tiles, items, sources, repeats', () => {
  assert.ok(CHAPTERS.length >= 14);
  const tiles = CHAPTERS.filter(c => c.tile).map(c => c.tile);
  for (const t of ['الصباح','المساء','النوم','الصلاة','الطواف','السفر'])
    assert.ok(tiles.includes(t), 'tile ' + t);
  for (const c of CHAPTERS) {
    assert.ok(c.title && c.icon, c.id);
    assert.ok(c.items.length >= 2, c.id + ' items');
    for (const i of c.items) {
      assert.ok(i.text.length > 5 && i.source.length > 2, c.id + ' text/source');
      assert.ok(Number.isInteger(i.repeat) && i.repeat >= 1, c.id + ' repeat');
    }
  }
  assert.ok(chapterById('morning').items.length >= 10);
  assert.ok(chapterById('evening').items.length >= 10);
  const after = chapterById('after-prayer').items;
  assert.ok(after.some(i => i.text.includes('أَسْتَغْفِرُ') && i.repeat === 3));
  assert.ok(after.some(i => i.repeat === 33));
});

test('hijri occasions: 7 upcoming, sorted, sane dates', () => {
  const occ = upcomingOccasions(new Date(2026, 11, 17));
  assert.equal(occ.length, 7);
  for (let i = 1; i < occ.length; i++) assert.ok(occ[i].daysLeft >= occ[i-1].daysLeft);
  const ramadan = occ.find(o => o.id === 'ramadan');
  assert.ok(ramadan.daysLeft > 30 && ramadan.daysLeft < 90, 'ramadan in ~2 months: ' + ramadan.daysLeft);
  assert.equal(hijriParts(ramadan.date).m, 9);
  assert.equal(hijriParts(ramadan.date).d, 1);
  assert.equal(nextRamadan(new Date(2026, 11, 17)).id, 'ramadan');
  const fitr = occ.find(o => o.id === 'fitr');
  assert.ok(fitr.daysLeft > ramadan.daysLeft);
});

test('tabbed UI wiring present, no Bilal branding', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const tab of ['المواقيت','الأذكار','القبلة','رمضان','المزيد','حصن المسلم','السبحة','المناسبات','المنبه','المدن','الإعدادات'])
    assert.ok(html.includes(tab), tab);
  assert.ok(!/bilal/i.test(html));
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(app.includes("from './adhkar.js'") && app.includes("from './hijri.js'"));
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('siraj-prayer-v6') && sw.includes('adhkar.js'));
});

test('contrast: countdown burgundy in light theme, pale gold only on dark', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.ok(css.includes('[data-theme="light"] .countdown{color:#7A1E38'),
    'light countdown must be burgundy, not pale gold on ivory');
  assert.ok(css.includes('[data-theme="light"] .brand-mark{background:var(--grad)'));
  assert.ok(css.includes('.note{color:#2B1A1E}'));
});
