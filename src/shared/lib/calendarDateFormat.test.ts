import assert from 'node:assert/strict';
import test from 'node:test';
import { createCalendarDateFormatter } from './calendarDateFormat.ts';

test('Uzbek timestamps use abbreviated months in lists and full months in long dates', () => {
  const months = [
    ['yan', 'yanvar'],
    ['fev', 'fevral'],
    ['mar', 'mart'],
    ['apr', 'aprel'],
    ['may', 'may'],
    ['iyun', 'iyun'],
    ['iyul', 'iyul'],
    ['avg', 'avgust'],
    ['sen', 'sentabr'],
    ['okt', 'oktabr'],
    ['noy', 'noyabr'],
    ['dek', 'dekabr'],
  ];
  const compact = createCalendarDateFormatter('uz-UZ', 'dateTime');
  const long = createCalendarDateFormatter('uz-UZ', 'longDateTime');
  months.forEach(([shortMonth, fullMonth], index) => {
    const date = new Date(2026, index, 28, 0, 18);
    assert.equal(createCalendarDateFormatter('uz-UZ', 'dayMonth').format(date), `28-${fullMonth}`);
    assert.equal(compact.format(date), `28-${shortMonth} 2026, 00:18`);
    assert.equal(long.format(date), `2026-yil 28-${fullMonth}, 00:18`);
  });
});

test('Uzbek event dates use the month in the scheduled time zone', () => {
  const date = new Date('2026-11-30T19:15:00Z');
  for (const [format, expected] of [
    ['shortMonth', 'dek'],
    ['longMonth', 'dekabr'],
    ['date', '2026-yil 1-dekabr'],
    ['weekday', 'seshanba'],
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
