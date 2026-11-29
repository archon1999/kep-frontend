import { useParams } from 'react-router-dom';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import { useStudyPlan } from 'modules/problems/application/queries.ts';

export const useStudyPlanPage = () => {
  const params = useParams<{ id: string }>();

  const studyPlanId = Number(params.id);

  const {
    data: studyPlan,
    isLoading,
    error,
    mutate,
  } = useStudyPlan(Number.isInteger(studyPlanId) && studyPlanId > 0 ? studyPlanId : undefined);

  useDocumentTitle(
    studyPlan ? 'pageTitles.studyPlan' : undefined,
    studyPlan ? { studyPlanTitle: studyPlan.title } : undefined,
  );

  return {
    studyPlan,
    isLoading,
    error,
    retry: mutate,
    solvedPercent: studyPlan?.progressPercent ?? 0,
  };
};
