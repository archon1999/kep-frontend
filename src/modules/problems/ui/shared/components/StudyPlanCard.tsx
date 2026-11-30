import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity.ts';
import StudyPlanCounts from 'modules/problems/ui/shared/components/StudyPlanCounts';
import StudyPlanLogo from 'modules/problems/ui/shared/components/StudyPlanLogo';
import StudyPlanPreviewDialog from 'modules/problems/ui/shared/components/StudyPlanPreviewDialog.tsx';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding.ts';
import KepcoinValue from 'shared/components/common/KepcoinValue.tsx';
import MixedText from 'shared/components/common/MixedText';

type StudyPlanCardProps = {
  studyPlan: StudyPlanListItem;
  highlight?: boolean;
  variant?: 'default' | 'compact' | 'sidebar';
};

const StudyPlanCard = ({ studyPlan, variant = 'default' }: StudyPlanCardProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const isCompact = variant === 'compact';
  const { iconSrc } = getStudyPlanBranding(studyPlan);
  const href = getResourceById(resources.StudyPlan, studyPlan.id);
  const hasSolvedCount = studyPlan.solvedCount != null && (studyPlan.problemsCount ?? 0) > 0;
  const progressPercent = Math.max(0, Math.min(100, Math.round(studyPlan.progressPercent ?? 0)));

  const handleOpen = () => {
    if (studyPlan.isPurchased) {
      navigate(href);
      return;
    }

    setIsPreviewOpen(true);
  };

  if (variant === 'sidebar')
    return (
      <>
        <ButtonBase
          onClick={handleOpen}
          sx={{
            width: '100%',
            height: 208,
            px: 'var(--kep-content-inset)',
            py: 2.5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            textAlign: 'left',
            borderRadius: 0,
            '&:hover h3, &:focus-visible h3': { color: 'primary.main' },
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: -2,
            },
          }}
        >
          <Stack direction="row" gap={2} alignItems="center" sx={{ minHeight: 56 }}>
            <Typography
              component="h3"
              variant="h6"
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: 21,
                fontWeight: 500,
                lineHeight: 1.3,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              <MixedText>{studyPlan.title}</MixedText>
            </Typography>
            {iconSrc && (
              <StudyPlanLogo
                src={iconSrc}
                sx={{
                  width: 40,
                  height: 40,
                  objectFit: 'contain',
                  flexShrink: 0,
                }}
              />
            )}
          </Stack>
          <Stack direction="row" alignItems="center" gap={2.5} sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              <Box
                component="span"
                sx={{ typography: 'metric', fontSize: 17, color: 'text.primary', mr: 0.75 }}
              >
                {studyPlan.daysCount ?? '—'}
              </Box>
              {t('problems.sidebar.days', { count: studyPlan.daysCount ?? 0 })}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              <Box
                component="span"
                sx={{ typography: 'metric', fontSize: 17, color: 'text.primary', mr: 0.75 }}
              >
                {studyPlan.problemsCount ?? '—'}
              </Box>
              {t('problems.sidebar.problems', { count: studyPlan.problemsCount ?? 0 })}
            </Typography>
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            sx={{ mt: 'auto', pt: 1.5, borderTop: 1, borderColor: 'divider' }}
          >
            {studyPlan.isPurchased ? (
              <Typography variant="caption" color="success.main">
                {t('problems.studyPlans.purchased')}
              </Typography>
            ) : studyPlan.kepcoinValue != null ? (
              <KepcoinValue
                value={studyPlan.kepcoinValue}
                textVariant="metric"
                iconSize={20}
                fontWeight={500}
              />
            ) : null}
            <Typography variant="body2" color="primary.main" sx={{ fontSize: 13 }}>
              {t('problems.recommendation.openPlan')} <span aria-hidden="true">↗</span>
            </Typography>
          </Stack>
        </ButtonBase>
        <StudyPlanPreviewDialog
          open={isPreviewOpen}
          studyPlanId={studyPlan.id}
          onClose={() => setIsPreviewOpen(false)}
        />
      </>
    );

  return (
    <>
      <Box
        component="article"
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-start',
          gap: { xs: 1.5, sm: 2 },
          height: '100%',
          boxSizing: 'border-box',
          minWidth: 0,
          py: { xs: 2.25, md: isCompact ? 2 : 3 },
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {iconSrc && (
          <StudyPlanLogo
            src={iconSrc}
            sx={{
              width: { xs: 30, sm: isCompact ? 32 : 38 },
              height: { xs: 30, sm: isCompact ? 32 : 38 },
              objectFit: 'contain',
              flexShrink: 0,
            }}
          />
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component={isCompact ? 'h3' : 'h2'}
            sx={{
              fontFamily: 'var(--kep-reading-font)',
              fontSize: isCompact ? '1.2rem' : 'clamp(1.24rem, 1.75vw, 1.55rem)',
              fontWeight: 550,
              letterSpacing: '-.025em',
              lineHeight: 1.22,
              overflowWrap: 'anywhere',
            }}
          >
            <Box
              component={RouterLink}
              to={href}
              sx={{
                color: 'text.primary',
                textDecoration: 'none',
                '&::after': { content: '""', position: 'absolute', inset: 0 },
                '&:hover, &:focus-visible': {
                  textDecoration: 'underline',
                  textUnderlineOffset: '0.18em',
                },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: 4,
                },
              }}
            >
              <MixedText>{studyPlan.title}</MixedText>
            </Box>
          </Typography>
          {!isCompact && studyPlan.descriptionShort && (
            <Typography
              variant="body2"
              color="text.secondary"
              mt={0.6}
              sx={{ maxWidth: '60ch', overflowWrap: 'anywhere' }}
            >
              {studyPlan.descriptionShort}
            </Typography>
          )}
          <Stack
            direction="row"
            gap={1.25}
            alignItems="center"
            flexWrap="wrap"
            mt={isCompact ? 0.75 : 1.25}
          >
            <StudyPlanCounts
              daysCount={studyPlan.daysCount}
              problemsCount={studyPlan.problemsCount}
              solvedCount={studyPlan.isPurchased ? studyPlan.solvedCount : undefined}
            />
            {studyPlan.isPurchased && !hasSolvedCount && (
              <Typography variant="caption" color="text.secondary">
                {t('problems.studyPlans.purchased')}
                {progressPercent > 0 && ` · ${progressPercent}%`}
              </Typography>
            )}
            {!studyPlan.isPurchased && (
              <>
                {studyPlan.kepcoinValue != null && (
                  <KepcoinValue
                    value={studyPlan.kepcoinValue}
                    iconSize={15}
                    textVariant="caption"
                    fontWeight={500}
                  />
                )}
                <ButtonBase
                  onClick={() => setIsPreviewOpen(true)}
                  aria-label={t('problems.studyPlans.previewPlan', {
                    title: studyPlan.title,
                    interpolation: { escapeValue: false },
                  })}
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    minHeight: 34,
                    px: 0.5,
                    ml: 'auto',
                    borderRadius: 0,
                    color: 'text.secondary',
                    typography: 'caption',
                    textDecoration: 'underline',
                    textUnderlineOffset: '0.2em',
                    '&:hover, &:focus-visible': { color: 'primary.main' },
                    '&:focus-visible': { outline: '2px solid', outlineOffset: 1 },
                  }}
                >
                  {t('problems.studyPlans.preview')}
                </ButtonBase>
              </>
            )}
          </Stack>
        </Box>
      </Box>
      <StudyPlanPreviewDialog
        open={isPreviewOpen}
        studyPlanId={studyPlan.id}
        onClose={() => setIsPreviewOpen(false)}
      />
    </>
  );
};

export default StudyPlanCard;
