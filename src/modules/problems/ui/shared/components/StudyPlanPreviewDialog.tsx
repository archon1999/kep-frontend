import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { getResourceById, resources } from 'app/routes/resources';
import { useStudyPlan } from 'modules/problems/application/queries.ts';
import StudyPlanCounts from 'modules/problems/ui/shared/components/StudyPlanCounts';
import StudyPlanLogo from 'modules/problems/ui/shared/components/StudyPlanLogo';
import { getStudyPlanBranding } from 'modules/problems/ui/shared/utils/studyPlanBranding.ts';
import MathJaxView from 'shared/components/base/MathJaxView.tsx';
import DialogHeader from 'shared/components/common/DialogHeader';
import KepcoinValue from 'shared/components/common/KepcoinValue.tsx';
import StudyPlanPurchaseButton from './StudyPlanPurchaseButton';

type StudyPlanPreviewDialogProps = {
  open: boolean;
  studyPlanId?: number | null;
  onClose: () => void;
};

const StudyPlanPreviewDialog = ({ open, studyPlanId, onClose }: StudyPlanPreviewDialogProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mode, systemMode } = useColorScheme();
  const {
    data: studyPlan,
    isLoading,
    mutate,
  } = useStudyPlan(open && studyPlanId ? studyPlanId : undefined);
  const branding = getStudyPlanBranding(
    studyPlan ?? {},
    (mode === 'system' ? systemMode : mode) ?? 'light',
  );

  const handleOpenPlan = () => {
    if (!studyPlanId) return;
    onClose();
    navigate(getResourceById(resources.StudyPlan, studyPlanId));
  };

  const dialogTitle = useMemo(() => {
    if (isLoading) return t('problems.studyPlans.pageTitle');
    return studyPlan?.title ?? t('problems.studyPlans.pageTitle');
  }, [isLoading, studyPlan?.title, t]);

  return (
    <Dialog
      aria-labelledby="study-plan-preview-title"
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogHeader id="study-plan-preview-title" title={dialogTitle} onClose={onClose} />
      <DialogContent dividers>
        {isLoading ? (
          <Stack spacing={2.5}>
            <Skeleton variant="rounded" height={220} />
            <Skeleton variant="text" height={32} width="55%" />
            <Skeleton variant="text" height={24} width="100%" />
            <Skeleton variant="text" height={24} width="88%" />
            <Skeleton variant="rounded" height={112} />
          </Stack>
        ) : !studyPlan ? (
          <Alert
            severity="error"
            action={<Button onClick={() => void mutate()}>{t('common.retry')}</Button>}
          >
            {t('problems.studyPlans.loadError')}
          </Alert>
        ) : (
          <Stack spacing={2.5}>
            <Card
              variant="section"
              sx={{
                borderRadius: 0,
                overflow: 'hidden',
                bgcolor: 'transparent',
                color: 'text.primary',
                borderColor: branding.borderColor,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={2.5}>
                  {studyPlan.isPurchased ? (
                    <Chip
                      size="small"
                      label={t('problems.studyPlans.purchased')}
                      variant="status"
                      color="success"
                      sx={{ alignSelf: 'flex-start' }}
                    />
                  ) : null}

                  <Stack direction="row" spacing={{ xs: 1.5, sm: 2.5 }} alignItems="center">
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <StudyPlanCounts
                          daysCount={studyPlan.daysCount}
                          problemsCount={studyPlan.problemsCount}
                        />
                      </Stack>
                      {!!studyPlan.minRating && !!studyPlan.maxRating && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {t('problems.studyPlans.ratingRange')}{' '}
                          {studyPlan.minRating === studyPlan.maxRating
                            ? studyPlan.minRating
                            : [studyPlan.minRating, studyPlan.maxRating].join('–')}
                        </Typography>
                      )}
                    </Box>

                    {branding.iconSrc ? (
                      <StudyPlanLogo
                        src={branding.iconSrc}
                        sx={{
                          width: { xs: 56, sm: 96 },
                          height: { xs: 56, sm: 96 },
                          objectFit: 'contain',
                          flexShrink: 0,
                        }}
                      />
                    ) : null}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            {studyPlan.description ? (
              <Box
                sx={{
                  color: 'text.secondary',
                  '& p': { my: 0 },
                }}
              >
                <MathJaxView rawHtml={studyPlan.description} />
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {studyPlan.descriptionShort}
              </Typography>
            )}

            {!!studyPlan.syllabus?.length && (
              <Box>
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                  {t('problems.studyPlans.syllabus')}
                </Typography>
                <Box
                  component="ol"
                  sx={{ pl: 2.75, my: 0, '& li::marker': { color: 'text.secondary' } }}
                >
                  {studyPlan.syllabus.map((title, index) => (
                    <Typography
                      key={index}
                      component="li"
                      variant="body2"
                      sx={{ py: 0.25, pl: 0.5 }}
                    >
                      {title}
                    </Typography>
                  ))}
                </Box>
              </Box>
            )}
            {!studyPlan.isPurchased && (
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider' }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('problems.studyPlans.priceLabel')}
                </Typography>
                <KepcoinValue value={studyPlan.kepcoinValue} textVariant="body2" />
              </Stack>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" onClick={onClose}>
          {t('common.close')}
        </Button>
        {studyPlan ? (
          studyPlan.isPurchased ? (
            <Button variant="contained" onClick={handleOpenPlan}>
              {t('problems.recommendation.openPlan')}
            </Button>
          ) : (
            <StudyPlanPurchaseButton plan={studyPlan} onPurchased={handleOpenPlan} />
          )
        ) : null}
      </DialogActions>
    </Dialog>
  );
};

export default StudyPlanPreviewDialog;
