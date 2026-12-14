import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Button, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { useUserProblemsRating } from 'modules/problems/application/queries';
import {
  type DifficultyKey,
  difficultyColorByKey,
  difficultyOptions,
} from 'modules/problems/config/difficulty';
import type { DifficultyBreakdown } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { kepIcons } from 'shared/config/icons';
import { createNumberFormatter } from 'shared/lib/numberFormat';
import { percentage } from '../profileDisplay';
import { RatingMetric, RatingRank, RatingRetry } from './ProfileRatingMetrics';

const totals = {
  beginner: 'allBeginner',
  basic: 'allBasic',
  normal: 'allNormal',
  medium: 'allMedium',
  advanced: 'allAdvanced',
  hard: 'allHard',
  extremal: 'allExtremal',
} as const satisfies Record<DifficultyKey, keyof DifficultyBreakdown>;

const ProfileProblemRating = ({ username }: { username: string }) => {
  const { t, i18n } = useTranslation();
  const count = createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language);
  const { data, error, isLoading, mutate } = useUserProblemsRating(username);
  return (
    <Box component="section" sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <SectionHeader
        compact
        icon={kepIcons.problem}
        title={t('problems.title')}
        action={
          <Button
            component={RouterLink}
            to={getResourceByUsername(resources.AttemptsByUser, username)}
            size="small"
            endIcon={<IconifyIcon icon="mdi:arrow-right" />}
          >
            {t('problems.attempts.title')}
          </Button>
        }
      />
      <Box sx={{ ...contentInsetSx, containerType: 'inline-size' }}>
        {isLoading ? (
          <Skeleton variant="rectangular" height={72} />
        ) : error ? (
          <RatingRetry retry={() => void mutate()} />
        ) : !data ? (
          <Typography variant="body2" color="text.secondary">
            {t('users.profile.ratings.noHistory')}
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gap: 2.5,
              alignItems: 'center',
              '@container (min-width: 1160px)': {
                gridTemplateColumns: 'minmax(340px,1fr) minmax(0,2.35fr)',
                gap: 4,
              },
            }}
          >
            <Box
              component="dl"
              sx={{
                display: 'grid',
                m: 0,
                gridTemplateColumns:
                  'minmax(max-content,1fr) minmax(max-content,1.35fr) minmax(max-content,1fr)',
                gap: { xs: 1, sm: 2 },
                '@container (max-width: 340px)': {
                  gridTemplateColumns: 'repeat(3,auto)',
                  justifyContent: 'space-between',
                },
                '@container (min-width: 1160px)': { pr: 3, borderRight: 1, borderColor: 'divider' },
              }}
            >
              <RatingMetric
                label={t('users.profile.ratings.solved')}
                color="primary.main"
                value={count.format(data.solved)}
              />
              <RatingMetric
                label={t('users.profile.ratings.rating')}
                value={count.format(data.rating)}
              />
              <RatingMetric
                label={t('users.profile.ratings.rank')}
                value={
                  <RatingRank to={resources.ProblemsRating} rank={data.rank} withLabel={false} />
                }
              />
            </Box>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                display: 'grid',
                listStyle: 'none',
                gap: 1.25,
                '@container (min-width: 720px)': {
                  gridTemplateColumns: 'repeat(7, minmax(0,1fr))',
                  columnGap: 2,
                },
              }}
            >
              {difficultyOptions.map(({ key, label }) => {
                const solved = data.difficulties[key];
                const total = data.difficulties[totals[key]];
                const color = difficultyColorByKey[key];
                return (
                  <Box
                    component="li"
                    key={key}
                    sx={{
                      minWidth: 0,
                      display: 'grid',
                      alignItems: 'center',
                      gridTemplateColumns: 'minmax(0,1fr) minmax(28px,1fr) 82px',
                      gap: 1,
                      '@container (min-width: 720px)': {
                        gridTemplateColumns: 'minmax(0,1fr)',
                        gridTemplateRows: '1fr auto auto',
                        gap: 0.75,
                      },
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ overflowWrap: 'anywhere', alignSelf: 'start' }}
                    >
                      {t(label)}
                    </Typography>
                    {total > 0 ? (
                      <LinearProgress
                        variant="determinate"
                        value={percentage(solved, total)}
                        aria-label={t(label)}
                        aria-valuetext={count.format(solved) + ' / ' + count.format(total)}
                        color={color}
                        sx={{
                          height: 4,
                          borderRadius: 0,
                          bgcolor: 'action.selected',
                          '@container (min-width: 720px)': { gridRow: 3 },
                        }}
                      />
                    ) : (
                      <Box />
                    )}
                    <Stack
                      direction="row"
                      gap={0.5}
                      alignItems="baseline"
                      justifyContent="flex-end"
                      sx={{
                        whiteSpace: 'nowrap',
                        '@container (min-width: 720px)': { justifyContent: 'flex-start' },
                      }}
                    >
                      <Typography
                        variant="metric"
                        color={color + '.main'}
                        sx={(theme) => ({
                          fontSize: 19,
                          lineHeight: 1.15,
                          ...theme.applyStyles('light', { color: color + '.dark' }),
                        })}
                      >
                        {count.format(solved)}
                      </Typography>
                      {total > 0 && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          / {count.format(total)}
                        </Typography>
                      )}
                    </Stack>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};
export default ProfileProblemRating;
