import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, IconButton, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import { type RatingPeriod, historyPeriods } from 'modules/problems/domain/utils/problem-rating';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import { ListLoadError } from 'shared/components/sections/common/FramedListPage';
import { formatInteger } from 'shared/lib/numberFormat';

export function RankingPeriods<T extends RatingPeriod | 'all'>({
  options,
  value,
  onChange,
  history = false,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  history?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      role="group"
      aria-label={t('problems.ranking.period')}
      sx={{
        gap: { xs: 0.4, sm: 1 },
        alignSelf: 'stretch',
        alignItems: 'stretch',
        minWidth: 0,
        '@container (max-width: 830px)': { width: '100%' },
      }}
    >
      {options.map((period) => (
        <Button
          key={period}
          aria-pressed={value === period}
          onClick={() => onChange(period)}
          color={value === period ? 'primary' : 'inherit'}
          sx={{
            minWidth: 0,
            px: { xs: 0.5, sm: 1.5 },
            py: 1.5,
            minHeight: 48,
            fontWeight: 650,
            lineHeight: 1.3,
            fontSize: { xs: 12, sm: 14 },
            textTransform: 'none',
            borderRadius: 0,
            color: value === period ? 'primary.main' : 'text.secondary',
            borderBottom: 2,
            borderColor: value === period ? 'primary.main' : 'transparent',
            '@container (max-width: 830px)': { flex: '1 1 auto' },
          }}
        >
          {period === 'all'
            ? t('problems.ranking.overall')
            : history
              ? t('problems.ratingHistory.period.' + historyPeriods[period as RatingPeriod].key)
              : t('problems.ranking.' + period)}
        </Button>
      ))}
    </Stack>
  );
}

export function RankingToolbar({ children }: { children: ReactNode }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        px: 'var(--kep-content-inset)',
        minHeight: 62,
        gap: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        '@container (max-width: 830px)': {
          flexDirection: 'column',
          alignItems: 'stretch',
          pb: 1.5,
          gap: 1.25,
        },
      }}
    >
      {children}
    </Stack>
  );
}

export function RankingTotal({ total }: { total?: number }) {
  const { t, i18n } = useTranslation();
  const count = total == null ? '—' : formatInteger(total, i18n.language);
  const label = t('problems.rating.total', { count });
  return (
    <Stack direction="row" alignItems="center" color="text.secondary" gap={0.5} fontSize={13}>
      <Box sx={{ '@container (max-width: 380px)': { display: 'none' } }}>{label}</Box>
      <Stack
        direction="row"
        alignItems="center"
        gap={0.5}
        title={label}
        aria-label={label}
        sx={{ display: 'none', '@container (max-width: 380px)': { display: 'flex' } }}
      >
        <IconifyIcon icon="mdi:account-multiple-outline" fontSize={17} />
        {count}
      </Stack>
      <Tooltip title={t('problems.ranking.explain')}>
        <IconButton size="small" aria-label={t('problems.ranking.explain')}>
          <IconifyIcon icon="mdi:information-outline" fontSize={17} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

export function RankingUser({
  username,
  title,
  current = false,
}: {
  username: string;
  title?: string;
  current?: boolean;
}) {
  return (
    <UserPopover username={username} sx={{ gap: { xs: 0.6, sm: 1 }, verticalAlign: 'middle' }}>
      <ContestsRatingChip title={title} imgSize={20} sx={{ flexShrink: 0 }} />
      <Typography
        component="span"
        title={username}
        sx={{
          fontWeight: 650,
          fontSize: { xs: 13, sm: 15 },
          overflowWrap: 'anywhere',
          textAlign: 'left',
          lineHeight: 1.4,
          color: current ? 'primary.main' : 'text.primary',
        }}
      >
        {username}
      </Typography>
    </UserPopover>
  );
}

export function RankingPlace({ rank }: { rank: number }) {
  const { i18n } = useTranslation();
  const medal = rank > 0 && rank <= 3;
  return (
    <Box
      component="span"
      sx={{
        fontVariantNumeric: 'tabular-nums',
        fontSize: { xs: 13, sm: 15 },
        fontWeight: medal ? 800 : 600,
        color: getRankColor(rank),
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.8,
      }}
    >
      {medal && (
        <IconifyIcon
          icon="mdi:trophy"
          fontSize={17}
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        />
      )}
      {rank > 0 ? formatInteger(rank, i18n.language) : '—'}
    </Box>
  );
}

export const rankingRow = {
  display: 'grid',
  alignItems: 'center',
  minHeight: 58,
  px: 'var(--kep-content-inset)',
  py: 1,
  gap: { xs: 1, md: 2 },
  borderBottom: 1,
  borderColor: 'divider',
  fontVariantNumeric: 'tabular-nums',
  '&:hover': { bgcolor: 'action.hover' },
  '&[data-current=true]': {
    bgcolor: 'action.selected',
    boxShadow: 'inset 3px 0 var(--aurora-palette-primary-main)',
  },
} as const;

export function RankingHead({ columns, children }: { columns: string; children: ReactNode }) {
  return (
    <Box
      sx={{
        ...rankingRow,
        gridTemplateColumns: columns,
        bgcolor: 'background.elevation1',
        fontSize: 12,
        fontWeight: 600,
        color: 'text.secondary',
        minHeight: 43,
        '&:hover': { bgcolor: 'background.elevation1' },
      }}
    >
      {children}
    </Box>
  );
}

export function RankingValue({ value, max }: { value: number | undefined; max?: number }) {
  const { i18n, t } = useTranslation();
  const filled = value != null && max != null && max > 0;
  return (
    <Stack direction="row" alignItems="center" justifyContent="flex-end" gap={2}>
      {filled && (
        <Tooltip title={t('problems.ranking.ofBest', { value: formatInteger(max, i18n.language) })}>
          <Box
            sx={{
              width: '100%',
              height: 6,
              borderRadius: 4,
              bgcolor: 'action.hover',
              overflow: 'hidden',
              '@container (max-width: 610px)': { display: 'none' },
            }}
          >
            <Box
              sx={{
                width: Math.min(100, (100 * value) / max) + '%',
                height: 1,
                bgcolor: value === max ? 'success.main' : 'primary.main',
                borderRadius: 4,
              }}
            />
          </Box>
        </Tooltip>
      )}
      <Typography
        component="span"
        color="success.main"
        sx={{ fontSize: 16, fontWeight: 700, textAlign: 'right', minWidth: '3.5ch' }}
      >
        {value == null ? '—' : formatInteger(value, i18n.language)}
      </Typography>
    </Stack>
  );
}

export function RankingFeedback({
  loading,
  error,
  retry,
  empty,
}: {
  loading: boolean;
  error: unknown;
  retry: () => void;
  empty: string;
}) {
  const { t } = useTranslation();
  if (error) return <ListLoadError onRetry={retry} />;
  if (!loading) return <EmptyState compact title={empty} />;
  return (
    <Stack aria-busy="true" aria-label={t('common.loading')}>
      {Array.from({ length: 8 }, (_, i) => (
        <Stack
          key={i}
          direction="row"
          gap={3}
          justifyContent="space-between"
          alignItems="center"
          sx={{
            height: 58,
            borderBottom: 1,
            borderColor: 'divider',
            px: 'var(--kep-content-inset)',
          }}
        >
          <Skeleton width={30} />
          <Box flex={1}>
            <Skeleton width={i % 2 ? '38%' : '46%'} />
          </Box>
          <Skeleton width="18%" />
          <Skeleton width="16%" />
        </Stack>
      ))}
    </Stack>
  );
}
