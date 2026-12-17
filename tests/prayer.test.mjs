import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prayerTimesYMD, qiblaBearing, methodForCountry, fmtTime } from '../prayer.js';

const near = (actual, expected, tol, label) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ~${expected}`);

test('Cairo 2026-12-17 Egyptian method known ranges', () => {
  const t = prayerTimesYMD(2026, 12, 17, { lat: 30.0444, lng: 31.2357, method: 'egyptian', tzOffset: 2 });
  near(t.fajr, 5.20, 0.12, 'fajr');      // ~05:12
  near(t.sunrise, 6.73, 0.12, 'sunrise'); // ~06:44
  near(t.dhuhr, 11.85, 0.10, 'dhuhr');    // ~11:51
  near(t.maghrib, 16.95, 0.12, 'maghrib');// ~16:57
  near(t.isha, 18.33, 0.15, 'isha');      // ~18:20
  assert.ok(t.fajr < t.sunrise && t.sunrise < t.dhuhr && t.dhuhr < t.asr && t.asr < t.maghrib && t.maghrib < t.isha);
});

test('Makkah Umm al-Qura: isha = maghrib + 90min', () => {
  const t = prayerTimesYMD(2026, 12, 17, { lat: 21.3891, lng: 39.8579, method: 'makkah', tzOffset: 3 });
  near(t.isha - t.maghrib, 1.5, 0.02, 'isha-maghrib');
  near(t.fajr, 5.6, 0.25, 'makkah fajr'); // ~05:36
  near(t.maghrib, 17.9, 0.25, 'makkah maghrib');
});

test('London winter MWL sane + summer high-latitude fallback not NaN', () => {
  const w = prayerTimesYMD(2026, 12, 17, { lat: 51.5074, lng: -0.1278, method: 'mwl', tzOffset: 0 });
  near(w.sunrise, 8.0, 0.25, 'london sunrise');
  near(w.maghrib, 15.9, 0.25, 'london maghrib');
  const s = prayerTimesYMD(2026, 6, 21, { lat: 51.5074, lng: -0.1278, method: 'mwl', tzOffset: 1 });
  for (const k of ['fajr','sunrise','dhuhr','asr','maghrib','isha'])
    assert.ok(Number.isFinite(s[k]), k + ' finite in London summer');
});

test('New York ISNA + Hanafi asr later than Shafi', () => {
  const base = { lat: 40.7128, lng: -74.006, method: 'isna', tzOffset: -5 };
  const shafi = prayerTimesYMD(2026, 12, 17, base);
  const hanafi = prayerTimesYMD(2026, 12, 17, { ...base, asrFactor: 2 });
  assert.ok(hanafi.asr > shafi.asr);
  near(shafi.dhuhr, 11.9, 0.2, 'ny dhuhr');
});

test('qibla bearings', () => {
  near(qiblaBearing(30.0444, 31.2357), 136.1, 1.5, 'cairo qibla');
  near(qiblaBearing(51.5074, -0.1278), 119, 3, 'london qibla');
  near(qiblaBearing(40.7128, -74.006), 58.5, 3, 'ny qibla');
});

test('method auto-suggest by country', () => {
  assert.equal(methodForCountry('EG'), 'egyptian');
  assert.equal(methodForCountry('SA'), 'makkah');
  assert.equal(methodForCountry('TR'), 'diyanet');
  assert.equal(methodForCountry('US'), 'isna');
  assert.equal(methodForCountry('GB'), 'mwl');
});

test('fmtTime 12/24h', () => {
  assert.equal(fmtTime(5.2), '5:12 ص');
  assert.equal(fmtTime(17.95), '5:57 م');
  assert.equal(fmtTime(17.95, false), '17:57');
});
