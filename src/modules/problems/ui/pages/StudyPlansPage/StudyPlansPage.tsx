import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Grid, Skeleton, Stack } from '@mui/material';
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

      <Box sx={{ px: 'var(--kep-content-inset)', py: { xs: 0.5, md: 1.25 } }}>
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
          <Grid container columnSpacing={{ xs: 0, md: 4, xl: 5 }} rowSpacing={0}>
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Grid key={`study-plan-skeleton-${index}`} size={{ xs: 12, md: 6, xl: 4 }}>
                    <Stack gap={1} sx={{ py: 3, borderBottom: 1, borderColor: 'divider' }}>
                      <Skeleton variant="text" width="55%" height={28} />
                      <Skeleton variant="text" width="80%" />
                      <Skeleton variant="text" width="35%" />
                    </Stack>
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
