import { useTranslation } from 'react-i18next';
import { Box, MenuItem, Select, Stack, Tooltip, Typography } from '@mui/material';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { RouteListPagination } from 'shared/components/sections/common/FramedListPage';
import { StatisticsRowsSkeleton } from 'shared/components/statistics/StatisticsSkeleton';
import { formatInteger } from 'shared/lib/numberFormat';

export const ProblemActivityHeading = ({
  problem,
  count,
  solvers = false,
}: {
  problem: ProblemDetail;
  count?: number;
  solvers?: boolean;
}) => {
  const { t, i18n } = useTranslation();
  const label = t(solvers ? 'problems.detail.solversTab' : 'problems.detail.attemptsTab');
  return (
    <Stack direction="row" alignItems="center" gap={1.5} mb={2}>
      <Typography
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: 19,
          lineHeight: 1.35,
          overflowWrap: 'anywhere',
          flex: 1,
          minWidth: 0,
        }}
      >
        <Box
          component="span"
          sx={{ color: 'text.secondary', fontWeight: 500, mr: 1, fontSize: 16 }}
        >
          #{problem.id}
        </Box>
        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {problem.title}
        </Box>
        <Box
          component="span"
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            gap: 0.6,
            alignItems: 'center',
            fontSize: 14,
            color: 'text.secondary',
            fontWeight: 600,
          }}
        >
          {problem.difficultyTitle}
          {problem.problemRating != null && (
            <>
              <IconifyIcon icon="mdi:speedometer" fontSize={15} sx={{ ml: 0.75 }} />
              {problem.problemRating}
            </>
          )}
        </Box>
      </Typography>
      {count != null && (
        <Tooltip title={label}>
          <Stack
            direction="row"
            alignItems="center"
            gap={0.75}
            color="text.secondary"
            aria-label={label}
            sx={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}
          >
            <IconifyIcon
              icon={solvers ? 'mdi:account-check-outline' : 'mdi:history'}
              fontSize={18}
            />
            {formatInteger(count, i18n.language)}
          </Stack>
        </Tooltip>
      )}
    </Stack>
  );
};

export const ActivitySkeleton = () => {
  const { t } = useTranslation();
  return (
    <Box aria-busy="true" aria-label={t('common.loading')}>
      <StatisticsRowsSkeleton rows={6} />
    </Box>
  );
};

type Page = { page: number; pageSize: number };
export const ActivityPagination = ({
  total,
  model,
  onChange,
  pageKey,
}: {
  total: number;
  model: Page;
  onChange: (next: Page) => void;
  pageKey: 'attemptsPage' | 'solversPage';
}) => {
  const { t } = useTranslation();
  if (total <= 10 && model.pageSize === 10) return null;
  const count = Math.ceil(total / model.pageSize);
  return (
    <Box
      sx={{
        mt: 1.25,
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: 1,
        '@container (max-width: 500px)': { gridTemplateColumns: '1fr', justifyItems: 'center' },
        '& > :first-of-type': { minWidth: 0, width: '100%' },
      }}
    >
      <Box>
        <RouteListPagination
          pageKey={pageKey}
          count={count}
          page={model.page + 1}
          onChange={(page) => onChange({ ...model, page: page - 1 })}
        />
      </Box>
      <Select
        size="small"
        value={model.pageSize}
        variant="standard"
        disableUnderline
        inputProps={{ 'aria-label': t('problems.activity.pageSize') }}
        onChange={(event) => onChange({ page: 0, pageSize: Number(event.target.value) })}
        sx={{ fontSize: 13, color: 'text.secondary', pl: 1, minHeight: 32 }}
      >
        {[...new Set([10, 20, 50, model.pageSize])]
          .sort((a, b) => a - b)
          .map((n) => (
            <MenuItem key={n} value={n}>
              {n}
            </MenuItem>
          ))}
      </Select>
    </Box>
  );
};
