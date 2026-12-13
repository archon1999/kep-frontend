import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DatesSetArg, EventInput } from '@fullcalendar/core/index.js';
import ruLocale from '@fullcalendar/core/locales/ru';
import uzLocale from '@fullcalendar/core/locales/uz';
import ReactFullCalendar from '@fullcalendar/react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { normalizeSupportedLocale } from 'app/locales/locale';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import {
  initialCalendarDate,
  useCalendarPage,
} from 'modules/calendar/application/hooks/useCalendarPage';
import type { CalendarEventEntity } from 'modules/calendar/domain';
import FullCalendar from 'shared/components/base/FullCalendar';
import EmptyState from 'shared/components/common/EmptyState';
import PageLoader from 'shared/components/loading/PageLoader';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { formatDateRange, formatDateTime, formatDateTimePattern } from 'shared/lib/dateTime';
import CalendarToolbar, { CalendarView } from './components/CalendarToolbar';

const calendarLocales = {
  'en-US': 'en',
  'ru-RU': ruLocale,
  'uz-UZ': uzLocale,
};

const formatRangeLabel = (start: Date, end: Date, view: CalendarView) => {
  if (view === 'timeGridDay') {
    return formatDateTime(start, 'fullDate');
  }

  if (view === 'timeGridWeek') {
    return formatDateRange(start, end);
  }

  return formatDateTime(start, 'monthYear');
};

const eventKey = (event: CalendarEventEntity) => `${event.type}-${event.id ?? event.uid}`;

const mapToEventInput = (
  event: CalendarEventEntity,
  defaultTitle: string,
  color: string,
  textColor: string,
): EventInput => ({
  id: eventKey(event),
  title: event.title || defaultTitle,
  start: event.startTime || undefined,
  end: event.finishTime || undefined,
  backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
  borderColor: `color-mix(in srgb, ${color} 65%, transparent)`,
  textColor,
  display: 'block',
});

const CalendarPage = () => {
  const { events, isLoading, error, mutate, periodEvents, range, setRange } = useCalendarPage();

  const { t, i18n } = useTranslation();
  const calendarRef = useRef<ReactFullCalendar | null>(null);
  const [view, setView] = useState<CalendarView>('dayGridMonth');
  const theme = useTheme();
  const { down } = useBreakpoints();
  const compact = down('sm');
  const locale = normalizeSupportedLocale(i18n.resolvedLanguage);
  const calendarLocale = calendarLocales[locale];
  const weekday = locale === 'ru-RU' ? 'dd' : 'ddd';
  const rangeLabel = formatRangeLabel(range.start, range.end, view);

  const eventColors = useMemo<Record<number, string>>(
    () => ({
      1: theme.vars.palette.primary.main,
      2: theme.vars.palette.info.main,
      3: theme.vars.palette.warning.main,
      4: theme.vars.palette.success.main,
    }),
    [
      theme.vars.palette.info.main,
      theme.vars.palette.primary.main,
      theme.vars.palette.success.main,
      theme.vars.palette.warning.main,
    ],
  );

  const calendarEvents = useMemo(() => {
    if (!events) return [];
    const fallbackTitle = t('calendar.untitled');

    return events
      .filter((event) => event.startTime)
      .map((event) =>
        mapToEventInput(
          event,
          fallbackTitle,
          eventColors[event.type] ?? theme.vars.palette.primary.main,
          theme.vars.palette.text.primary,
        ),
      );
  }, [eventColors, events, t, theme.vars.palette.primary.main, theme.vars.palette.text.primary]);

  const handleDatesSet = (info: DatesSetArg) => {
    setView(info.view.type as CalendarView);
    setRange({ start: info.view.currentStart, end: info.view.currentEnd });
  };

  const handleViewChange = (nextView: CalendarView) => {
    calendarRef.current?.getApi().changeView(nextView);
  };

  const handleToday = () => {
    calendarRef.current?.getApi().today();
  };

  const handlePrev = () => {
    calendarRef.current?.getApi().prev();
  };

  const handleNext = () => {
    calendarRef.current?.getApi().next();
  };

  if (isLoading && !error) return <PageLoader />;

  return (
    <FramedPage>
      <PageHeader title={t('calendar.title')} subtitle={t('calendar.subtitle')} variant="detail" />
      {error ? (
        <Alert
          severity="error"
          action={<Button onClick={() => void mutate()}>{t('common.retry')}</Button>}
        >
          {t('calendar.loadError')}
        </Alert>
      ) : (
        <Box
          sx={{ ...contentGridSx, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 300px' } }}
        >
          <Box>
            <CalendarToolbar
              currentRangeLabel={rangeLabel}
              onToday={handleToday}
              onNext={handleNext}
              onPrev={handlePrev}
              onChangeView={handleViewChange}
              view={view}
            />
            <Box
              sx={{ overflowX: 'auto', '& > div': { minWidth: view === 'timeGridWeek' ? 620 : 0 } }}
            >
              <FullCalendar
                ref={calendarRef}
                locale={calendarLocale}
                dayHeaderContent={({ date, view }) =>
                  formatDateTimePattern(
                    date,
                    view.type === 'timeGridWeek' ? `${weekday} D` : weekday,
                  )
                }
                eventInteractive
                eventDidMount={({ el, event }) => {
                  el.title = event.title;
                  el.setAttribute('role', 'button');
                }}
                eventClick={({ event }) => {
                  const item = document.getElementById(`agenda-${event.id}`);
                  if (item) {
                    item.focus({ preventScroll: true });
                    item.scrollIntoView({ block: 'nearest' });
                  } else if (event.start) {
                    calendarRef.current?.getApi().changeView('timeGridDay', event.start);
                  }
                }}
                moreLinkContent={compact ? ({ num }) => `+${num}` : undefined}
                events={calendarEvents}
                initialDate={initialCalendarDate}
                initialView={view}
                datesSet={handleDatesSet}
                height="auto"
                expandRows
                eventOverlap
                dayMaxEventRows={2}
                selectable={false}
              />
            </Box>
          </Box>
          <Box component="aside">
            <SectionHeader title={t('calendar.agenda')} description={rangeLabel} />
            {periodEvents.length ? (
              <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
                {periodEvents.map((event) => (
                  <Stack
                    component="li"
                    key={eventKey(event)}
                    id={`agenda-${eventKey(event)}`}
                    tabIndex={-1}
                    direction="row"
                    gap={2}
                    sx={{
                      ...contentInsetSx,
                      borderBottom: 1,
                      borderColor: 'divider',
                      '&:focus': {
                        bgcolor: 'action.selected',
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: -2,
                      },
                    }}
                  >
                    <Stack
                      alignItems="center"
                      sx={{
                        flexShrink: 0,
                        width: 44,
                        color: eventColors[event.type] ?? 'primary.main',
                      }}
                    >
                      <Typography variant="metric" fontSize={30}>
                        {new Date(event.startTime!).getDate()}
                      </Typography>
                      <Typography variant="label">
                        {formatDateTimePattern(event.startTime, 'MMM')}
                      </Typography>
                    </Stack>
                    <Stack gap={1} sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{ overflowWrap: 'anywhere' }}
                      >
                        {event.title || t('calendar.untitled')}
                      </Typography>
                      <Typography
                        component="time"
                        dateTime={event.startTime!}
                        variant="caption"
                        color="text.secondary"
                      >
                        {formatDateTime(event.startTime!, 'compactDateTimeNoComma')}
                      </Typography>
                    </Stack>
                  </Stack>
                ))}
              </Box>
            ) : (
              <Box sx={contentInsetSx}>
                <EmptyState
                  compact
                  title={t('calendar.periodEmpty')}
                  description={t('calendar.periodEmptyHint')}
                />
              </Box>
            )}
          </Box>
        </Box>
      )}
    </FramedPage>
  );
};
export default CalendarPage;
