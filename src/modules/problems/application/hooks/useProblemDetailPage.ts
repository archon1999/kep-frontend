import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { useAuth } from 'app/providers/AuthProvider';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import { useScopedAsyncTask } from 'shared/hooks/useScopedAsyncTask';
import { useLoginRedirect } from 'shared/lib/authRedirect';
import { isNotFoundError } from 'shared/lib/detailRouteNotFound';
import { toast } from 'sonner';
import {
  addFavoriteProblem,
  dislikeProblem,
  likeProblem,
  removeFavoriteProblem,
  submitProblemSolution,
} from '../mutations';
import { useProblemAttempts, useProblemDetail } from '../queries';
import { rememberSubmittedAttempt } from '../recent-submissions';
import { getWorkspaceErrorMessage } from '../workspace-error';
import { useProblemNavigation } from './useProblemNavigation';
import { useProblemWorkspace } from './useProblemWorkspace';
import { useProblemWorkspaceRoute } from './useProblemWorkspaceRoute';

export const useProblemDetailPage = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const redirectToLogin = useLoginRedirect();
  const { id } = useParams<{ id: string }>();
  const problemId = Number(id);
  const resume = useLocation().state?.resume;
  const route = useProblemWorkspaceRoute();
  const detail = useProblemDetail(Number.isFinite(problemId) ? problemId : undefined);
  const problem = detail.data?.id === problemId ? detail.data : undefined;
  const scope = `problem:${id}:${currentUser?.username ?? ''}`;
  const workspace = useProblemWorkspace({
    problem,
    scope,
    initialLang:
      resume?.id === problemId && typeof resume.lang === 'string' ? resume.lang : undefined,
    storageKey: problem ? `problem-${problem.id}-code` : null,
    locked: problem?.hasChecker === false,
    allowAnswer: true,
  });
  const submission = useScopedAsyncTask(scope);
  const navigation = useProblemNavigation(problemId, Boolean(problem), scope);
  const favorite = useScopedAsyncTask(scope);
  const vote = useScopedAsyncTask(scope);
  const attemptsQuery = useProblemAttempts(
    problem && route.activeTab === 'attempts'
      ? {
          problemId: problem.id,
          username: route.myAttemptsOnly ? currentUser?.username : undefined,
          lang: route.attemptsLangFilter || undefined,
          verdict: route.attemptsVerdictFilter ? Number(route.attemptsVerdictFilter) : undefined,
          page: route.attemptsPagination.page + 1,
          pageSize: route.attemptsPagination.pageSize,
          ordering: '-id',
        }
      : null,
  );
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
          route.showAttempts({ mine: true });
          if (
            route.activeTab === 'attempts' &&
            route.myAttemptsOnly &&
            !route.attemptsLangFilter &&
            !route.attemptsVerdictFilter &&
            route.attemptsPagination.page === 0
          ) {
            await Promise.allSettled([attemptsQuery.mutate()]);
          }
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
    ...navigation,
    attemptView: { route, query: attemptsQuery },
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
    handleSubmit,
    isSubmitting: submission.isPending,
    handleFavoriteToggle,
    handleLikeDislike,
  };
};
