import assert from 'node:assert/strict';
import test from 'node:test';
import {
  newestFirst,
  peakRating,
  percentage,
  profileWebsite,
  ratingValue,
} from './profileDisplay.ts';

test('current positions precede past positions and undated entries stay last', () => {
  const rows = [
    { fromYear: null, toYear: null },
    { fromYear: 2020, toYear: 2025 },
    { fromYear: 2019, toYear: null },
    { fromYear: 2024, toYear: null },
    { fromYear: 2022, toYear: 2025 },
  ];
  const sorted = newestFirst(rows);
  assert.deepEqual(sorted, [rows[3], rows[2], rows[4], rows[1], rows[0]]);
  assert.equal(rows[0].fromYear, null);
});

test('profile links allow web addresses and ignore non-web schemes or embedded credentials', () => {
  assert.equal(profileWebsite(' kep.uz/about '), 'https://kep.uz/about');
  assert.equal(profileWebsite('http://example.com'), 'http://example.com/');
  for (const raw of [
    'javascript:alert(1)',
    'data:text/html,hello',
    'https://user@example.com',
    'not an address',
    '',
    undefined,
  ])
    assert.equal(profileWebsite(raw), undefined);
});

test('profile percentages preserve every whole skill level and fractional problem progress', () => {
  for (let level = 0; level <= 100; level += 1) {
    assert.equal(percentage(level), level);
  }
  assert.equal(percentage(11, 20), 55);
  assert.equal(percentage(1, 8), 12.5);
});

test('progress stays within its scale for incomplete or inconsistent data', () => {
  assert.equal(percentage(12, 48), 25);
  assert.equal(percentage(9, 0), 0);
  assert.equal(percentage(-1), 0);
  assert.equal(percentage(112, 93), 100);
  assert.equal(percentage(Number.NaN), 0);
});

test('rating fallbacks keep zero, decimals and the saved peak even with partial history', () => {
  assert.equal(ratingValue('0'), 0);
  assert.equal(ratingValue(' '), undefined);
  assert.equal(ratingValue('n/a'), undefined);
  assert.equal(peakRating('1869.4', 1631.5, [1600]), 1869.4);
  assert.equal(peakRating(undefined, 1532, [undefined, 1579, Number.NaN, 1500]), 1579);
  assert.equal(peakRating(undefined, 1634, []), 1634);
  assert.equal(peakRating(undefined, undefined, []), undefined);
  assert.equal(peakRating(undefined, 1580, undefined), undefined);
});
