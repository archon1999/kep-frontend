import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { useStudyPlanPage } from 'modules/problems/application/hooks/useStudyPlanPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import StudyPlanOverview from './widgets/StudyPlanOverview';
import StudyPlanSchedule from './widgets/StudyPlanSchedule';

const StudyPlanPage = () => {
  const { t } = useTranslation();
  const { studyPlan, selectedDay, nextProblem, isLoading, retry } = useStudyPlanPage();

  return (
    <FramedPage>
      {studyPlan ? (
        <>
          <StudyPlanOverview plan={studyPlan} nextProblem={nextProblem} />
          {studyPlan.isPurchased &&
            (selectedDay ? (
              <StudyPlanSchedule plan={studyPlan} selectedDay={selectedDay} />
            ) : (
              <Box sx={contentInsetSx}>
                <Alert severity="info">{t('problems.studyPlans.noDays')}</Alert>
              </Box>
            ))}
        </>
      ) : (
        <>
          <PageHeader
            variant="detail"
            title={t('problems.studyPlans.title')}
            backTo={resources.StudyPlans}
            backLabel={t('problems.studyPlans.backToPlans')}
          />
          <Box sx={contentInsetSx} aria-busy={isLoading}>
            {isLoading ? (
              <Stack gap={2}>
                <Skeleton variant="text" width="55%" height={54} />
                <Skeleton variant="rectangular" height={180} />
              </Stack>
            ) : (
              <Alert
                severity="error"
                action={<Button onClick={() => void retry()}>{t('common.retry')}</Button>}
              >
                {t('problems.studyPlans.loadError')}
              </Alert>
            )}
          </Box>
        </>
      )}
    </FramedPage>
  );
};

export default StudyPlanPage;
