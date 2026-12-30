import dayjs from 'dayjs';
import 'dayjs/locale/uz-latn.js';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const uzDate = 'YYYY[-yil] D-MMMM';

const formats = {
  dateTime: [{ dateStyle: 'medium', timeStyle: 'short' }, 'D-MMM YYYY, HH:mm'],
  longDateTime: [{ dateStyle: 'long', timeStyle: 'short' }, `${uzDate}, HH:mm`],
  date: [{ day: 'numeric', month: 'long', year: 'numeric' }, uzDate],
  weekday: [{ weekday: 'long' }, 'dddd'],
  weekdayDate: [{ weekday: 'long', day: 'numeric', month: 'long' }, 'dddd, D-MMMM'],
  dayMonth: [{ day: 'numeric', month: 'long' }, 'D-MMMM'],
  shortMonth: [{ month: 'short' }, 'MMM'],
  longMonth: [{ month: 'long' }, 'MMMM'],
} as const;

export const createCalendarDateFormatter = (
  locale: string | undefined,
  format: keyof typeof formats,
  timeZone?: string,
) => {
  const [options, pattern] = formats[format];
  if (!locale?.toLowerCase().startsWith('uz')) {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone });
  }

  // Some browsers return ICU placeholders such as M11 for Uzbek month names.
  return {
    format(date: Date) {
      const local = dayjs(date);
      const zoned = timeZone ? local.tz(timeZone) : local;
      return zoned.locale('uz-latn').format(pattern).toLowerCase();
    },
  };
};
