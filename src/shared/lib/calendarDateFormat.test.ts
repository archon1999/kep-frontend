import assert from 'node:assert/strict';
import test from 'node:test';
import { createCalendarDateFormatter } from './calendarDateFormat.ts';

test('Uzbek timestamps use Latin month names for all twelve months', () => {
  const months = [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ];
  const formatter = createCalendarDateFormatter('uz-UZ', 'dateTime');
  months.forEach((month, index) => {
    const date = new Date(2026, index, 28, 22, 58);
    assert.equal(formatter.format(date), `2026-yil 28-${month}, 22:58`);
  });
});

test('Uzbek event dates use the month in the scheduled time zone', () => {
  const date = new Date('2026-11-30T19:15:00Z');
  for (const [format, expected] of [
    ['shortMonth', 'dek'],
    ['longMonth', 'dekabr'],
    ['date', '2026-yil 1-dekabr'],
    ['weekdayDate', 'seshanba, 1-dekabr'],
    ['longDateTime', '2026-yil 1-dekabr, 00:15'],
  ] as const) {
    const formatter = createCalendarDateFormatter('uz-Latn-UZ', format, 'Asia/Tashkent');
    assert.equal(formatter.format(date), expected);
  }
  assert.equal(createCalendarDateFormatter('uz', 'longMonth', 'UTC').format(date), 'noyabr');
});

test('English and Russian timestamps follow their native locale formats', () => {
  const date = new Date(2026, 10, 28, 22, 58);
  for (const locale of ['en-US', 'ru-RU']) {
    const expected = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
    assert.equal(
      createCalendarDateFormatter(locale, 'dateTime').format(date),
      expected.format(date),
    );
  }
});
