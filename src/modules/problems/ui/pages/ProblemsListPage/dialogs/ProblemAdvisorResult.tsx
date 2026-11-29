import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Link,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { buildAdvisorPreviewParams } from 'modules/problems/application/problems-list-filters';
import { useProblemsList } from 'modules/problems/application/queries';
import { getDifficultyLabelKey } from 'modules/problems/config/difficulty';
import type { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository';
import type {
  RecommendationResultState,
  StudyPlanListItem,
} from 'modules/problems/domain/entities/problem.entity';
import StudyPlanPreviewDialog from 'modules/problems/ui/shared/components/StudyPlanPreviewDialog';

type Props = {
  result: RecommendationResultState;
  currentFilters: Partial<ProblemsListParams>;
  studyPlans: StudyPlanListItem[];
  onApplyFilters: (patch: Partial<ProblemsListParams>) => void;
  onBack: () => void;
  onClose: () => void;
};

const ProblemAdvisorResult = ({
  result,
  currentFilters,
  studyPlans,
  onApplyFilters,
  onBack,
  onClose,
}: Props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(0);
  const [previewPlanId, setPreviewPlanId] = useState<number | null>(null);
  const seenFilters = new Set<string>();
  const options = [result.primary, ...result.alternatives].filter(({ filterPatch }) => {
    const key = JSON.stringify(filterPatch);
    if (seenFilters.has(key)) return false;
    seenFilters.add(key);
    return true;
  });
  const choice = options[selected];
  const { data, error, mutate } = useProblemsList(
    buildAdvisorPreviewParams(currentFilters, choice.filterPatch),
  );
  const problem = data?.data[0];
  const difficulty = getDifficultyLabelKey(problem?.difficulty);
  const planId = selected === 0 ? result.suggestedStudyPlanId : undefined;
  const plan = planId ? studyPlans.find((item) => item.id === planId) : undefined;

  const openPlan = () => {
    if (!planId) return;
    if (plan?.isPurchased) {
      onClose();
      navigate(getResourceById(resources.StudyPlan, planId));
    } else {
      setPreviewPlanId(planId);
    }
  };

  return (
    <>
      <DialogContent dividers>
        <Stack spacing={2.25}>
          <Box aria-live="polite">
            {error ? (
              <Alert
                severity="warning"
                action={
                  <Button color="inherit" onClick={() => void mutate()}>
                    {t('common.retry')}
                  </Button>
                }
              >
                {t('problems.recommendation.previewError')}
              </Alert>
            ) : problem ? (
              <Stack spacing={0.5} alignItems="flex-start">
                <Typography variant="body2" color="text.secondary">
                  {t('problems.recommendation.firstProblem')}
                </Typography>
                <Link
                  component={RouterLink}
                  to={getResourceById(resources.Problem, problem.id)}
                  variant="h6"
                  underline="hover"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  #{problem.id} · {problem.title || t('problems.recommendation.openProblem')}
                </Link>
                {difficulty && (
                  <Typography variant="body2" color="text.secondary">
                    {t(difficulty)}
                  </Typography>
                )}
              </Stack>
            ) : data ? (
              <Alert severity="info">{t('problems.recommendation.noMatches')}</Alert>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {t('problems.recommendation.findingProblems')}
              </Typography>
            )}
          </Box>

          {selected === 0 && (
            <Typography variant="body2" color="text.secondary">
              {result.why}
            </Typography>
          )}
          {options.length > 1 ? (
            <RadioGroup
              aria-label={t('problems.recommendation.choosePath')}
              value={selected}
              onChange={(_, value) => setSelected(Number(value))}
              sx={{ gap: 0.75 }}
            >
              {options.map((option, index) => (
                <FormControlLabel
                  key={index}
                  value={index}
                  control={<Radio size="small" />}
                  sx={{
                    m: 0,
                    px: 1,
                    py: 0.75,
                    alignItems: 'center',
                    border: 1,
                    borderRadius: 1,
                    borderColor: selected === index ? 'primary.main' : 'divider',
                    '& .MuiFormControlLabel-label': { minWidth: 0 },
                  }}
                  label={
                    <Box component="span" sx={{ display: 'block', py: 0.25 }}>
                      <Typography component="span" variant="subtitle2" display="block">
                        {option.title}
                      </Typography>
                      <Typography
                        component="span"
                        variant="body2"
                        color="text.secondary"
                        display="block"
                      >
                        {option.subtitle}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
          ) : (
            <div>
              <Typography component="h3" variant="h6">
                {choice.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {choice.subtitle}
              </Typography>
            </div>
          )}

          {planId && (
            <Box>
              <Button variant="text" size="small" onClick={openPlan}>
                {plan?.title
                  ? t('problems.recommendation.studyPlan', { title: plan.title })
                  : t('problems.recommendation.openPlan')}
              </Button>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }} disableSpacing>
        <Button color="inherit" onClick={onBack}>
          {t('common.back')}
        </Button>
        <Button
          variant="contained"
          disabled={data?.total === 0 && !error}
          onClick={() => {
            onApplyFilters(choice.filterPatch);
            onClose();
          }}
        >
          {data && !error
            ? t('problems.recommendation.showMatches', { count: data.total })
            : t('problems.recommendation.applyProblems')}
        </Button>
      </DialogActions>
      {previewPlanId && (
        <StudyPlanPreviewDialog
          open
          studyPlanId={previewPlanId}
          onClose={() => setPreviewPlanId(null)}
        />
      )}
    </>
  );
};

export default ProblemAdvisorResult;
