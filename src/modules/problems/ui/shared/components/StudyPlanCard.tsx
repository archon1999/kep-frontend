import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  ButtonBase,
  Card,
  CardActionArea,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { getResourceById, resources } from 'app/routes/resources';
import { detailTitleColor } from 'app/theme/styles/pageHeader';
import { contentEntranceStyles } from 'app/theme/styles/transitions';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity.ts';
import StudyPlanCounts from 'modules/problems/ui/shared/components/StudyPlanCounts';
import StudyPlanEmblem from 'modules/problems/ui/shared/components/StudyPlanEmblem';
import StudyPlanLogo from 'modules/problems/ui/shared/components/StudyPlanLogo';
import StudyPlanPreviewDialog from 'modules/problems/ui/shared/components/StudyPlanPreviewDialog.tsx';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding.ts';
import IconifyIcon from 'shared/components/base/IconifyIcon';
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
  const { mode, systemMode } = useColorScheme();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const isCompact = variant === 'compact';
  const branding = getStudyPlanBranding(
    studyPlan,
    (mode === 'system' ? systemMode : mode) ?? 'light',
  );
  const progressPercent = Math.max(0, Math.min(100, studyPlan.progressPercent ?? 0));
  const solvedCount = studyPlan.solvedCount ?? 0;

  const handleOpen = () => {
    if (studyPlan.isPurchased) {
      navigate(getResourceById(resources.StudyPlan, studyPlan.id));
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
            {branding.iconSrc && (
              <StudyPlanLogo
                src={branding.iconSrc}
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
      <Card
        component="article"
        variant={isCompact ? 'section' : 'panel'}
        sx={{
          ...contentEntranceStyles,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          borderRadius: 0,
          '--study-emblem-size': { xs: '54px', sm: isCompact ? '60px' : '76px' },
        }}
      >
        <CardActionArea
          component={RouterLink}
          to={getResourceById(resources.StudyPlan, studyPlan.id)}
          aria-label={studyPlan.title}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            gap: { xs: 1.5, sm: 2.25 },
            p: { xs: 2, sm: 2.75 },
            color: 'text.primary',
            textDecoration: 'none',
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: -2,
            },
          }}
        >
          {branding.iconSrc && <StudyPlanEmblem src={branding.iconSrc} />}
          <Box sx={{ minWidth: 0, flex: 1, alignSelf: 'center' }}>
            <Typography
              component={isCompact ? 'h3' : 'h2'}
              sx={{
                ...detailTitleColor,
                width: 'fit-content',
                maxWidth: '100%',
                fontFamily: 'var(--kep-reading-font)',
                fontSize: isCompact ? '1.35rem' : 'clamp(1.4rem, 2.1vw, 1.95rem)',
                fontWeight: 500,
                lineHeight: 1.16,
                letterSpacing: '-.025em',
                overflowWrap: 'anywhere',
              }}
            >
              <MixedText>{studyPlan.title}</MixedText>
            </Typography>
            {!isCompact && studyPlan.descriptionShort && (
              <Typography
                mt={1}
                variant="body2"
                color="text.secondary"
                sx={{ overflowWrap: 'anywhere' }}
              >
                {studyPlan.descriptionShort}
              </Typography>
            )}
          </Box>
          <IconifyIcon
            icon="mdi:arrow-top-right"
            aria-hidden
            sx={{ color: 'text.secondary', fontSize: 18, flexShrink: 0 }}
          />
        </CardActionArea>

        <Box sx={{ borderTop: 1, borderColor: 'divider', px: { xs: 2, sm: 2.75 }, py: 1.25 }}>
          <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
            <StudyPlanCounts
              daysCount={studyPlan.daysCount}
              problemsCount={studyPlan.problemsCount}
            />
            <Stack direction="row" alignItems="center" gap={1} sx={{ ml: 'auto' }}>
              {studyPlan.isPurchased ? (
                <Chip
                  component="span"
                  size="small"
                  variant="status"
                  color="success"
                  label={t('problems.studyPlans.purchased')}
                />
              ) : (
                <>
                  {studyPlan.kepcoinValue != null && (
                    <KepcoinValue value={studyPlan.kepcoinValue} iconSize={18} />
                  )}
                  <IconButton
                    aria-label={t('problems.studyPlans.previewPlan', {
                      title: studyPlan.title,
                      interpolation: { escapeValue: false },
                    })}
                    title={t('problems.studyPlans.preview')}
                    size="small"
                    onClick={() => setIsPreviewOpen(true)}
                    sx={{ width: 36, height: 36, border: 1, borderColor: 'divider' }}
                  >
                    <IconifyIcon icon="mdi:eye-outline" aria-hidden />
                  </IconButton>
                </>
              )}
            </Stack>
          </Stack>
          {studyPlan.isPurchased && Boolean(studyPlan.problemsCount) && (
            <Stack gap={0.75} mt={1}>
              <Typography variant="caption" color="text.secondary">
                {t('problems.studyPlans.progressSubtitle', {
                  solved: solvedCount,
                  total: studyPlan.problemsCount,
                })}
              </Typography>
              <LinearProgress
                aria-label={t('problems.studyPlans.progressTitle')}
                variant="determinate"
                value={progressPercent}
                sx={{
                  height: 4,
                  bgcolor: 'divider',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, var(--kep-logo-sand), var(--kep-logo-ice))',
                  },
                }}
              />
            </Stack>
          )}
        </Box>
      </Card>
      <StudyPlanPreviewDialog
        open={isPreviewOpen}
        studyPlanId={studyPlan.id}
        onClose={() => setIsPreviewOpen(false)}
      />
    </>
  );
};

export default StudyPlanCard;
