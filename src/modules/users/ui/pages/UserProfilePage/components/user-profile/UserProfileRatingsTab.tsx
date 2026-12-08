import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useParams } from 'react-router';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { getResourceByUsername, resources } from 'app/routes/resources';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import {
  useChallengeRatingChanges,
  useChallengeUserRating,
} from 'modules/challenges/application/queries';
import ChallengeRatingChangesChart from 'modules/challenges/ui/shared/components/ChallengeRatingChangesChart';
import { useContestRatingChanges } from 'modules/contests/application/queries';
import ContestRatingChangesChart from 'modules/contests/ui/shared/components/ContestRatingChangesChart';
import { useUserProblemsRating } from 'modules/problems/application/queries';
import { difficultyColorByKey, difficultyOptions } from 'modules/problems/config/difficulty';
import ProjectsUserRatingSection from 'modules/projects/ui/shared/components/ProjectsUserRatingSection';
import { useUserRatings } from 'modules/users/application/queries';
import ChallengesRatingChip from 'shared/components/rating/ChallengesRatingChip';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import { getChallengesRatingLevelByRating } from 'shared/components/rating/challengesRating';
import { getContestsRatingLevelByRating } from 'shared/components/rating/contestsRating';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { createNumberFormatter } from 'shared/lib/numberFormat';

const ratingSummarySx = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  mb: 2,
  border: 1,
  borderColor: 'divider',
  borderRadius: 2,
  overflow: 'hidden',
  '& > dl': { p: { xs: 1, sm: 1.75 } },
  '& > dl + dl': { borderLeft: 1, borderColor: 'divider', bgcolor: 'background.elevation1' },
  '& .MuiChip-root .MuiChip-label': { px: 0 },
} as const;

const challengeOutcomes = [
  ['wins', 'success.main'],
  ['draws', 'text.secondary'],
  ['losses', 'error.main'],
] as const;

const RatingMetric = ({
  label,
  value,
  badge,
}: {
  label: string;
  value: string | number;
  badge?: ReactNode;
}) => (
  <Stack component="dl" justifyContent="space-between" gap={0.75} sx={{ m: 0, minWidth: 0 }}>
    <Typography component="dt" variant="body2" fontWeight={600} color="text.secondary">
      {label}
    </Typography>
    <Stack
      component="dd"
      direction="row"
      gap={{ xs: 0.5, sm: 0.75 }}
      alignItems="center"
      flexWrap="wrap"
      sx={{ m: 0 }}
    >
      <Typography
        component="span"
        color="text.primary"
        sx={{
          fontSize: { xs: '1.375rem', sm: '1.75rem' },
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: '-.025em',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </Typography>
      {badge}
    </Stack>
  </Stack>
);

const UserProfileRatingsTab = () => {
  const { t, i18n } = useTranslation();
  const ratingNumber = createNumberFormatter(
    { maximumFractionDigits: 1, useGrouping: false },
    i18n.language,
  );
  const countNumber = createNumberFormatter({ maximumFractionDigits: 0 }, i18n.language);
  const { username = '' } = useParams();
  const ratingsQuery = useUserRatings(username);
  const problemsQuery = useUserProblemsRating(username);
  const challengesQuery = useChallengeUserRating(username);
  const contest = ratingsQuery.data?.contestsRating;
  const challenge = ratingsQuery.data?.challengesRating;
  const { data: contestChanges } = useContestRatingChanges(
    contest && contest.maxValue == null ? username : undefined,
  );
  const { data: challengeChanges } = useChallengeRatingChanges(
    challenge && challenge.maxValue == null ? username : undefined,
  );
  const problems = problemsQuery.data;
  const challenges = challengesQuery.data;
  const contestRating = Number(contest?.value ?? 0);
  const challengeRating = Number(challenge?.value ?? challenges?.rating ?? 0);
  const contestMax = Number(
    contest?.maxValue ??
      (contestChanges ?? []).reduce(
        (peak, item) => Math.max(peak, Number(item.newRating ?? 0)),
        contestRating,
      ),
  );
  const challengeMax = Number(
    challenge?.maxValue ??
      (challengeChanges ?? []).reduce((peak, item) => Math.max(peak, item.value), challengeRating),
  );
  const queries = [ratingsQuery, problemsQuery, challengesQuery];
  if (queries.some((query) => query.isLoading))
    return (
      <Box sx={contentInsetSx}>
        <Skeleton height={140} />
        <Skeleton variant="rectangular" height={300} />
      </Box>
    );
  if (queries.some((query) => query.error))
    return (
      <Box sx={contentInsetSx}>
        <Alert
          severity="error"
          action={
            <Button onClick={() => queries.forEach((query) => void query.mutate())}>
              {t('common.retry')}
            </Button>
          }
        >
          {t('common.loadFailed')}
        </Alert>
      </Box>
    );

  return (
    <Box>
      <SectionHeader
        title={t('problems.title')}
        action={
          <Button
            component={RouterLink}
            to={getResourceByUsername(resources.AttemptsByUser, username)}
            variant="outlined"
          >
            {t('problems.attempts.title')}
          </Button>
        }
      />
      <Box
        sx={{
          ...contentInsetSx,
          display: 'flex',
          flexWrap: 'wrap',
          gap: { xs: 3, md: 6 },
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <RatingMetric label={t('users.profile.ratings.solved')} value={problems?.solved ?? 0} />
        <RatingMetric label={t('users.profile.ratings.rating')} value={problems?.rating ?? 0} />
        <Box
          sx={{
            flex: '1 1 320px',
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(3, minmax(0, 1fr))',
              sm: `repeat(${difficultyOptions.length}, minmax(0, 1fr))`,
            },
            gap: 2,
          }}
        >
          {difficultyOptions.map((option) => (
            <Box key={option.key}>
              <Typography variant="caption" color="text.secondary">
                {t(`problems.difficulty.${option.key}`)}
              </Typography>
              <Typography
                variant="metric"
                component="div"
                sx={{ fontSize: 22, mt: 1 }}
                color={`${difficultyColorByKey[option.key]}.main`}
              >
                {problems?.difficulties?.[option.key] ?? 0}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
      <Box
        sx={{
          ...contentGridSx,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        <Box>
          <SectionHeader title={t('contests.title')} />
          <Box sx={contentInsetSx}>
            <Box sx={ratingSummarySx}>
              <RatingMetric
                label={t('users.profile.ratings.rating')}
                value={ratingNumber.format(contestRating)}
                badge={<ContestsRatingChip title={contest?.title} imgSize={24} />}
              />
              <RatingMetric
                label={t('users.profile.ratings.maxRating')}
                value={ratingNumber.format(contestMax)}
                badge={
                  <ContestsRatingChip
                    title={getContestsRatingLevelByRating(contestMax)?.title}
                    imgSize={24}
                  />
                }
              />
            </Box>
            <ContestRatingChangesChart username={username} height={300} />
          </Box>
        </Box>
        <Box>
          <SectionHeader title={t('challenges.title')} />
          <Box sx={contentInsetSx}>
            <Box sx={ratingSummarySx}>
              <RatingMetric
                label={t('users.profile.ratings.rating')}
                value={ratingNumber.format(challengeRating)}
                badge={<ChallengesRatingChip title={challenge?.title || challenges?.rankTitle} />}
              />
              <RatingMetric
                label={t('users.profile.ratings.maxRating')}
                value={ratingNumber.format(challengeMax)}
                badge={
                  <ChallengesRatingChip
                    title={getChallengesRatingLevelByRating(challengeMax)?.title}
                  />
                }
              />
            </Box>
            <ChallengeRatingChangesChart username={username} height={300} />
            <Box
              component="dl"
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(min-content, 1fr))',
                m: 0,
                mt: 2,
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              {challengeOutcomes.map(([key, color]) => (
                <Stack
                  key={key}
                  gap={0.5}
                  justifyContent="space-between"
                  sx={{
                    px: { xs: 0.75, sm: 1.5 },
                    py: 1.25,
                    '& + &': { borderLeft: 1, borderColor: 'divider' },
                  }}
                >
                  <Typography
                    component="dt"
                    variant="caption"
                    color="text.secondary"
                    fontWeight={600}
                  >
                    {t(`users.profile.ratings.${key}`)}
                  </Typography>
                  <Typography
                    component="dd"
                    variant="h6"
                    fontWeight={700}
                    color={color}
                    sx={{ m: 0, fontVariantNumeric: 'tabular-nums' }}
                  >
                    {countNumber.format(challenges?.[key] ?? 0)}
                  </Typography>
                </Stack>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
      <ProjectsUserRatingSection username={username} />
    </Box>
  );
};

export default UserProfileRatingsTab;
