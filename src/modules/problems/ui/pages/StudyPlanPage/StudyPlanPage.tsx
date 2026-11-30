import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import { useStudyPlanPage } from 'modules/problems/application/hooks/useStudyPlanPage';
import FramedPage from 'shared/components/sections/common/FramedPage';
import StudyPlanCatalogLinks from './widgets/StudyPlanCatalogLinks';
import StudyPlanHeading from './widgets/StudyPlanHeading';
import StudyPlanOverview from './widgets/StudyPlanOverview';
import StudyPlanSchedule from './widgets/StudyPlanSchedule';

const StudyPlanPage = () => {
  const { t } = useTranslation();
  const { studyPlan, selectedDay, nextProblem, isLoading, retry } = useStudyPlanPage();

  return (
    <FramedPage>
      {studyPlan ? (
        <>
          <StudyPlanOverview key={studyPlan.id} plan={studyPlan} nextProblem={nextProblem} />
          {!studyPlan.isPurchased && <StudyPlanCatalogLinks planId={studyPlan.id} />}
          {studyPlan.isPurchased &&
            (selectedDay ? (
              <StudyPlanSchedule
                plan={studyPlan}
                selectedDay={selectedDay}
                nextProblemId={nextProblem?.id}
              />
            ) : (
              <Box sx={contentInsetSx}>
                <Alert severity="info">{t('problems.studyPlans.noDays')}</Alert>
              </Box>
            ))}
        </>
      ) : (
        <>
          <Box
            component="header"
            aria-labelledby="study-plan-placeholder-heading"
            sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider' }}
          >
            <StudyPlanHeading
              id="study-plan-placeholder-heading"
              title={t('problems.studyPlans.title')}
            />
          </Box>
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
