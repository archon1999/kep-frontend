import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { resources } from 'app/routes/resources';
import { detailTitleColor } from 'app/theme/styles/pageHeader';
import type {
  StudyPlanDayProblem,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import StudyPlanCounts from 'modules/problems/ui/shared/components/StudyPlanCounts';
import StudyPlanEmblem from 'modules/problems/ui/shared/components/StudyPlanEmblem';
import StudyPlanPurchaseButton from 'modules/problems/ui/shared/components/StudyPlanPurchaseButton';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import MixedText from 'shared/components/common/MixedText';
import { PageHeroPattern } from 'shared/components/sections/common/PageHeader';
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
        '--study-emblem-size': { xs: '50px', sm: '66px', lg: '82px' },
        '& .kep-page-hero-pattern': { opacity: 0.32, zIndex: -1, pointerEvents: 'none' },
      }}
    >
      <PageHeroPattern />
      <Button
        component={RouterLink}
        to={resources.StudyPlans}
        variant="text"
        size="small"
        startIcon={<IconifyIcon icon="mdi:arrow-left" aria-hidden />}
        sx={{
          color: 'text.secondary',
          minHeight: 32,
          px: 0.5,
          ml: -0.5,
          '&:hover': { color: 'primary.main' },
        }}
      >
        {t('problems.studyPlans.backToPlans')}
      </Button>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(255px, 30%)' },
          alignItems: 'center',
          columnGap: { md: 4, lg: 6 },
          rowGap: 1.5,
          mt: { xs: 1, md: 1.75 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" gap={{ xs: 1.5, md: 2.25 }} alignItems="center">
            {iconSrc && <StudyPlanEmblem src={iconSrc} />}
            <Typography
              component="h1"
              id="study-plan-heading"
              sx={{
                ...detailTitleColor,
                minWidth: 0,
                fontSize: 'clamp(1.6rem, 3.1vw, 2.85rem)',
                fontFamily: 'var(--kep-reading-font)',
                fontWeight: 500,
                lineHeight: 1.08,
                letterSpacing: '-.035em',
                overflowWrap: 'anywhere',
              }}
            >
              <MixedText>{plan.title}</MixedText>
            </Typography>
          </Stack>
          <Stack
            direction="row"
            gap={0.75}
            alignItems="center"
            flexWrap="wrap"
            mt={{ xs: 1, md: 1.75 }}
          >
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
