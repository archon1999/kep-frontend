import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { useProblemsPeriodRating } from 'modules/problems/application/queries';
import type { RatingPeriod } from 'modules/problems/domain/utils/problem-rating';
import {
  RankingFeedback,
  RankingHead,
  RankingPlace,
  RankingUser,
  RankingValue,
  rankingRow,
} from 'modules/problems/ui/shared/components/ProblemRanking';

const columns = 'clamp(42px, 7vw, 80px) minmax(0,1fr) clamp(70px, 45% - 110px, 420px)';

export default function ProblemsRatingPagePeriodRatings({
  period,
  username,
}: {
  period: RatingPeriod;
  username?: string;
}) {
  const { t } = useTranslation();
  const { data, error, isLoading, mutate } = useProblemsPeriodRating(period);
  if (error || isLoading || !data?.length)
    return (
      <RankingFeedback
        loading={isLoading}
        error={error}
        retry={() => void mutate().catch(() => undefined)}
        empty={t('problems.rating.periodEmpty')}
      />
    );
  const best = Math.max(...data.map((row) => row.solved));
  return (
    <Box component="section" aria-label={t('problems.rating.periodTitle')}>
      <RankingHead columns={columns}>
        <Box textAlign="right">{t('problems.rating.columns.rank')}</Box>
        <Box>{t('problems.rating.columns.user')}</Box>
        <Box textAlign="right">{t('problems.rating.columns.solved')}</Box>
      </RankingHead>
      {data.map((row, index) => (
        <Box
          key={row.username}
          component="article"
          data-current={row.username === username}
          sx={{ ...rankingRow, gridTemplateColumns: columns }}
        >
          <Box textAlign="right">
            <RankingPlace rank={index + 1} />
          </Box>
          <Box minWidth={0}>
            <RankingUser
              username={row.username}
              title={row.ratingTitle}
              current={row.username === username}
            />
          </Box>
          <RankingValue value={row.solved} max={best} />
        </Box>
      ))}
    </Box>
  );
}
