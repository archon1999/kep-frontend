import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Container, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { useContest } from 'modules/contests/application/queries';
import { Page404 } from 'modules/errors/ui/pages';
import PageLoader from 'shared/components/loading/PageLoader';
import { isNotFoundError } from 'shared/lib/detailRouteNotFound';
import ContestPageHeader from './ContestPageHeader';
import ContestPageLayout from './ContestPageLayout';

const ContestProblemsAccess = ({ children }: PropsWithChildren) => {
  const { id, symbol } = useParams<{ id: string; symbol: string }>();
  const { t } = useTranslation();
  const contestId = id && /^\d+$/.test(id) ? Number(id) : id;
  const { data: contest, isLoading, error } = useContest(contestId);

  if (isLoading) return <PageLoader />;
  if (isNotFoundError(error)) return <Page404 />;
  if (contest?.canViewProblems) return children;

  const notice = contest ? t('contests.access.problemsRestricted') : t('contests.detail.loadError');
  const alert = <Alert severity={contest ? 'info' : 'error'}>{notice}</Alert>;
  if (symbol) {
    return (
      <Container
        maxWidth="sm"
        sx={{ display: 'grid', alignContent: 'center', minHeight: '100dvh' }}
      >
        <Stack component="main" spacing={2} sx={{ py: 3 }}>
          {contest && (
            <Typography variant="h4" component="h1">
              {contest.title}
            </Typography>
          )}
          {alert}
          {contestId && (
            <Button
              component={Link}
              to={getResourceById(resources.Contest, contestId)}
              sx={{ alignSelf: 'start' }}
            >
              {t('contests.tabs.overview')}
            </Button>
          )}
        </Stack>
      </Container>
    );
  }

  return (
    <ContestPageLayout
      header={
        <ContestPageHeader
          title={contest?.title ?? t('contests.title')}
          contest={contest}
          hideTabs={!contest}
        />
      }
    >
      {alert}
    </ContestPageLayout>
  );
};

export default ContestProblemsAccess;
