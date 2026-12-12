import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { getResourceById, getStudyPlanProblemPath, resources } from 'app/routes/resources';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import { useScopedAsyncTask } from 'shared/hooks/useScopedAsyncTask';
import { toast } from 'sonner';
import { getListNeighbors, getPageEdge } from '../../domain/utils/problem-list-navigation';
import { getStudyPlanNeighbors } from '../../domain/utils/study-plan-navigation';
import {
  type ProblemsListQueryState,
  buildProblemsListFilter,
  problemsListQueryDefaults,
} from '../problems-list-filters';
import { problemListSearch, workspaceListSchema } from '../problems-list-route';
import {
  getNextProblemId,
  getPreviousProblemId,
  useLoadProblemsPage,
  useProblemsList,
  useStudyPlan,
} from '../queries';
import { getWorkspaceErrorMessage } from '../workspace-error';

export function useProblemNavigation(problemId: number, ready: boolean, scope: string) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const plan = Number(params.get('study-plan'));
  const studyPlanId = Number.isSafeInteger(plan) && plan > 0 ? plan : undefined;
  const { data: studyPlan } = useStudyPlan(studyPlanId);
  const planNeighbors = getStudyPlanNeighbors(studyPlan?.days ?? [], problemId);
  const planPath = studyPlanId ? getResourceById(resources.StudyPlan, studyPlanId) : undefined;

  const fromList = !studyPlanId && Boolean(workspaceListSchema.page.parse(params.get('list')));
  const { state } = useRouteQueryState<ProblemsListQueryState>({
    defaults: problemsListQueryDefaults,
    schema: workspaceListSchema,
    enabled: fromList,
  });
  const filter = fromList ? buildProblemsListFilter(state) : null;
  // Reuse the order in which the user opened the page, even after a new AC.
  const { data, error, mutate } = useProblemsList(filter, { revalidateIfStale: false });
  const loadPage = useLoadProblemsPage();
  const neighbors = getListNeighbors(data, problemId);
  const listQuery = fromList ? problemListSearch(state, 'list', data?.page) : '';
  const navigation = useScopedAsyncTask(`${scope}:${i18n.language}:${params}`);

  const canGo = (direction: 'previous' | 'next') => {
    if (!ready || navigation.isPending) return false;
    if (studyPlanId) return Boolean(planNeighbors[direction]);
    return !fromList || Boolean(neighbors?.[direction]);
  };

  const go = (direction: 'previous' | 'next') => {
    if (!canGo(direction)) return;
    if (studyPlanId) {
      const adjacent = planNeighbors[direction];
      if (adjacent) void navigate(getStudyPlanProblemPath(studyPlanId, adjacent));
      return;
    }

    return navigation.run(
      async () => {
        if (!filter) {
          const id = await (direction === 'previous'
            ? getPreviousProblemId(problemId)
            : getNextProblemId(problemId));
          return id ? getResourceById(resources.Problem, id) : undefined;
        }
        const target = neighbors?.[direction];
        if (!target) return;
        let id = target.id;
        if (!id) {
          const page = await loadPage({ ...filter, page: target.page });
          if (page.page === target.page) id = getPageEdge(page, direction, problemId);
        }
        if (!id) return;
        const query = problemListSearch(state, 'problem', target.page);
        return `${getResourceById(resources.Problem, id)}?${query}`;
      },
      {
        onSuccess: (path) => {
          if (path) void navigate(path);
          else if (fromList) toast.info(t('problems.detail.listChanged'));
        },
        onError: (reason) =>
          toast.error(getWorkspaceErrorMessage(reason, t('problems.detail.error'))),
      },
    );
  };

  return {
    studyPlanPath:
      planPath && planNeighbors.day ? `${planPath}?day=${planNeighbors.day}` : planPath,
    problemsPath: listQuery ? `${resources.Problems}?${listQuery}` : resources.Problems,
    listPosition: neighbors?.position,
    retryList: fromList && error && !data ? () => void mutate() : undefined,
    canGoPrevious: canGo('previous'),
    canGoNext: canGo('next'),
    handlePrev: () => go('previous'),
    handleNext: () => go('next'),
  };
}
