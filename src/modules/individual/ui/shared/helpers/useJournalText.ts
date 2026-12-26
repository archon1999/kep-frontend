import { useTranslation } from 'react-i18next';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';
import type { Entry } from '../../../domain';

export function useJournalText() {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'individual' });
  const date = (value: string, year = false, short = false) => {
    const day = new Date(value + 'T00:00:00Z');
    if (i18n.language.startsWith('uz')) {
      const month = createCalendarDateFormatter(
        i18n.language,
        short ? 'shortMonth' : 'longMonth',
        'UTC',
      ).format(day);
      return day.getUTCDate() + '-' + month + (year ? ', ' + day.getUTCFullYear() : '');
    }
    return new Intl.DateTimeFormat(i18n.language, {
      day: 'numeric',
      month: short ? 'short' : 'long',
      year: year ? 'numeric' : undefined,
      timeZone: 'UTC',
    }).format(day);
  };
  const label = (e: Entry) => (e.number ? t('lesson', { number: e.number }) : t(e.kind));
  const duration = (value: number) =>
    t('duration', { hours: Math.floor(value / 60), minutes: value % 60 });
  return { t, date, label, duration };
}
