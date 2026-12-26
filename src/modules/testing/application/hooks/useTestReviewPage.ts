import { useParams, useSearchParams } from 'react-router';
import { getResourceById, resources, trainingTestsUrl } from 'app/routes/resources';
import { reviewPage } from '../../domain/utils/test-review';
import { useTestReview } from '../queries';

export const useTestReviewPage = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data, error, isLoading, mutate } = useTestReview(id);
  const back = data?.journal
    ? trainingTestsUrl(data.journal)
    : data && !data.hidden
      ? getResourceById(resources.Test, data.testId)
      : resources.Tests;
  const questions = data?.questions ?? [];
  const page = reviewPage(questions, params.get('question'), params.get('filter') === 'mistakes');
  const linkTo = (number: number, filtered = page.filtered) =>
    '?question=' + number + (filtered ? '&filter=mistakes' : '');
  return { data, error, isLoading, mutate, back, questions, linkTo, ...page };
};
