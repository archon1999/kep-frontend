import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { getRankColor } from 'app/theme/colors/medals';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import {
  useChallengeRatingChanges,
  useChallengeUserRating,
} from 'modules/challenges/application/queries';
import ChallengeRatingChangesChart from 'modules/challenges/ui/shared/components/ChallengeRatingChangesChart';
import { useContestRatingChanges } from 'modules/contests/application/queries';
import type { ContestRatingChange } from 'modules/contests/domain/entities/contest-user-statistics.entity';
import ContestRatingChangesChart from 'modules/contests/ui/shared/components/ContestRatingChangesChart';
import ProjectsUserRatingSection from 'modules/projects/ui/shared/components/ProjectsUserRatingSection';
import type { useUserRatings } from 'modules/users/application/queries';
import ChallengesRatingChip from 'shared/components/rating/ChallengesRatingChip';
import ContestsRatingChip from 'shared/components/rating/ContestsRatingChip';
import { getChallengesRatingLevelByRating } from 'shared/components/rating/challengesRating';
import { getContestsRatingLevelByRating } from 'shared/components/rating/contestsRating';
import SectionHeader from 'shared/components/sections/common/SectionHeader';
import { kepIcons } from 'shared/config/icons';
import { decodeHtmlEntities } from 'shared/lib/html';
import { createNumberFormatter, formatInteger } from 'shared/lib/numberFormat';
import { peakRating, ratingValue } from '../profileDisplay';
import ProfileProblemRating from './ProfileProblemRating';
import { RatingMetric, RatingRank, RatingRetry } from './ProfileRatingMetrics';

const outcomes = [
  ['wins', 'success.main'],
  ['draws', 'text.secondary'],
  ['losses', 'error.main'],
] as const;

const ChallengeOutcomes = ({ query }: { query: ReturnType<typeof useChallengeUserRating> }) => {
  const { t, i18n } = useTranslation();
  const { data, isLoading, error, mutate } = query;
  if (isLoading) return <Skeleton height={48} />;
  if (error) return <RatingRetry retry={() => void mutate()} />;
  if (!data || !outcomes.some(([key]) => data[key] > 0)) return null;
  return (
    <Box>
      <Box
        component="dl"
        sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 1 }}
      >
        {outcomes.map(([key, color]) => (
          <Box key={key}>
            <Typography
              variant="caption"
              component="dt"
              color="text.secondary"
              sx={{ overflowWrap: 'anywhere' }}
            >
              {t('users.profile.ratings.' + key)}
            </Typography>
            <Typography
              component="dd"
              variant="metric"
              color={color}
              sx={{ m: 0, mt: 0.25, fontSize: 21, lineHeight: 1.25 }}
            >
              {formatInteger(data[key], i18n.language)}
            </Typography>
          </Box>
        ))}
      </Box>
      <Stack direction="row" aria-hidden="true" gap={0.5} sx={{ mt: 1 }}>
        {outcomes.map(
          ([key, color]) =>
            data[key] > 0 && (
              <Box key={key} sx={{ height: 4, flexGrow: data[key], bgcolor: color }} />
            ),
        )}
      </Stack>
    </Box>
  );
};

const LatestContest = ({ history }: { history: ContestRatingChange[] }) => {
  const { t, i18n } = useTranslation();
  const item = history.reduce<ContestRatingChange | undefined>(
    (latest, change) =>
      change.contestStartDate &&
      change.contestTitle &&
      (!latest?.contestStartDate || latest.contestStartDate <= change.contestStartDate)
        ? change
        : latest,
    undefined,
  );
  if (!item?.contestTitle) return null;
  const title = decodeHtmlEntities(item.contestTitle);
  const delta = ratingValue(item.delta);
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        m: 0,
        gridTemplateColumns: 'minmax(0,1fr) auto auto',
        columnGap: { xs: 1.5, sm: 3 },
        rowGap: 0.25,
        alignItems: 'baseline',
        '& > div': { display: 'grid', gridRow: 'span 2', gridTemplateRows: 'subgrid' },
        '& dd': { m: 0 },
      }}
    >
      <Box>
        <Typography component="dt" variant="caption" color="text.secondary">
          {t('users.profile.ratings.latestContest')}
        </Typography>
        <Typography
          component="dd"
          variant="body2"
          fontWeight={600}
          sx={{ overflowWrap: 'anywhere' }}
        >
          {item.contestId ? (
            <Link
              component={RouterLink}
              to={getResourceById(resources.Contest, item.contestId)}
              underline="hover"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </Typography>
      </Box>
      {item.rank != null && item.rank > 0 && (
        <Box>
          <Typography component="dt" variant="caption" color="text.secondary">
            {t('users.profile.ratings.rank')}
          </Typography>
          <Typography
            component="dd"
            variant="metric"
            color={getRankColor(item.rank, 'text.primary')}
            sx={{ fontSize: 21, lineHeight: 1.25 }}
          >
            #{formatInteger(item.rank, i18n.language)}
          </Typography>
        </Box>
      )}
      {delta !== undefined && (
        <Box>
          <Typography component="dt" variant="caption" color="text.secondary">
            {t('users.profile.ratings.change')}
          </Typography>
          <Typography
            component="dd"
            variant="metric"
            color={delta > 0 ? 'success.main' : delta < 0 ? 'error.main' : 'text.secondary'}
            sx={{ fontSize: 21, lineHeight: 1.25 }}
          >
            {delta > 0 ? '+' : delta === 0 ? '±' : ''}
            {delta}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

const RatingSection = ({
  kind,
  rank,
  current,
  peak,
  title,
  loading,
  historyLoading,
  historyError,
  retryHistory,
  children,
  footer,
}: {
  kind: 'contests' | 'challenges';
  rank?: number;
  current?: number;
  peak?: number;
  title?: string;
  loading: boolean;
  historyLoading: boolean;
  historyError: boolean;
  retryHistory: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) => {
  const { t, i18n } = useTranslation();
  const number = createNumberFormatter(
    { useGrouping: false, maximumFractionDigits: 1 },
    i18n.language,
  );
  const contests = kind === 'contests';
  const metric = (key: 'rating' | 'maxRating', value?: number) => {
    const label = key === 'rating' ? title : undefined;
    const badge =
      value !== undefined &&
      (contests ? (
        <ContestsRatingChip
          title={label || getContestsRatingLevelByRating(value)?.title}
          imgSize={23}
        />
      ) : (
        <ChallengesRatingChip title={label || getChallengesRatingLevelByRating(value)?.title} />
      ));
    return (
      <RatingMetric
        label={t('users.profile.ratings.' + key)}
        value={
          value !== undefined ? (
            number.format(value)
          ) : loading || historyLoading ? (
            <Skeleton width={72} />
          ) : (
            '—'
          )
        }
        badge={badge}
      />
    );
  };
  return (
    <Stack component="section" direction="column">
      <SectionHeader
        compact
        icon={kepIcons[kind]}
        title={t(kind + '.title')}
        action={
          <RatingRank
            to={contests ? resources.ContestsRating : resources.ChallengesRating}
            rank={rank}
          />
        }
      />
      <Stack direction="column" gap={2} sx={{ ...contentInsetSx, flex: 1 }}>
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
            m: 0,
            '& > :last-child': { borderLeft: 1, borderColor: 'divider', pl: { xs: 1.5, sm: 3 } },
            '& > :first-child': { pr: 1 },
          }}
        >
          {metric('rating', current)}
          {metric('maxRating', peak)}
        </Box>
        {historyLoading ? (
          <Skeleton variant="rectangular" height={208} />
        ) : historyError ? (
          <RatingRetry retry={retryHistory} />
        ) : (
          children || (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ my: 'auto', py: 2, textAlign: 'center' }}
            >
              {t('users.profile.ratings.noHistory')}
            </Typography>
          )
        )}
        {footer && (
          <Box
            sx={{
              mt: 'auto',
              '&:not(:empty)': { pt: 1.75, borderTop: 1, borderColor: 'divider', minHeight: 76 },
              '&:empty': { display: 'none' },
            }}
          >
            {footer}
          </Box>
        )}
      </Stack>
    </Stack>
  );
};

const UserProfileRatingsTab = ({
  username,
  ratings,
}: {
  username: string;
  ratings: ReturnType<typeof useUserRatings>;
}) => {
  const outcomesQuery = useChallengeUserRating(username);
  const contests = useContestRatingChanges(username);
  const challenges = useChallengeRatingChanges(username);
  const contest = ratings.data?.contestsRating;
  const challenge = ratings.data?.challengesRating;
  const currentContest = ratingValue(contest?.value);
  const currentChallenge = ratingValue(challenge?.value ?? outcomesQuery.data?.rating);
  return (
    <Box>
      <ProfileProblemRating username={username} />
      {ratings.error && (
        <Box sx={contentInsetSx}>
          <RatingRetry retry={() => void ratings.mutate()} />
        </Box>
      )}
      <Box
        sx={{
          ...contentGridSx,
          gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'repeat(2,minmax(0,1fr))' },
        }}
      >
        <RatingSection
          kind="contests"
          rank={contest?.rank}
          current={currentContest}
          title={contest?.title}
          peak={peakRating(
            contest?.maxValue,
            currentContest,
            contests.data?.map((change) => change.newRating),
          )}
          loading={ratings.isLoading}
          historyLoading={contests.isLoading}
          historyError={Boolean(contests.error)}
          retryHistory={() => void contests.mutate()}
          footer={contests.data?.length ? <LatestContest history={contests.data} /> : null}
        >
          {contests.data?.length ? (
            <ContestRatingChangesChart username={username} history={contests.data} height={232} />
          ) : null}
        </RatingSection>
        <RatingSection
          kind="challenges"
          rank={challenge?.rank}
          current={currentChallenge}
          title={challenge?.title || outcomesQuery.data?.rankTitle}
          peak={peakRating(
            challenge?.maxValue,
            currentChallenge,
            challenges.data?.map((change) => change.value),
          )}
          loading={ratings.isLoading}
          historyLoading={challenges.isLoading}
          historyError={Boolean(challenges.error)}
          retryHistory={() => void challenges.mutate()}
          footer={<ChallengeOutcomes query={outcomesQuery} />}
        >
          {challenges.data?.length ? (
            <ChallengeRatingChangesChart
              history={challenges.data}
              height={208}
              monochrome
              rankBandOpacity={0.12}
              markerSize={challenges.data.length > 60 ? 0 : 5}
              lineWidth={2}
              smooth={false}
              tooltipTrigger="axis"
            />
          ) : null}
        </RatingSection>
      </Box>
      <ProjectsUserRatingSection username={username} />
    </Box>
  );
};
export default UserProfileRatingsTab;
