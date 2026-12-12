import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  FormControlLabel,
  IconButton,
  Link,
  Popover,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import {
  buildAdvisorListState,
  buildAdvisorPreviewParams,
} from 'modules/problems/application/problems-list-filters';
import {
  problemListSearch,
  problemsListSchema,
} from 'modules/problems/application/problems-list-route';
import { useProblemsList } from 'modules/problems/application/queries';
import type { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository';
import type {
  RecommendationResultState,
  StudyPlanListItem,
} from 'modules/problems/domain/entities/problem.entity';
import {
  ProblemDifficultyChip,
  ProblemRatingChip,
} from 'modules/problems/ui/shared/components/ProblemBadges';
import StudyPlanPreviewDialog from 'modules/problems/ui/shared/components/StudyPlanPreviewDialog';
import IconifyIcon from 'shared/components/base/IconifyIcon';

type Props = {
  result: RecommendationResultState;
  editAnswers: ReactNode;
  currentFilters: Partial<ProblemsListParams>;
  studyPlans: StudyPlanListItem[];
  onApplyFilters: (patch: Partial<ProblemsListParams>) => void;
  onClose: () => void;
};

const ProblemAdvisorResult = ({
  result,
  editAnswers,
  currentFilters,
  studyPlans,
  onApplyFilters,
  onClose,
}: Props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(0);
  const [keepFilters, setKeepFilters] = useState(true);
  const [explanationAnchor, setExplanationAnchor] = useState<HTMLElement | null>(null);
  const [previewPlanId, setPreviewPlanId] = useState<number | null>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    content.current?.focus();
  }, []);

  const options = [result.primary, ...result.alternatives];
  const choice = options[selected];
  const patch = keepFilters
    ? choice.filterPatch
    : { ...choice.filterPatch, search: '', favorites: false };
  const listState = buildAdvisorListState(
    currentFilters,
    patch,
    problemsListSchema.activeTab.parse(params.get('tab')),
  );
  const { data, error, isLoading, mutate } = useProblemsList(
    buildAdvisorPreviewParams(currentFilters, patch),
    { keepPreviousData: false },
  );
  const canApply = !isLoading && !error && !!data?.data.length && data.total > 0;
  const planId = selected === 0 ? result.suggestedStudyPlanId : undefined;
  const plan = planId ? studyPlans.find((item) => item.id === planId) : undefined;
  const hasFilters = Boolean(currentFilters.search || currentFilters.favorites);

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
      <DialogContent
        ref={content}
        tabIndex={-1}
        aria-labelledby="study-plan-advisor-title"
        sx={{ outline: 'none' }}
      >
        {options.length > 1 && (
          <Tabs
            variant="fullWidth"
            value={selected}
            aria-label={t('problems.recommendation.choosePath')}
            onChange={(_, value) => setSelected(value)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            {options.map(({ title, filterPatch }, index) => {
              const { problem_rating_min: low, problem_rating_max: high } = filterPatch;
              return (
                <Tab
                  key={index}
                  id={`advisor-tab-${index}`}
                  aria-controls="advisor-preview"
                  sx={{ minWidth: 0, px: 0.5, py: 1.5, overflowWrap: 'anywhere' }}
                  label={
                    <Stack component="span" gap={0.25}>
                      <span>{index === 0 ? t('problems.recommendation.recommended') : title}</span>
                      {low && (
                        <Typography component="span" variant="caption" color="text.secondary">
                          {low === high ? low : `${low}–${high}`}
                        </Typography>
                      )}
                    </Stack>
                  }
                />
              );
            })}
          </Tabs>
        )}
        {hasFilters && (
          <FormControlLabel
            sx={{ mx: 2, my: 1, gap: 0.75 }}
            control={
              <Switch
                size="small"
                checked={keepFilters}
                onChange={(_, checked) => setKeepFilters(checked)}
              />
            }
            label={
              <Typography variant="body2">{t('problems.recommendation.keepFilters')}</Typography>
            }
          />
        )}
        <Box
          id="advisor-preview"
          role={options.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={options.length > 1 ? `advisor-tab-${selected}` : undefined}
          aria-live="polite"
          aria-busy={isLoading}
        >
          {error ? (
            <Alert
              sx={{ m: 2 }}
              severity="warning"
              action={
                <Button color="inherit" onClick={() => void mutate()}>
                  {t('common.retry')}
                </Button>
              }
            >
              {t('problems.recommendation.previewError')}
            </Alert>
          ) : isLoading || !data ? (
            <Stack
              role="status"
              aria-label={t('problems.recommendation.findingProblems')}
              p={2}
              gap={1}
            >
              {[1, 2, 3].map((id) => (
                <Skeleton key={id} variant="rounded" height={48} />
              ))}
            </Stack>
          ) : canApply ? (
            data.data.slice(0, 3).map((problem, index) => (
              <Link
                key={problem.id}
                component={RouterLink}
                to={{
                  pathname: getResourceById(resources.Problem, problem.id),
                  search: problemListSearch(
                    listState,
                    'problem',
                    Math.floor(index / listState.pageSize) + 1,
                  ),
                }}
                underline="none"
                color="text.primary"
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 1,
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  px: { xs: 2.5, sm: 3 },
                  py: 2,
                  '& + &': { borderTop: 1, borderColor: 'divider' },
                  '&:hover, &:focus-visible': { bgcolor: 'action.hover', color: 'primary.main' },
                }}
              >
                <Typography
                  component="span"
                  variant="subtitle1"
                  fontWeight={600}
                  sx={{ flex: 1, overflowWrap: 'anywhere', minWidth: 0 }}
                >
                  {problem.id}. {problem.title || t('problems.recommendation.openProblem')}
                </Typography>
                <Stack component="span" direction="row" alignItems="center" gap={1}>
                  <ProblemDifficultyChip
                    difficulty={problem.difficulty}
                    label={problem.difficultyTitle}
                  />
                  <ProblemRatingChip rating={problem.problemRating} />
                </Stack>
              </Link>
            ))
          ) : (
            <Stack alignItems="center" p={3} gap={1}>
              <Typography variant="body2" color="text.secondary">
                {t('problems.recommendation.noMatches')}
              </Typography>
              {hasFilters && keepFilters && (
                <Button size="small" onClick={() => setKeepFilters(false)}>
                  {t('problems.recommendation.expand')}
                </Button>
              )}
            </Stack>
          )}
        </Box>
        {planId && (
          <Box sx={{ borderTop: 1, borderColor: 'divider', px: 2, py: 0.75 }}>
            <Button
              size="small"
              onClick={openPlan}
              startIcon={<IconifyIcon icon="mdi:book-open-page-variant-outline" />}
            >
              {plan?.title || t('problems.recommendation.openPlan')}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions disableSpacing sx={{ flexWrap: 'wrap', gap: 0.5 }}>
        {editAnswers}
        {selected === 0 && result.why && (
          <Tooltip title={t('problems.recommendation.why')}>
            <IconButton
              aria-label={t('problems.recommendation.why')}
              aria-expanded={Boolean(explanationAnchor)}
              onClick={(event) => setExplanationAnchor(event.currentTarget)}
            >
              <IconifyIcon icon="mdi:information-outline" />
            </IconButton>
          </Tooltip>
        )}
        <Button
          variant="contained"
          sx={{ ml: 'auto' }}
          disabled={!canApply}
          onClick={() => {
            onApplyFilters(patch);
            onClose();
          }}
        >
          {canApply
            ? t('problems.recommendation.showMatches', { count: data?.total })
            : t('problems.recommendation.applyProblems')}
        </Button>
      </DialogActions>
      <Popover
        open={Boolean(explanationAnchor)}
        anchorEl={explanationAnchor}
        onClose={() => setExplanationAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Typography variant="body2" sx={{ p: 2, maxWidth: 320 }}>
          {result.why}
        </Typography>
      </Popover>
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
