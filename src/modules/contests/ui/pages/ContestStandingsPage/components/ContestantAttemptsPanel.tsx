import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button } from '@mui/material';
import { getResourceByParams, resources } from 'app/routes/resources';
import { useContestantAttempts } from 'modules/problems/application/queries';
import ProblemsAttemptsTable from 'modules/problems/ui/shared/components/ProblemsAttemptsTable';

interface ContestantAttemptsPanelProps {
  contestId: number | string;
  contestantId: number | string;
  viewer: string;
}

const ContestantAttemptsPanel = ({
  contestId,
  contestantId,
  viewer,
}: ContestantAttemptsPanelProps) => {
  const { t } = useTranslation();
  const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });
  const { data, error, isLoading, mutate } = useContestantAttempts(
    {
      contestId,
      contestantId,
      page: pagination.page + 1,
      pageSize: pagination.pageSize,
    },
    viewer,
  );

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void mutate()}>
            {t('common.retry')}
          </Button>
        }
      >
        {t('contests.detail.dataError')}
      </Alert>
    );
  }

  return (
    <ProblemsAttemptsTable
      surface="section"
      paginationStyle="list"
      attempts={data?.data ?? []}
      total={data?.total ?? 0}
      paginationModel={pagination}
      onPaginationChange={setPagination}
      isLoading={isLoading}
      onRerun={() => void mutate()}
      showContestTimeSubmitted
      disableLockedAttemptDetails
      mobileCards
      getProblemLink={(attempt) =>
        getResourceByParams(resources.ContestProblem, {
          id: contestId,
          symbol: attempt.contestProblemSymbol ?? String(attempt.problemId),
        })
      }
    />
  );
};

export default ContestantAttemptsPanel;
