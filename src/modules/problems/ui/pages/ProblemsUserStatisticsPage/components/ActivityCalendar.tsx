import { type KeyboardEvent, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, MenuItem, Select, Stack, Typography, useMediaQuery } from '@mui/material';
import type { UserStatisticsModel } from 'modules/problems/application/hooks/useProblemsUserStatisticsPage';
import type { ProblemsStatisticsHeatmapEntry } from 'modules/problems/domain/entities/problem.entity';
import {
  calendarDays,
  calendarWeeks,
  summarizeDays,
} from 'modules/problems/domain/utils/problem-statistics';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import { formatDateTimePattern } from 'shared/lib/dateTime';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import PanelContent from './PanelContent';

const levels = [0, 1, 2, 3, 4];
const calendarStyle = {
  '--cell-gap': { xs: '3px', md: '4px' },
  '--cell-height': { xs: '14px', sm: '16px', lg: '17px' },
  '& .cell': { borderRadius: '3px', border: 0, padding: 0, minWidth: 0, bgcolor: 'action.hover' },
  '& .cell[data-level="1"]': { bgcolor: 'color-mix(in srgb, currentColor 28%, transparent)' },
  '& .cell[data-level="2"]': { bgcolor: 'color-mix(in srgb, currentColor 50%, transparent)' },
  '& .cell[data-level="3"]': { bgcolor: 'color-mix(in srgb, currentColor 73%, transparent)' },
  '& .cell[data-level="4"]': { bgcolor: 'currentColor' },
  '& .cell[data-level]': { color: 'success.main' },
  '& button.cell': { cursor: 'pointer', touchAction: 'manipulation' },
  '& button.cell:is(:hover,:focus-visible,[aria-pressed="true"])': {
    outline: '2px solid',
    outlineColor: 'text.primary',
    outlineOffset: '1px',
    zIndex: 1,
  },
};

function CalendarGrid({ days, today }: { days: ProblemsStatisticsHeatmapEntry[]; today: string }) {
  const { t, i18n } = useTranslation();
  const narrow = useMediaQuery('(max-width: 479px)');
  const tablet = useMediaQuery('(max-width: 899px)');
  const parts = narrow ? 3 : tablet ? 2 : 1;
  const { peak, active, total, longest } = summarizeDays(days);
  const weeks = useMemo(() => calendarWeeks(days, parts), [days, parts]);
  const [selected, setSelected] = useState('');
  const latestFirst = useMemo(() => [...days].reverse(), [days]);
  const focusDay =
    days.find((day) => day.date === selected) ??
    latestFirst.find((day) => day.date <= today && day.solved > 0) ??
    latestFirst.find((day) => day.date <= today);
  const number = useMemo(
    () => createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language).format,
    [i18n.language],
  );
  const labels = useMemo(
    () =>
      new Map(
        days.map((day) => [
          day.date,
          t('problems.statisticsPage.activity.solvedOn', {
            date: formatDateTimePattern(day.date, 'D MMM YYYY'),
            value: number(day.solved),
          }),
        ]),
      ),
    [days, number, t],
  );
  const summaries = [
    [t('problems.statisticsPage.solved'), number(total)],
    [t('problems.statisticsPage.activity.activeDays'), number(active)],
    [
      t('problems.statisticsPage.activity.bestStreak'),
      t('common.statistics.days', { count: longest }),
    ],
    [t('problems.statisticsPage.activity.peak'), number(peak)],
  ];
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    buttons[buttons.indexOf(event.target as HTMLButtonElement) + step]?.focus();
  };

  return (
    <Box sx={calendarStyle}>
      <Box
        component="dl"
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2,minmax(0,1fr))',
            sm: 'repeat(4,1fr)',
            md: 'repeat(4,max-content)',
          },
          gap: { xs: 1.5, sm: 3, md: 5 },
          m: 0,
          mb: 2,
        }}
      >
        {summaries.map(([title, value]) => (
          <Stack
            key={title}
            direction={{ xs: 'column', md: 'row' }}
            gap={{ xs: 0.25, md: 0.85 }}
            alignItems="baseline"
          >
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
              {title}
            </Typography>
            <Typography
              component="dd"
              variant="subtitle2"
              sx={{ m: 0, fontSize: 16, fontWeight: 700 }}
            >
              {value}
            </Typography>
          </Stack>
        ))}
      </Box>
      <Box onKeyDown={navigate}>
        {weeks.map(({ weeks: count, cells }, block) => {
          const labelWidth = narrow ? 3 : 2;
          return (
            <Box
              key={block}
              sx={{
                display: 'grid',
                gridTemplateColumns: '32px repeat(' + count + ', minmax(0, 1fr))',
                gridTemplateRows: '21px repeat(7, var(--cell-height))',
                gap: 'var(--cell-gap)',
                mt: block ? 1.5 : 0,
                fontSize: 12,
                color: 'text.secondary',
                lineHeight: 1,
                alignItems: 'stretch',
              }}
            >
              {['mondayShort', 'wednesdayShort', 'fridayShort', 'sundayShort'].map((key, i) => (
                <Box key={key} sx={{ gridRow: i * 2 + 2, gridColumn: 1, alignSelf: 'center' }}>
                  {t('problems.statisticsPage.weekday.' + key)}
                </Box>
              ))}
              {cells.map((day, i) => {
                if (!day) return null;
                const col = Math.floor(i / 7);
                if (col >= count - 1) return null;
                if (i > 0 && cells[i - 1] && !day.date.endsWith('-01')) return null;
                // Skip only a short partial month at a break, keeping the next full month visible.
                if (
                  !col &&
                  !day.date.endsWith('-01') &&
                  cells.slice(i + 1, labelWidth * 7).some((cell) => cell?.date.endsWith('-01'))
                )
                  return null;
                return (
                  <Box
                    key={day.date}
                    sx={{
                      gridRow: 1,
                      gridColumn: col + 2 + ' / span ' + Math.min(3, count - col),
                      alignSelf: 'center',
                      textTransform: 'capitalize',
                    }}
                  >
                    {formatDateTimePattern(day.date, 'MMM')}
                  </Box>
                );
              })}
              {cells.map((day, i) => {
                if (!day || day.date > today) return null;
                const level = day.solved > 0 ? Math.ceil(4 * Math.sqrt(day.solved / peak)) : 0;
                const description = labels.get(day.date);
                return (
                  <button
                    key={day.date}
                    type="button"
                    className="cell"
                    data-level={level}
                    title={description}
                    style={{ gridColumn: Math.floor(i / 7) + 2, gridRow: (i % 7) + 2 }}
                    aria-label={description}
                    aria-pressed={selected === day.date}
                    tabIndex={day.date === focusDay?.date ? 0 : -1}
                    onFocus={() => setSelected(day.date)}
                    onClick={() => setSelected(day.date)}
                  />
                );
              })}
            </Box>
          );
        })}
      </Box>
      <Stack
        direction="row"
        gap={1.5}
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        mt={1.75}
        sx={{ fontSize: 12, color: 'text.secondary' }}
      >
        <Box aria-live="polite">
          {focusDay && (active || selected)
            ? labels.get(focusDay.date)
            : t('problems.statisticsPage.activity.empty')}
        </Box>
        <Stack direction="row" gap={0.5} alignItems="center">
          {t('problems.statisticsPage.activity.less')}
          {levels.map((level) => (
            <Box key={level} className="cell" data-level={level} sx={{ width: 12, height: 12 }} />
          ))}
          {t('problems.statisticsPage.activity.more')}
        </Stack>
      </Stack>
    </Box>
  );
}

export default function ActivityCalendar({ model }: { model: UserStatisticsModel }) {
  const { t } = useTranslation();
  const { statistics, calendar, selectedHeatmapFilter, heatmapFilterOptions, onHeatmapChange } =
    model;
  const today =
    statistics?.meta.heatmapRange?.to?.slice(0, 10) ??
    statistics?.heatmap[statistics.heatmap.length - 1]?.date ??
    '';
  const days = useMemo(
    () => calendarDays(calendar?.heatmap ?? [], today, Number(selectedHeatmapFilter) || undefined),
    [calendar, today, selectedHeatmapFilter],
  );
  const title = t('problems.statisticsPage.heatmap.title');
  return (
    <StatisticsSection
      title={title}
      sx={{
        height: 'auto',
        '& > .MuiStack-root:first-of-type': { gap: 1, '& > :first-of-type': { flexBasis: 'auto' } },
        '& h2': { fontSize: { xs: 17, sm: 20 } },
      }}
      action={
        <Select
          size="small"
          value={selectedHeatmapFilter}
          inputProps={{ 'aria-label': title }}
          onChange={(event) => onHeatmapChange(event.target.value)}
          sx={{
            minWidth: { xs: 128, sm: 148 },
            '& .MuiSelect-select': { py: 0.85, fontSize: { xs: 13, sm: 14 } },
          }}
        >
          {heatmapFilterOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      }
    >
      <PanelContent error={model.calendarError} retry={model.retryCalendar} height={225}>
        {calendar ? <CalendarGrid key={selectedHeatmapFilter} today={today} days={days} /> : null}
      </PanelContent>
    </StatisticsSection>
  );
}
