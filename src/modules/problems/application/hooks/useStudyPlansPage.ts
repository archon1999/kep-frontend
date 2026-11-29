import { useStudyPlans } from 'modules/problems/application/queries.ts';

export const useStudyPlansPage = () => {
  const { data: studyPlans, isLoading, error, mutate } = useStudyPlans();
  return { studyPlans, isLoading, error, retry: mutate };
};
