import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { resources } from 'app/routes/resources';
import { difficultyOptions } from 'modules/problems/config/difficulty';
import type { DifficultyBreakdown } from 'modules/problems/domain/entities/problem.entity';
import {
  difficultyAccent,
  difficultyAccentStyles,
} from 'modules/problems/ui/shared/components/difficultyAccent';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import { formatDecimal, formatInteger } from 'shared/lib/numberFormat';

export default function DifficultyProgress({ data }: { data: DifficultyBreakdown }) {
  const { t, i18n } = useTranslation();
  return (
    <StatisticsSection
      title={t('problems.statisticsPage.difficulty.title')}
      sx={{ ...difficultyAccentStyles, display: 'flex', flexDirection: 'column' }}
    >
      <Box
        sx={{
          display: 'grid',
          flex: 1,
          alignContent: 'space-between',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {difficultyOptions.map(({ key, value, label }) => {
          const totalKey = ('all' +
            key.charAt(0).toUpperCase() +
            key.slice(1)) as keyof DifficultyBreakdown;
          const solved = data[key];
          const total = data[totalKey];
          const progress = total > 0 ? (100 * solved) / total : 0;
          const color = difficultyAccent(key);
          return (
            <Link
              component={RouterLink}
              key={key}
              to={resources.Problems + '?difficulty=' + value}
              color="text.primary"
              underline="none"
              sx={{
                display: 'grid',
                alignItems: 'center',
                gridTemplateColumns: {
                  xs: 'minmax(0,1fr) auto 48px 14px',
                  sm: '126px minmax(0,1fr) 90px 56px 16px',
                },
                columnGap: { xs: 0.75, sm: 1.5 },
                rowGap: 0.75,
                fontSize: 14,
                '@media (max-width: 359px)': {
                  gridTemplateColumns: '1fr auto 45px',
                  fontSize: 13,
                  '& > svg': { display: 'none' },
                },
                py: { xs: 1, sm: 0.85 },
                '&:hover, &:focus-visible': { color: 'primary.main', bgcolor: 'action.hover' },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontWeight: 600,
                  overflowWrap: 'anywhere',
                }}
              >
                <Box
                  sx={{ height: 8, width: 8, borderRadius: '50%', bgcolor: color, flexShrink: 0 }}
                />
                {t(label)}
              </Box>
              <Box
                aria-hidden
                sx={{
                  gridRow: { xs: 2, sm: 1 },
                  gridColumn: { xs: '1 / -1', sm: 2 },
                  height: 6,
                  bgcolor: 'action.selected',
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: 1,
                    width: Math.min(100, progress) + '%',
                    bgcolor: color,
                    borderRadius: 'inherit',
                  }}
                />
              </Box>
              <Box textAlign="right">
                {formatInteger(solved, i18n.language)}
                <Box component="span" color="text.secondary">
                  {' '}
                  / {formatInteger(total, i18n.language)}
                </Box>
              </Box>
              <Box textAlign="right" sx={{ color: 'text.secondary', fontSize: 13 }}>
                {total ? formatDecimal(progress, 1, i18n.language) + '%' : '—'}
              </Box>
              <IconifyIcon icon="mdi:chevron-right" color="text.secondary" />
            </Link>
          );
        })}
      </Box>
    </StatisticsSection>
  );
}
