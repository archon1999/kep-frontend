import { useParams, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from 'app/providers/DocumentTitleProvider';
import { useStudyPlan } from 'modules/problems/application/queries.ts';
import { getStudyPlanReadingPosition } from '../../domain/utils/study-plan-navigation';

export const useStudyPlanPage = () => {
  const params = useParams<{ id: string }>();

  const studyPlanId = Number(params.id);
  const [search] = useSearchParams();

  const {
    data: studyPlan,
    isLoading,
    mutate,
  } = useStudyPlan(Number.isInteger(studyPlanId) && studyPlanId > 0 ? studyPlanId : undefined);

  useDocumentTitle(
    studyPlan ? 'pageTitles.studyPlan' : undefined,
    studyPlan ? { studyPlanTitle: studyPlan.title } : undefined,
  );

  return {
    studyPlan,
    isLoading,
    retry: mutate,
    ...getStudyPlanReadingPosition(studyPlan?.isPurchased ? studyPlan.days : [], search.get('day')),
  };
};
