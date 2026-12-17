import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ramadanMonth, imsakiaRows, defaultRamadanYear } from '../hijri.js';
import { prayerTimesYMD } from '../prayer.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

const zagazig = (y, m, d) => prayerTimesYMD(y, m, d,
  { lat: 30.5877, lng: 31.5020, method: 'egyptian', asrFactor: 1, tzOffset: 2 });

test('alarm icon buttons: header + next to countdown, open alarm sheet', () => {
  assert.equal((html.match(/data-alarm-open/g) || []).length, 2);
  assert.ok(html.includes('class="alarm-btn"') && html.includes('class="alarm-pill"'));
  assert.ok(html.indexOf('alarm-pill') > html.indexOf('id="countdown"'));
  for (const id of ['alarmSheet', 'alarmSheetList', 'sheetNotifyChk',
    'sheetReminderSel', 'alarmTestBtn', 'alarmSheetSub'])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(app.includes('openAlarmSheet') && app.includes('refreshAlarmUI'));
  assert.ok(css.includes('.alarm-btn') && css.includes('.alarm-pill'));
});

test('default imsakia year is next Ramadan (1448 from Dec 2026)', () => {
  assert.equal(defaultRamadanYear(new Date('2026-12-17T12:00:00Z')), 1448);
  assert.equal(defaultRamadanYear(new Date('2027-02-15T12:00:00Z')), 1448); // inside Ramadan
  assert.equal(defaultRamadanYear(new Date('2027-03-20T12:00:00Z')), 1449); // after it
});

test('ramadanMonth 1448: 29 days starting 8 Feb 2027, consecutive', () => {
  const days = ramadanMonth(1448);
  assert.equal(days.length, 29);
  assert.deepEqual([days[0].y, days[0].m, days[0].d, days[0].hijriDay], [2027, 2, 8, 1]);
  assert.deepEqual([days.at(-1).y, days.at(-1).m, days.at(-1).d, days.at(-1).hijriDay],
    [2027, 3, 8, 29]);
  for (let i = 1; i < days.length; i++)
    assert.equal(days[i].date - days[i - 1].date, 86400000);
  assert.equal(ramadanMonth(1447).length, 30);
});

test('imsakia rows: full month, ordered times, imsak=fajr iftar=maghrib', () => {
  const rows = imsakiaRows(1448, zagazig);
  assert.equal(rows.length, 29);
  for (const r of rows) {
    const t = r.times;
    assert.ok(t.fajr < t.sunrise && t.sunrise < t.dhuhr && t.dhuhr < t.asr
      && t.asr < t.maghrib && t.maghrib < t.isha, `order day ${r.hijriDay}`);
  }
  // Zagazig, 1 Ramadan 1448 (8 Feb 2027): fajr ~5:07, maghrib ~17:41 (Egyptian method)
  assert.ok(Math.abs(rows[0].times.fajr - 5.12) < 0.25, rows[0].times.fajr);
  assert.ok(Math.abs(rows[0].times.maghrib - 17.68) < 0.25, rows[0].times.maghrib);
});

test('imsakia UI: table, year selector, print/download/share, print CSS, sw v6', () => {
  for (const id of ['imsakiaCard', 'imsakiaTable', 'imsakiaYearSel',
    'imsakiaPrint', 'imsakiaDownload', 'imsakiaShare', 'imsakiaSub'])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(html.includes('إمساكية رمضان') && html.includes('رؤية الهلال'));
  assert.ok(app.includes('renderImsakia') && app.includes('window.print()')
    && app.includes('navigator.share'));
  assert.ok(css.includes('@media print') && css.includes('#imsakiaCard'));
  assert.ok(sw.includes('siraj-prayer-v6'));
});
