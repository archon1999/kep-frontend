import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { getRankColor } from 'app/theme/colors/medals';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { formatInteger } from 'shared/lib/numberFormat';

export const RatingRetry = ({ retry }: { retry: () => void }) => {
  const { t } = useTranslation();
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" onClick={retry}>
          {t('common.retry')}
        </Button>
      }
    >
      {t('common.loadFailed')}
    </Alert>
  );
};

export const RatingRank = ({
  to,
  rank,
  withLabel = true,
}: {
  to: string;
  rank?: number;
  withLabel?: boolean;
}) => {
  const { t, i18n } = useTranslation();
  if (!rank || rank < 1) return withLabel ? null : <>—</>;
  return (
    <Link
      component={RouterLink}
      to={to}
      underline="hover"
      color={getRankColor(rank, 'primary.main')}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, whiteSpace: 'nowrap' }}
    >
      {withLabel && (
        <Typography component="span" variant="body2" color="text.secondary">
          {t('users.profile.ratings.rank')}
        </Typography>
      )}
      <Typography
        component="span"
        variant="metric"
        sx={{ fontSize: withLabel ? 19 : 'inherit', lineHeight: 1.15 }}
      >
        #{formatInteger(rank, i18n.language)}
      </Typography>
      <IconifyIcon icon="mdi:arrow-top-right" fontSize={15} aria-hidden="true" />
    </Link>
  );
};

export const RatingMetric = ({
  label,
  value,
  badge,
  color = 'text.primary',
}: {
  label: string;
  value: ReactNode;
  badge?: ReactNode;
  color?: string;
}) => (
  <Box sx={{ minWidth: 0, display: 'grid', gridTemplateRows: '1fr auto', gap: 0.75 }}>
    <Typography
      component="dt"
      variant="body2"
      fontWeight={500}
      color="text.secondary"
      sx={{ overflowWrap: 'anywhere' }}
    >
      {label}
    </Typography>
    <Stack
      component="dd"
      direction="row"
      alignItems="center"
      gap={0.85}
      sx={{
        m: 0,
        minWidth: 0,
        '& .MuiChip-label': { px: 0 },
        '& .MuiChip-root': { flexShrink: 0 },
      }}
    >
      {badge}
      <Typography
        component="span"
        variant="metric"
        color={color}
        sx={{
          fontSize: { xs: 'clamp(18px,5.6vw,22px)', sm: 26 },
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
        }}
      >
        {value ?? '—'}
      </Typography>
    </Stack>
  </Box>
);
