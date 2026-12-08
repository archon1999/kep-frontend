import { useCallback, useEffect, useState } from 'react';
import { watchSubmissionFeedback } from 'modules/problems/application/recent-submissions';
import NewYearAcceptedBurst from 'shared/components/new-year/NewYearAcceptedBurst';
import { getNewYear } from 'shared/components/new-year/newYearPreferences';
import { playSuccessSound } from 'shared/lib/soundSettings';

const readAttempt = async (id: number) => {
  const { getAttemptDetails } = await import('modules/problems/application/queries');
  return getAttemptDetails(id);
};

export default function SubmissionAcceptanceFeedback({ username }: { username: string }) {
  const [acceptedId, setAcceptedId] = useState<number>();
  const dismiss = useCallback((id: number) => {
    setAcceptedId((current) => (current === id ? undefined : current));
  }, []);

  useEffect(
    () =>
      watchSubmissionFeedback(username, readAttempt, (id) => {
        playSuccessSound();
        if (getNewYear().effect) setAcceptedId(id);
      }),
    [username],
  );

  return (
    <div role="status">
      {acceptedId !== undefined && (
        <NewYearAcceptedBurst key={acceptedId} attemptId={acceptedId} onComplete={dismiss} />
      )}
    </div>
  );
}
