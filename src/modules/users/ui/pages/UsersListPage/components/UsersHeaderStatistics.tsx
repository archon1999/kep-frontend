import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Skeleton, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useUsersChartStatistics } from 'modules/users/application/queries.ts';
import { numberFormat } from 'shared/lib/utils';

const CHART_WIDTH = 200;
const CHART_HEIGHT = 56;
const CHART_PADDING = 2;

const buildPolylinePoints = (series: number[]) => {
  if (!series.length) {
    return '';
  }

  const maxValue = Math.max(...series);
  const minValue = Math.min(...series);
  const verticalRange = maxValue - minValue || 1;
  const horizontalStep =
    series.length > 1 ? (CHART_WIDTH - CHART_PADDING * 2) / (series.length - 1) : 0;

  return series
    .map((value, index) => {
      const x = CHART_PADDING + index * horizontalStep;
      const y =
        CHART_HEIGHT -
        CHART_PADDING -
        ((value - minValue) / verticalRange) * (CHART_HEIGHT - CHART_PADDING * 2);

      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
};

const UsersSparkline = ({ series }: { series: number[] }) => {
  const theme = useTheme();
  const points = useMemo(() => buildPolylinePoints(series), [series]);

  if (!series.length) {
    return null;
  }

  return (
    <Box
      sx={{
        flex: '1 1 0',
        minWidth: 0,
        maxWidth: CHART_WIDTH + 32,
        px: { xs: 1, sm: 2 },
        py: { xs: 0.5, sm: 1 },
        borderLeft: 1,
        borderColor: 'divider',
      }}
    >
      <Box
        component="svg"
        aria-hidden
        preserveAspectRatio="none"
        sx={{ display: 'block', width: '100%', height: { xs: 40, sm: CHART_HEIGHT } }}
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      >
        <polyline
          points={points}
          fill="none"
          stroke={theme.palette.primary.main}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Box>
    </Box>
  );
};

const UsersHeaderStatistics = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useUsersChartStatistics();
  const hasSeries = Boolean(data?.series.length);

  if (isLoading && !data) {
    return <Skeleton variant="rounded" width={280} height={60} sx={{ maxWidth: '100%' }} />;
  }

  if (!data || !hasSeries) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('users.statistics.empty')}
      </Typography>
    );
  }

  return (
    <Stack
      direction="row"
      gap={{ xs: 1.5, sm: 2 }}
      alignItems="center"
      justifyContent="space-between"
      sx={{ width: { xs: '100%', md: 360 }, maxWidth: '100%' }}
    >
      <Stack
        direction="column"
        sx={{ flexShrink: 0 }}
        spacing={0.5}
        alignItems={{ xs: 'flex-start', md: 'flex-end' }}
      >
        <Typography variant="caption" color="text.secondary">
          {t('users.statistics.totalUsers')}
        </Typography>
        <Typography variant="metric" fontSize={32} component="p">
          {numberFormat(data.total)}
        </Typography>
      </Stack>
      <UsersSparkline series={data.series} />
    </Stack>
  );
};

export default UsersHeaderStatistics;
