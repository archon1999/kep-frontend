import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import { resources } from 'app/routes/resources';
import { detailTitleColor } from 'app/theme/styles/pageHeader';
import type {
  StudyPlanDayProblem,
  StudyPlanDetail,
} from 'modules/problems/domain/entities/problem.entity';
import StudyPlanLogo from 'modules/problems/ui/shared/components/StudyPlanLogo';
import StudyPlanPurchaseButton from 'modules/problems/ui/shared/components/StudyPlanPurchaseButton';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import BackToListButton from 'shared/components/sections/common/BackToListButton';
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
  const { iconSrc } = getStudyPlanBranding(plan);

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
        py: { xs: 2.5, md: 3.5 },
        '& .kep-page-hero-pattern': { opacity: 0.32, zIndex: -1, pointerEvents: 'none' },
      }}
    >
      <PageHeroPattern />
      <BackToListButton to={resources.StudyPlans} label={t('problems.studyPlans.backToPlans')} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(240px, 28%)' },
          alignItems: 'center',
          gap: { xs: 2.5, md: 4, lg: 6 },
          mt: { xs: 2, md: 2.5 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" gap={{ xs: 1.5, sm: 2.25 }} alignItems="center">
            {iconSrc && (
              <StudyPlanLogo
                src={iconSrc}
                sx={{ width: { xs: 38, sm: 54 }, objectFit: 'contain' }}
              />
            )}
            <Typography
              component="h1"
              id="study-plan-heading"
              sx={{
                ...detailTitleColor,
                fontSize: 'clamp(1.65rem, 3.1vw, 2.85rem)',
                fontWeight: 550,
                lineHeight: 1.12,
                letterSpacing: '-.035em',
                overflowWrap: 'anywhere',
              }}
            >
              {plan.title}
            </Typography>
          </Stack>
          <Box
            sx={{
              mt: 1.5,
              maxWidth: '72ch',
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
          <Stack direction="row" gap={{ xs: 2, sm: 3 }} flexWrap="wrap" mt={2}>
            <Stack direction="row" gap={0.75} alignItems="center">
              <IconifyIcon
                icon="mdi:calendar-blank-outline"
                aria-hidden
                sx={{ fontSize: 17, color: 'text.secondary' }}
              />
              <Typography variant="body2">
                {t('problems.studyPlans.daysCount', { count: plan.daysCount ?? plan.days.length })}
              </Typography>
            </Stack>
            <Stack direction="row" gap={0.75} alignItems="center">
              <IconifyIcon
                icon="mdi:format-list-checks"
                aria-hidden
                sx={{ fontSize: 18, color: 'text.secondary' }}
              />
              <Typography variant="body2">
                {t('problems.studyPlans.problemsCount', { count: plan.problemsCount ?? 0 })}
              </Typography>
            </Stack>
          </Stack>
        </Box>
        <Box
          sx={{
            minWidth: 0,
            borderTop: { xs: 1, md: 0 },
            borderLeft: { md: 1 },
            borderColor: { xs: 'divider', md: 'divider' },
            pt: { xs: 2, md: 0 },
            pl: { md: 3.5 },
          }}
        >
          {plan.isPurchased ? (
            <StudyPlanProgress plan={plan} nextProblem={nextProblem} />
          ) : (
            <Stack gap={1.5} alignItems="flex-start">
              <Stack direction="row" gap={1} alignItems="center">
                <IconifyIcon
                  icon="mdi:lock-outline"
                  aria-hidden
                  sx={{ fontSize: 18, color: 'text.secondary' }}
                />
                <Typography variant="subtitle2">{t('problems.studyPlans.priceLabel')}</Typography>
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
