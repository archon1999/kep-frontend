import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
} from '@mui/material';
import type { UserStatisticsModel } from 'modules/problems/application/hooks/useProblemsUserStatisticsPage';
import type { ProblemsUserStatistics } from 'modules/problems/domain/entities/problem.entity';
import {
  type TimeGroup,
  orderedTimes,
  recentDays,
  summarizeDays,
} from 'modules/problems/domain/utils/problem-statistics';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import { formatDateTimePattern } from 'shared/lib/dateTime';
import { formatDecimal, formatInteger } from 'shared/lib/numberFormat';
import PanelContent, { EmptyPanel } from './PanelContent';

type Bar = { label: string; detail: string; value: number };

function Bars({ items, percent = false }: { items: Bar[]; percent?: boolean }) {
  const { t, i18n } = useTranslation();
  const compact = useMediaQuery('(max-width: 599px)');
  const [picked, setPicked] = useState<number>();
  const max = Math.max(0, ...items.map((item) => item.value));
  if (!items.length || (!max && !percent))
    return <EmptyPanel message={t('problems.statisticsPage.activity.empty')} />;
  const current = picked ?? items.findIndex((item) => item.value === max);
  const format = (value: number) =>
    percent ? formatDecimal(value, 2, i18n.language) + '%' : formatInteger(value, i18n.language);
  const stride = items.length <= 11 ? 1 : Math.ceil(items.length / (compact ? 8 : 16));
  const active = items[current];
  return (
    <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(' + items.length + ', minmax(0,1fr))',
          position: 'relative',
          pt: 3,
        }}
      >
        {[0, 0.5, 1].map((value) => (
          <Box
            key={value}
            aria-hidden
            sx={{
              position: 'absolute',
              bottom: 28 + value * 132 + 'px',
              width: 1,
              borderBottom: '1px dashed',
              borderColor: 'divider',
              pointerEvents: 'none',
            }}
          />
        ))}
        {items.map(({ label, detail, value }, index) => {
          const selected = index === current;
          return (
            <Box
              component="button"
              type="button"
              key={index}
              aria-label={detail + ' · ' + format(value)}
              aria-pressed={selected}
              onPointerEnter={() => setPicked(index)}
              onClick={() => setPicked(index)}
              onFocus={() => setPicked(index)}
              sx={{
                p: 0,
                m: 0,
                minWidth: 0,
                font: 'inherit',
                border: 0,
                bgcolor: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: 160,
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: '1px',
                },
              }}
            >
              {value > 0 && stride === 1 && (!compact || items.length <= 7) && (
                <Box
                  sx={{
                    mb: 0.5,
                    color: selected ? 'primary.main' : 'text.secondary',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {percent ? Math.round(value) + '%' : format(value)}
                </Box>
              )}
              <Box
                sx={{
                  width: '66%',
                  maxWidth: 42,
                  height: Math.max(3, (132 * value) / (percent ? 100 : max)) + 'px',
                  flexShrink: 0,
                  borderRadius: '4px 4px 0 0',
                  bgcolor: value ? 'primary.main' : 'action.selected',
                  opacity: selected || !value ? 1 : 0.58,
                }}
              />
              <Box
                sx={{
                  height: 28,
                  flexShrink: 0,
                  pt: 1,
                  fontSize: 12,
                  color: selected ? 'text.primary' : 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                {index % stride === 0 ? label : ''}
              </Box>
            </Box>
          );
        })}
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        gap={0.75}
        mt={1.75}
        sx={{ minHeight: 22 }}
      >
        {active && (
          <>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
            <Typography variant="body2" color="text.secondary">
              {active.detail} ·
            </Typography>
            <Typography variant="subtitle2">{format(active.value)}</Typography>
          </>
        )}
      </Stack>
    </Box>
  );
}

const controls = {
  borderRadius: 2,
  bgcolor: 'action.hover',
  p: 0.375,
  gap: 0.25,
  flexWrap: 'wrap',
  '& .MuiToggleButtonGroup-grouped': {
    m: 0,
    px: { xs: 0.8, sm: 1.25 },
    py: 0.55,
    border: 0,
    borderRadius: '6px !important',
    fontSize: { xs: 12, sm: 13 },
    fontWeight: 600,
    textTransform: 'none',
    color: 'text.secondary',
    '&.Mui-selected': {
      color: 'primary.contrastText',
      bgcolor: 'primary.main',
      '&:hover': { bgcolor: 'primary.main' },
    },
  },
};

export function RecentActivity({ model }: { model: UserStatisticsModel }) {
  const { t, i18n } = useTranslation();
  const { statistics, activity, selectedDays } = model;
  const mobile = useMediaQuery('(max-width:599px)');
  const lastDay =
    statistics?.meta.heatmapRange?.to ??
    statistics?.heatmap[statistics.heatmap.length - 1]?.date ??
    '';
  const days = recentDays(activity?.series ?? [], lastDay);
  const { total, active } = summarizeDays(days);
  return (
    <StatisticsSection
      title={t('problems.statisticsPage.activity.title')}
      action={
        <ToggleButtonGroup
          sx={controls}
          exclusive
          size="small"
          aria-label={t('common.statistics.period')}
          value={selectedDays}
          onChange={(_, value) => value && model.onDaysChange(value)}
        >
          {model.availableDays.map((value) => (
            <ToggleButton key={value} value={value}>
              {t('common.statistics.days', { count: value })}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      }
    >
      <PanelContent error={model.activityError} retry={model.retryActivity} height={238}>
        {activity ? (
          <>
            <Stack direction="row" flexWrap="wrap" columnGap={2.5} rowGap={1} mb={1}>
              {[
                [t('problems.statisticsPage.solved'), formatInteger(total, i18n.language)],
                [t('problems.statisticsPage.activity.activeDays'), active + ' / ' + selectedDays],
              ].map(([title, value]) => (
                <Typography color="text.secondary" variant="body2" key={title}>
                  {title}{' '}
                  <Box component="strong" color="text.primary" ml={0.5}>
                    {value}
                  </Box>
                </Typography>
              ))}
            </Stack>
            <Bars
              key={selectedDays}
              items={days.map(({ date, solved }) => ({
                label: formatDateTimePattern(date, selectedDays > 7 || mobile ? 'D' : 'D MMM'),
                detail: formatDateTimePattern(date, 'D MMM YYYY'),
                value: solved,
              }))}
            />
          </>
        ) : null}
      </PanelContent>
    </StatisticsSection>
  );
}

const groups = ['weekday', 'month', 'period'] as const;

export function SolveTimes({ statistics }: { statistics: ProblemsUserStatistics }) {
  const { t } = useTranslation();
  const [group, setGroup] = useState<TimeGroup>('weekday');
  const entries = orderedTimes(
    group,
    { weekday: statistics.byWeekday, month: statistics.byMonth, period: statistics.byPeriod }[
      group
    ],
  );
  const title = t('problems.statisticsPage.activity.trends');
  return (
    <StatisticsSection
      title={title}
      action={
        <ToggleButtonGroup
          exclusive
          size="small"
          sx={controls}
          aria-label={title}
          value={group}
          onChange={(_, value) => value && setGroup(value)}
        >
          {groups.map((key) => (
            <ToggleButton key={key} value={key}>
              {t('problems.statisticsPage.activity.' + key)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      }
    >
      <Bars
        key={group}
        items={entries.map(({ label, solved }, index) => {
          const month = '2024-' + String(index + 1).padStart(2, '0') + '-01';
          if (group === 'month')
            return {
              label: formatDateTimePattern(month, 'MMM'),
              detail: formatDateTimePattern(month, 'MMMM'),
              value: solved,
            };
          if (group === 'period') return { label: label.slice(0, 5), detail: label, value: solved };
          const day = t('problems.statisticsPage.weekday.' + label.toLowerCase() + 'Short');
          return {
            label: day,
            detail: formatDateTimePattern('2024-01-0' + (index + 1), 'dddd'),
            value: solved,
          };
        })}
      />
      <Typography
        display="block"
        textAlign="center"
        color="text.secondary"
        variant="caption"
        mt={1}
      >
        {t('problems.statisticsPage.activity.zone')}
      </Typography>
    </StatisticsSection>
  );
}

export function AttemptDistribution({ statistics }: { statistics: ProblemsUserStatistics }) {
  const { t } = useTranslation();
  const [showPercent, setShowPercent] = useState(false);
  const { chartSeries, histogram } = statistics.numberOfAttempts;
  const percent = showPercent || !histogram.length;
  const title = t('problems.statisticsPage.attempts.title');
  const items = percent
    ? chartSeries.map(({ attemptsCount, value }) => ({
        label: attemptsCount === 1 ? '1' : '≤' + attemptsCount,
        detail:
          attemptsCount === 1
            ? t('problems.statisticsPage.cards.singleAttempt')
            : t('problems.statisticsPage.attempts.by', { count: attemptsCount }),
        value,
      }))
    : histogram.map((value, index) => {
        const last = index === histogram.length - 1;
        return {
          label: String(index + 1) + (last ? '+' : ''),
          detail: last
            ? t('problems.statisticsPage.attempts.more')
            : t('problems.statisticsPage.attemptsCount', { count: index + 1 }),
          value,
        };
      });
  return (
    <StatisticsSection
      title={title}
      action={
        histogram.length > 0 && (
          <ToggleButtonGroup
            exclusive
            sx={controls}
            size="small"
            aria-label={title}
            value={percent ? 'percent' : 'count'}
            onChange={(_, value) => value && setShowPercent(value === 'percent')}
          >
            <ToggleButton value="count">{t('problems.statisticsPage.cards.problems')}</ToggleButton>
            <ToggleButton value="percent">
              {t('problems.statisticsPage.attempts.percent')}
            </ToggleButton>
          </ToggleButtonGroup>
        )
      }
    >
      <Bars key={String(percent)} items={items} percent={percent} />
      <Typography
        display="block"
        textAlign="center"
        color="text.secondary"
        variant="caption"
        mt={1}
      >
        {t(
          percent
            ? 'problems.statisticsPage.attempts.caption'
            : 'problems.statisticsPage.attempts.exact',
        )}
      </Typography>
    </StatisticsSection>
  );
}
