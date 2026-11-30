import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Card, Grid, Skeleton, Stack } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useStudyPlansPage } from 'modules/problems/application/hooks/useStudyPlansPage';
import StudyPlanCard from 'modules/problems/ui/shared/components/StudyPlanCard.tsx';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader.tsx';

const StudyPlansPage = () => {
  const { studyPlans, isLoading, error, retry } = useStudyPlansPage();

  const { t } = useTranslation();

  return (
    <FramedPage>
      <PageHeader title={t('problems.studyPlans.pageTitle')} backTo={resources.Problems} />

      <Box sx={{ px: 'var(--kep-content-inset)', py: { xs: 2, md: 3 } }}>
        <Stack spacing={3}>
          {error && (
            <Alert
              severity="error"
              action={<Button onClick={() => void retry()}>{t('common.retry')}</Button>}
            >
              {t('problems.studyPlans.loadError')}
            </Alert>
          )}
          {!error && !isLoading && !studyPlans?.length && (
            <Alert severity="info">{t('problems.studyPlans.empty')}</Alert>
          )}
          <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Grid key={`study-plan-skeleton-${index}`} size={{ xs: 12, md: 6, xl: 4 }}>
                    <Card variant="section" aria-busy sx={{ border: 1, borderColor: 'divider' }}>
                      <Stack direction="row" alignItems="center" gap={2} sx={{ p: 2.5 }}>
                        <Box flex={1}>
                          <Skeleton width="72%" height={28} />
                          <Skeleton width="92%" />
                        </Box>
                        <Skeleton variant="rectangular" width={48} height={48} />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        sx={{ px: 2.5, py: 1.25, borderTop: 1, borderColor: 'divider' }}
                      >
                        <Skeleton width={96} height={41} />
                        <Skeleton width={78} height={36} />
                      </Stack>
                    </Card>
                  </Grid>
                ))
              : (studyPlans ?? []).map((studyPlan) => (
                  <Grid key={studyPlan.id} size={{ xs: 12, md: 6, xl: 4 }}>
                    <StudyPlanCard studyPlan={studyPlan} />
                  </Grid>
                ))}
          </Grid>
        </Stack>
      </Box>
    </FramedPage>
  );
};

export default StudyPlansPage;
