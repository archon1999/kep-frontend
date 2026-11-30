import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import { contentInsetSx } from 'app/theme/styles/content';
import { useStudyPlans } from 'modules/problems/application/queries';
import StudyPlanCard from 'modules/problems/ui/shared/components/StudyPlanCard';

const StudyPlanCatalogLinks = ({ planId }: { planId: number }) => {
  const { t } = useTranslation();
  const { data: plans = [] } = useStudyPlans();
  const index = plans.findIndex((plan) => plan.id === planId);
  if (index < 0 || plans.length < 2) return null;
  const neighbors = plans.filter((_, position) => Math.abs(position - index) === 1);

  return (
    <Box component="section" aria-labelledby="other-study-plans" sx={contentInsetSx}>
      <Typography component="h2" id="other-study-plans" variant="subtitle1" mb={1.5}>
        {t('problems.studyPlans.otherPlans')}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {neighbors.map((plan) => (
          <StudyPlanCard key={plan.id} studyPlan={plan} variant="compact" />
        ))}
      </Box>
    </Box>
  );
};

export default StudyPlanCatalogLinks;
