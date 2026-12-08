import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useAuth } from 'app/providers/AuthProvider';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import { getResourceById, getStudyPlanProblemPath, resources } from 'app/routes/resources';
import { useScopedAsyncTask } from 'shared/hooks/useScopedAsyncTask';
import { useLoginRedirect } from 'shared/lib/authRedirect';
import { isNotFoundError } from 'shared/lib/detailRouteNotFound';
import { toast } from 'sonner';
import { getStudyPlanNeighbors } from '../../domain/utils/study-plan-navigation';
import {
  addFavoriteProblem,
  dislikeProblem,
  likeProblem,
  removeFavoriteProblem,
  submitProblemSolution,
} from '../mutations';
import {
  getNextProblemId,
  getPreviousProblemId,
  useAttemptsList,
  useProblemDetail,
  useStudyPlan,
} from '../queries';
import { rememberSubmittedAttempt } from '../recent-submissions';
import { getWorkspaceErrorMessage } from '../workspace-error';
import { useProblemWorkspace } from './useProblemWorkspace';
import { useProblemWorkspaceRoute } from './useProblemWorkspaceRoute';

export const useProblemDetailPage = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const redirectToLogin = useLoginRedirect();
  const { id } = useParams<{ id: string }>();
  const problemId = Number(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = Number(searchParams.get('study-plan'));
  const studyPlanId = Number.isInteger(plan) && plan > 0 ? plan : null;
  const { data: studyPlan } = useStudyPlan(studyPlanId ?? undefined);
  const neighbors = getStudyPlanNeighbors(studyPlan?.days ?? [], problemId);
  const planPath = studyPlanId ? getResourceById(resources.StudyPlan, studyPlanId) : undefined;
  const studyPlanPath = planPath && neighbors.day ? `${planPath}?day=${neighbors.day}` : planPath;
  const route = useProblemWorkspaceRoute();
  const detail = useProblemDetail(Number.isFinite(problemId) ? problemId : undefined);
  // SWR keeps the previous response while fetching a new ID; it must never become the new editor's problem.
  const problem = detail.data?.id === problemId ? detail.data : undefined;
  const scope = `problem:${id}:${currentUser?.username ?? ''}`;
  const workspace = useProblemWorkspace({
    problem,
    scope,
    storageKey: problem ? `problem-${problem.id}-code` : null,
    locked: problem?.hasChecker === false,
    allowAnswer: true,
  });
  const submission = useScopedAsyncTask(scope);
  const navigation = useScopedAsyncTask(scope);
  const favorite = useScopedAsyncTask(scope);
  const vote = useScopedAsyncTask(scope);
  const {
    data: attemptsPage,
    mutate: mutateAttempts,
    isLoading: isAttemptsLoading,
  } = useAttemptsList({
    problemId: problemId || undefined,
    username: route.myAttemptsOnly ? currentUser?.username : undefined,
    lang: route.attemptsLangFilter || undefined,
    verdict: route.attemptsVerdictFilter ? Number(route.attemptsVerdictFilter) : undefined,
    page: route.attemptsPagination.page + 1,
    pageSize: route.attemptsPagination.pageSize,
    ordering: '-id',
  });
  useDocumentTitle(
    problem ? 'pageTitles.problem' : undefined,
    problem ? { problemId: problem.id, problemTitle: problem.title ?? '' } : undefined,
  );
  const onError = (error: unknown) =>
    toast.error(getWorkspaceErrorMessage(error, t('problems.detail.error')));
  const requireUser = () => {
    if (currentUser) return true;
    redirectToLogin();
    return false;
  };
  const navigateProblem = (direction: 'previous' | 'next') => {
    if (!problem) return;
    if (studyPlanId) {
      const adjacent = neighbors[direction];
      if (adjacent) navigate(getStudyPlanProblemPath(studyPlanId, adjacent));
      return;
    }
    return navigation.run(
      () =>
        direction === 'previous' ? getPreviousProblemId(problem.id) : getNextProblemId(problem.id),
      {
        onSuccess: (nextId) => {
          if (nextId) navigate(getResourceById(resources.Problem, nextId));
        },
        onError,
      },
    );
  };
  const handleSubmit = () => {
    if (
      !requireUser() ||
      !problem ||
      problem.hasChecker === false ||
      !workspace.selectedLang ||
      !workspace.codeRef.current
    )
      return;
    return submission.run(
      async () => {
        const attemptId = await submitProblemSolution(problem.id, {
          sourceCode: workspace.codeRef.current,
          lang: workspace.selectedLang,
        });
        rememberSubmittedAttempt(attemptId, currentUser?.username);
      },
      {
        onSuccess: async () => {
          toast.success(t('problems.detail.submitSuccess'));
          route.handleTabChange('attempts');
          await Promise.allSettled([mutateAttempts()]);
        },
        onError,
      },
    );
  };
  const handleFavoriteToggle = () => {
    if (!requireUser() || !problem) return;
    return favorite.run(
      async () => {
        await (problem.userInfo?.isFavorite
          ? removeFavoriteProblem(problem.id)
          : addFavoriteProblem(problem.id));
      },
      {
        onSuccess: async () => {
          await Promise.allSettled([detail.mutate()]);
        },
        onError,
      },
    );
  };
  const handleLikeDislike = (type: 'like' | 'dislike') => {
    if (!requireUser() || !problem) return;
    return vote.run(
      () => (type === 'like' ? likeProblem(problem.id) : dislikeProblem(problem.id)),
      {
        onSuccess: async () => {
          await Promise.allSettled([detail.mutate()]);
        },
        onError,
      },
    );
  };
  return {
    ...route,
    ...workspace,
    hasCode: workspace.hasCode && problem?.hasChecker !== false,
    problem,
    problemId,
    currentUser,
    studyPlanPath,
    attemptsPage,
    mutateAttempts,
    isAttemptsLoading,
    mutateProblem: detail.mutate,
    isProblemLoading: detail.isLoading,
    isRevalidating: Boolean(problem) && detail.isValidating,
    showInitialSkeleton: !problem,
    isNotFound: !Number.isInteger(problemId) || problemId <= 0 || isNotFoundError(detail.error),
    hasLoadError: !problem && Boolean(detail.error),
    handleRetry: () => {
      void Promise.allSettled([detail.mutate()]);
    },
    showAnswerForInputAction: Boolean(
      problem?.hasSolution && problem?.hasCheckInput && problem?.hasChecker !== false,
    ),
    canGoPrevious: Boolean(problem && (!studyPlanId || neighbors.previous)),
    canGoNext: Boolean(problem && (!studyPlanId || neighbors.next)),
    handlePrev: () => navigateProblem('previous'),
    handleNext: () => navigateProblem('next'),
    handleSubmit,
    isSubmitting: submission.isPending,
    handleFavoriteToggle,
    handleLikeDislike,
  };
};
