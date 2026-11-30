import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { contentHeadingSx, interactiveContentSx } from 'app/theme/styles/content';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding';
import KepcoinValue from 'shared/components/common/KepcoinValue';
import MixedText from 'shared/components/common/MixedText';
import StudyPlanCardMetrics from './StudyPlanCardMetrics';
import StudyPlanLogo from './StudyPlanLogo';
import StudyPlanPreviewDialog from './StudyPlanPreviewDialog';

type StudyPlanCardProps = {
  studyPlan: StudyPlanListItem;
  variant?: 'default' | 'compact' | 'sidebar';
};

const StudyPlanCard = ({ studyPlan, variant = 'default' }: StudyPlanCardProps) => {
  const { t } = useTranslation();
  const [previewOpen, setPreviewOpen] = useState(false);
  const { id, title, isPurchased, solvedCount, problemsCount, progressPercent } = studyPlan;
  const { iconSrc } = getStudyPlanBranding(studyPlan);
  const sidebar = variant === 'sidebar';
  const compact = variant === 'compact';
  const hasStarted =
    solvedCount != null && problemsCount != null
      ? solvedCount > 0 && solvedCount < problemsCount
      : (progressPercent ?? 0) > 0 && (progressPercent ?? 0) < 100;
  const action = isPurchased
    ? t(hasStarted ? 'problems.studyPlans.resumePlan' : 'problems.studyPlans.viewPlan')
    : t('problems.studyPlans.preview');
  const paddingX = sidebar ? 'var(--kep-content-inset)' : { xs: 2, sm: compact ? 2 : 2.5 };
  const name = <MixedText>{title}</MixedText>;
  const arrow = <span aria-hidden="true">→</span>;

  return (
    <>
      <Card
        variant="section"
        component="article"
        sx={{
          ...interactiveContentSx,
          position: 'relative',
          isolation: 'isolate',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: sidebar ? 208 : undefined,
          border: sidebar ? 0 : 1,
          borderColor: 'divider',
          bgcolor: sidebar ? 'transparent' : 'background.paper',
          '&:hover .study-plan-name, &:focus-within .study-plan-name': { color: 'primary.main' },
          '& .study-plan-name': {
            display: 'inline',
            p: 0,
            border: 0,
            bgcolor: 'transparent',
            color: 'inherit',
            font: 'inherit',
            textAlign: 'start',
            textDecoration: 'none',
            cursor: 'pointer',
            '&::after': { content: '""', position: 'absolute', inset: 0, zIndex: 1 },
            '&:focus-visible': { outline: 'none' },
            '&:focus-visible::after': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: -2,
            },
          },
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: iconSrc ? 'minmax(0, 1fr) auto' : 'minmax(0, 1fr)',
            alignItems: 'start',
            gap: { xs: 1.5, sm: 2.5 },
            px: paddingX,
            py: compact ? 1.75 : { xs: 2.25, md: 2.75 },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component={variant === 'default' ? 'h2' : 'h3'}
              sx={{
                ...contentHeadingSx,
                fontFamily: 'var(--kep-reading-font)',
                fontSize: compact ? '1.15rem' : { xs: '1.25rem', md: '1.45rem' },
                lineHeight: 1.25,
                fontWeight: 550,
              }}
            >
              {sidebar && !isPurchased ? (
                <Box
                  component="button"
                  type="button"
                  aria-label={t('problems.studyPlans.previewPlan', {
                    title,
                    interpolation: { escapeValue: false },
                  })}
                  className="study-plan-name"
                  onClick={() => setPreviewOpen(true)}
                >
                  {name}
                </Box>
              ) : (
                <Box
                  component={RouterLink}
                  to={getResourceById(resources.StudyPlan, id)}
                  className="study-plan-name"
                >
                  {name}
                </Box>
              )}
            </Typography>
            {variant === 'default' && studyPlan.descriptionShort && (
              <Typography
                variant="body2"
                color="text.secondary"
                mt={0.8}
                sx={{ overflowWrap: 'anywhere' }}
              >
                {studyPlan.descriptionShort}
              </Typography>
            )}
          </Box>
          {iconSrc && (
            <StudyPlanLogo
              src={iconSrc}
              sx={{
                alignSelf: 'center',
                width: compact ? 32 : { xs: 40, sm: 52 },
                height: compact ? 32 : { xs: 40, sm: 52 },
                objectFit: 'contain',
              }}
            />
          )}
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
          sx={{
            px: paddingX,
            py: 1.25,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <StudyPlanCardMetrics plan={studyPlan} />
          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.25} ml="auto">
            {!isPurchased && studyPlan.kepcoinValue != null && (
              <KepcoinValue value={studyPlan.kepcoinValue} iconSize={16} textVariant="body2" />
            )}
            {isPurchased || sidebar ? (
              <Typography
                component="span"
                variant="body2"
                aria-hidden="true"
                color="primary.main"
                sx={{ fontWeight: 550 }}
              >
                {action} {arrow}
              </Typography>
            ) : (
              <Button
                size="small"
                variant="text"
                aria-label={t('problems.studyPlans.previewPlan', {
                  title,
                  interpolation: { escapeValue: false },
                })}
                onClick={() => setPreviewOpen(true)}
                endIcon={arrow}
                sx={{ minHeight: 36, px: 0.75, position: 'relative', zIndex: 2 }}
              >
                {action}
              </Button>
            )}
          </Stack>
        </Stack>
      </Card>
      <StudyPlanPreviewDialog
        open={previewOpen}
        studyPlanId={id}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
};

export default StudyPlanCard;
