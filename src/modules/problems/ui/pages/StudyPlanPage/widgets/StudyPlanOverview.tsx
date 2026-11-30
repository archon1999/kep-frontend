import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import type {
  StudyPlanDayProblem,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import StudyPlanCounts from 'modules/problems/ui/shared/components/StudyPlanCounts';
import StudyPlanPurchaseButton from 'modules/problems/ui/shared/components/StudyPlanPurchaseButton';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import { PageHeroPattern } from 'shared/components/sections/common/PageHeader';
import StudyPlanHeading from './StudyPlanHeading';
import StudyPlanProgress from './StudyPlanProgress';

const StudyPlanOverview = ({
  plan,
  nextProblem,
}: {
  plan: StudyPlanDetail;
  nextProblem?: StudyPlanDayProblem;
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const { iconSrc } = getStudyPlanBranding(plan);
  const descriptionId = useId();
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const canFoldDescription = Boolean(plan.isPurchased && compact);
  const description = (plan.description || plan.descriptionShort) && (
    <Box
      sx={{
        maxWidth: '68ch',
        color: 'text.secondary',
        overflowX: 'auto',
        overflowWrap: 'anywhere',
        '& p': { my: 0 },
        '& img': { maxWidth: '100%', height: 'auto' },
      }}
    >
      {plan.description ? (
        <MathJaxView rawHtml={plan.description} />
      ) : (
        <Typography variant="body2">{plan.descriptionShort}</Typography>
      )}
    </Box>
  );

  return (
    <Box
      component="header"
      aria-labelledby="study-plan-heading"
      sx={{
        position: 'relative',
        isolation: 'isolate',
        borderBottom: 1,
        borderColor: 'divider',
        px: 'var(--kep-content-inset)',
        py: { xs: 1.75, md: 3 },
        '& .kep-page-hero-pattern': { opacity: 0.32, zIndex: -1, pointerEvents: 'none' },
      }}
    >
      <PageHeroPattern />
      <StudyPlanHeading id="study-plan-heading" title={plan.title} iconSrc={iconSrc} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(255px, 30%)' },
          alignItems: 'start',
          columnGap: { md: 4, lg: 6 },
          rowGap: 1.5,
          mt: { xs: 1, md: 1.75 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
            <StudyPlanCounts
              daysCount={plan.daysCount ?? plan.days.length}
              problemsCount={plan.problemsCount}
            />
            {description && canFoldDescription && (
              <Button
                variant="text"
                size="small"
                aria-controls={descriptionId}
                aria-expanded={descriptionOpen}
                onClick={() => setDescriptionOpen(!descriptionOpen)}
                endIcon={
                  <IconifyIcon
                    icon={descriptionOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'}
                    aria-hidden
                  />
                }
                sx={{
                  color: 'text.secondary',
                  typography: 'caption',
                  px: 0.5,
                  minHeight: 36,
                  ml: 'auto',
                }}
              >
                {t('problems.studyPlans.aboutPlan')}
              </Button>
            )}
          </Stack>
          {description && (
            <Box id={descriptionId} hidden={canFoldDescription && !descriptionOpen} mt={1.25}>
              {description}
            </Box>
          )}
        </Box>
        <Box
          sx={{
            minWidth: 0,
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            p: { xs: 1.5, md: 2 },
            boxShadow: 'inset 2px 0 color-mix(in srgb, var(--kep-logo-ice) 55%, var(--kep-line))',
          }}
        >
          {plan.isPurchased ? (
            <StudyPlanProgress plan={plan} nextProblem={nextProblem} />
          ) : (
            <Stack gap={1.25} alignItems="flex-start">
              <Stack direction="row" gap={1} alignItems="center">
                <IconifyIcon
                  icon="mdi:lock-outline"
                  aria-hidden
                  sx={{ fontSize: 17, color: 'text.secondary' }}
                />
                <Typography variant="label">{t('problems.studyPlans.priceLabel')}</Typography>
                <KepcoinValue value={plan.kepcoinValue} iconSize={18} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {t('problems.studyPlans.lockedDescription')}
              </Typography>
              <StudyPlanPurchaseButton plan={plan} />
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default StudyPlanOverview;
