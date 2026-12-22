import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import type { AttemptSelection } from 'modules/problems/application/hooks/useProblemWorkspaceRoute';
import { useProblemStatistics } from 'modules/problems/application/queries';
import { type ProblemDetail, Verdicts } from 'modules/problems/domain/entities/problem.entity';
import { summarizeProblemActivity } from 'modules/problems/domain/utils/problem-activity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import AttemptLanguage from 'shared/components/problems/AttemptLanguage';
import {
  verdictColorMap,
  verdictShortTitle,
} from 'shared/components/problems/attemptVerdict.utils';
import { ListLoadError } from 'shared/components/sections/common/FramedListPage';
import StatisticsChart from 'shared/components/statistics/StatisticsChart';
import useChartPalette from 'shared/hooks/useChartPalette';
import { getColor } from 'shared/lib/echart-utils';
import { formatDecimal, formatInteger } from 'shared/lib/numberFormat';
import { ProblemActivityHeading } from './ProblemActivity';

echarts.use([GridComponent, TooltipComponent, LineChart, CanvasRenderer]);

type Props = {
  problem: ProblemDetail;
  onShowAttempts: (filters: AttemptSelection) => void;
  onShowSolvers: () => void;
};
const clickable = {
  '&:hover': { bgcolor: 'action.hover' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
};
function Ratio({
  label,
  value,
  total,
  color,
  onClick,
  detail,
}: {
  label: string;
  value: number;
  total: number;
  color: 'primary' | 'success';
  onClick: () => void;
  detail: string;
}) {
  const { i18n } = useTranslation();
  const percent = total ? (100 * value) / total : 0;
  return (
    <Tooltip describeChild title={detail}>
      <ButtonBase
        onClick={onClick}
        sx={{
          ...clickable,
          p: 1.75,
          display: 'flex',
          gap: 1.4,
          justifyContent: 'flex-start',
          textAlign: 'left',
          minWidth: 0,
          '@container (max-width: 480px)': {
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 0.8,
            p: 1.3,
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'grid',
            placeItems: 'center',
            width: 58,
            height: 58,
            flexShrink: 0,
          }}
        >
          <CircularProgress
            aria-hidden
            variant="determinate"
            value={100}
            size={58}
            thickness={3.5}
            sx={{ position: 'absolute', color: 'action.selected' }}
          />
          <CircularProgress
            aria-hidden
            variant="determinate"
            value={percent}
            size={58}
            thickness={3.5}
            color={color}
            sx={{ position: 'absolute', '& circle': { strokeLinecap: 'round' } }}
          />
          <Typography fontSize={14} fontWeight={700}>
            {total ? Math.round(percent) + '%' : '—'}
          </Typography>
        </Box>
        <Box>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 500, mb: 0.25 }}>
            {label}
          </Typography>
          <Typography component="span" fontSize={19} fontWeight={700} color={color + '.main'}>
            {formatInteger(value, i18n.language)}
          </Typography>
          <Typography component="span" fontSize={13} color="text.secondary">
            {' '}
            / {formatInteger(total, i18n.language)}
          </Typography>
        </Box>
        <IconifyIcon
          icon="mdi:chevron-right"
          color="text.secondary"
          fontSize={17}
          sx={{
            ml: 'auto',
            '@container (max-width: 500px)': { position: 'absolute', top: 14, right: 10 },
          }}
        />
      </ButtonBase>
    </Tooltip>
  );
}

type DistributionRow = {
  label: string;
  title: string;
  value: number;
  color: string;
  icon?: ReactNode;
  filter: AttemptSelection;
};
function Distribution({
  title,
  rows,
  total,
  onSelect,
}: {
  title: string;
  rows: DistributionRow[];
  total: number;
  onSelect: Props['onShowAttempts'];
}) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const limit = 5;
  if (!rows.length) return null;
  return (
    <Box component="section" minWidth={0}>
      <Typography component="h3" fontWeight={700} fontSize={15} mb={1}>
        {title}
      </Typography>
      {rows.slice(0, open ? undefined : limit).map((item) => {
        const share = (100 * item.value) / total;
        return (
          <Tooltip key={JSON.stringify(item.filter)} title={item.title} placement="top">
            <ButtonBase
              onClick={() => onSelect(item.filter)}
              aria-label={item.title + ' · ' + item.value}
              sx={{
                ...clickable,
                display: 'grid',
                gridTemplateColumns: 'minmax(0,1fr) auto 53px',
                columnGap: 0.75,
                rowGap: 0.8,
                width: '100%',
                py: 1,
                px: 0.5,
                borderRadius: 1.25,
                fontSize: 13,
                fontVariantNumeric: 'tabular-nums',
                textAlign: 'left',
              }}
            >
              <Stack direction="row" gap={0.75} alignItems="center" minWidth={0}>
                {item.icon}
                <Typography
                  fontSize={13}
                  noWrap
                  fontWeight={650}
                  sx={{ color: item.icon ? 'text.primary' : item.color }}
                >
                  {item.label}
                </Typography>
              </Stack>
              <Box fontWeight={650} textAlign="right">
                {formatInteger(item.value, i18n.language)}
              </Box>
              <Box color="text.secondary" textAlign="right" fontSize={12}>
                {share < 0.1
                  ? '<' + formatDecimal(0.1, 1, i18n.language)
                  : formatDecimal(share, 1, i18n.language)}
                %
              </Box>
              <Box
                sx={{
                  gridColumn: '1 / -1',
                  borderRadius: 4,
                  bgcolor: 'action.hover',
                  height: 4,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: 1,
                    bgcolor: item.color,
                    width: share + '%',
                    minWidth: 2,
                    borderRadius: 4,
                  }}
                />
              </Box>
            </ButtonBase>
          </Tooltip>
        );
      })}
      {rows.length > limit && (
        <Button
          size="small"
          aria-expanded={open}
          endIcon={<IconifyIcon icon={open ? 'mdi:chevron-up' : 'mdi:chevron-down'} />}
          onClick={() => setOpen(!open)}
          sx={{ fontSize: 12, textTransform: 'none', px: 0.5, mt: 0.5 }}
        >
          {open
            ? t('problems.activity.less')
            : t('problems.activity.more', { count: rows.length - limit })}
        </Button>
      )}
    </Box>
  );
}

export const ProblemStatisticsTab = ({ problem, onShowAttempts, onShowSolvers }: Props) => {
  const { t, i18n } = useTranslation();
  const palette = useChartPalette();
  const { data, error, isLoading, mutate } = useProblemStatistics(problem.id);
  if (error || isLoading || !data) {
    return (
      <Box>
        <ProblemActivityHeading problem={problem} />
        {error ? (
          <ListLoadError onRetry={() => void mutate().catch(() => undefined)} />
        ) : (
          <Stack gap={2.5} aria-busy="true" aria-label={t('common.loading')}>
            <Skeleton
              variant="rounded"
              sx={{ height: 88, '@container (max-width: 480px)': { height: 136 } }}
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 2.75,
                '@container (max-width: 455px)': { gridTemplateColumns: '1fr' },
              }}
            >
              {['attemptStatistics', 'languages'].map((key) => (
                <Stack key={key} gap={2}>
                  <Skeleton width="55%" height={22} />
                  {[90, 65, 45, 32, 20].map((width) => (
                    <Box key={width}>
                      <Skeleton width="35%" height={22} />
                      <Skeleton variant="rounded" width={width + '%'} height={4} />
                    </Box>
                  ))}
                </Stack>
              ))}
            </Box>
          </Stack>
        )}
      </Box>
    );
  }
  const solved = problem.solved ?? 0;
  const unsolved = problem.notSolved ?? 0;
  const {
    participants,
    attempts,
    accepted,
    verdicts,
    languages,
    languageTotal,
    curve,
    first,
    median,
    p90,
  } = summarizeProblemActivity(data, solved, unsolved);
  const primary = getColor(palette.primary.main);
  return (
    <Box>
      <ProblemActivityHeading problem={problem} />
      {!participants && !attempts && !curve.length && !languageTotal ? (
        <EmptyState compact title={t('problems.detail.noStatistics')} />
      ) : (
        <Stack gap={2.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
              bgcolor: 'background.elevation1',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2.5,
              overflow: 'hidden',
              '& > button + button': { borderLeft: 1, borderColor: 'divider' },
            }}
          >
            <Ratio
              label={t('problems.activity.solvers')}
              value={solved}
              total={participants}
              color="success"
              onClick={onShowSolvers}
              detail={t('problems.activity.unsolved', {
                count: unsolved,
                number: formatInteger(unsolved, i18n.language),
              })}
            />
            <Ratio
              label={t('problems.activity.accepted')}
              value={accepted}
              total={attempts}
              color="primary"
              detail={t('problems.activity.acceptedHint')}
              onClick={() => onShowAttempts({ verdict: Verdicts.Accepted })}
            />
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns:
                verdicts.length && languages.length ? 'repeat(2,minmax(0,1fr))' : '1fr',
              gap: 2.75,
              '@container (max-width: 455px)': { gridTemplateColumns: '1fr' },
            }}
          >
            <Distribution
              title={t('problems.detail.attemptStatistics')}
              total={attempts}
              onSelect={onShowAttempts}
              rows={verdicts.map((row) => {
                const tone = verdictColorMap[row.verdict as Verdicts];
                const short = verdictShortTitle[row.verdict as Verdicts];
                return {
                  label: short || row.verdictTitle,
                  title: row.verdictTitle || short || String(row.verdict),
                  value: row.value,
                  color: tone && tone !== 'default' ? tone + '.main' : 'text.secondary',
                  filter: { verdict: row.verdict },
                };
              })}
            />
            <Distribution
              title={t('problems.activity.languages')}
              total={languageTotal}
              onSelect={onShowAttempts}
              rows={languages.map((row) => ({
                icon: <AttemptLanguage lang={row.lang} langFull={row.langFull} size={17} />,
                label: row.langFull || row.lang,
                title: row.langFull || row.lang,
                value: row.value,
                color: 'primary.main',
                filter: { lang: row.lang, verdict: Verdicts.Accepted },
              }))}
            />
          </Box>
          {curve.length > 0 && (
            <Box component="section" sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
              <Typography component="h3" fontWeight={700} fontSize={15}>
                {t('problems.activity.toAc')}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                  mt: 1.5,
                  gap: 1,
                }}
              >
                {[
                  [t('problems.activity.first'), formatDecimal(first, 2, i18n.language) + '%'],
                  [t('problems.activity.byShare', { share: 50 }), median ?? '—'],
                  [t('problems.activity.byShare', { share: 90 }), p90 ?? '—'],
                ].map(([label, value]) => (
                  <Box key={label}>
                    <Typography color="text.secondary" fontSize={12}>
                      {label}
                    </Typography>
                    <Typography fontWeight={700} fontSize={18}>
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Box>
              {curve.length > 1 && (
                <StatisticsChart
                  height={135}
                  label={t('problems.activity.curve')}
                  option={{
                    tooltip: {
                      trigger: 'axis',
                      confine: true,
                      valueFormatter: (v: unknown) =>
                        formatDecimal(Number(Array.isArray(v) ? v[1] : v), 2, i18n.language) + '%',
                    },
                    grid: { left: 42, right: 16, top: 14, bottom: 24 },
                    xAxis: {
                      type: 'value',
                      min: 1,
                      minInterval: 1,
                      max: curve[curve.length - 1].attempts,
                      splitNumber: 5,
                      axisLabel: { hideOverlap: true },
                    },
                    yAxis: {
                      type: 'value',
                      min: 0,
                      max: 100,
                      interval: 50,
                      axisLabel: { formatter: '{value}%' },
                    },
                    series: [
                      {
                        name: t('problems.activity.curve'),
                        type: 'line',
                        step: 'end',
                        showSymbol: false,
                        data: [
                          ...(curve[0].attempts > 1 ? [[1, 0]] : []),
                          ...curve.map((point) => [point.attempts, point.value]),
                        ],
                        lineStyle: { width: 2, color: primary },
                        itemStyle: { color: primary },
                        areaStyle: { opacity: 0.12, color: primary },
                      },
                    ],
                  }}
                />
              )}
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );
};
