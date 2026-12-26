import { useState } from 'react';
import { useParams } from 'react-router';
import { getResourceById, resources, trainingTestsUrl } from 'app/routes/resources';
import { reviewStatus, reviewSummary } from '../../domain/utils/test-review';
import { useTestReview } from '../queries';

export const useTestReviewPage = () => {
  const { id } = useParams();
  const { data, error, isLoading, mutate } = useTestReview(id);
  const [onlyErrors, setOnlyErrors] = useState(false);
  const back = data?.journal
    ? trainingTestsUrl(data.journal)
    : data && !data.hidden
      ? getResourceById(resources.Test, data.testId)
      : resources.Tests;
  const questions = data?.questions ?? [];
  const counts = reviewSummary(questions);
  const mistakes = counts.incorrect + counts.skipped;
  const filtered = onlyErrors && mistakes > 0;
  const visible = filtered ? questions.filter((q) => reviewStatus(q) !== 'correct') : questions;
  return {
    data,
    error,
    isLoading,
    mutate,
    setOnlyErrors,
    back,
    questions,
    counts,
    mistakes,
    filtered,
    visible,
  };
};
