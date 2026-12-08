import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNewYear } from './newYearPreferences';

const burstDuration = 2_800;

export default function NewYearAcceptedBurst({
  attemptId,
  onComplete,
}: {
  attemptId: number;
  onComplete: (attemptId: number) => void;
}) {
  const { t } = useTranslation();
  const enabled = Boolean(useNewYear().effect);
  const [isVisible, setIsVisible] = useState(() => !document.hidden);

  useEffect(() => {
    if (isVisible) return;
    const onVisibilityChange = () => {
      if (!document.hidden) setIsVisible(true);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    onVisibilityChange();
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [isVisible]);

  useEffect(() => {
    if (!enabled) {
      onComplete(attemptId);
      return;
    }
    if (!isVisible) return;
    const timeout = window.setTimeout(() => onComplete(attemptId), burstDuration);
    return () => window.clearTimeout(timeout);
  }, [attemptId, enabled, isVisible, onComplete]);

  if (!enabled || !isVisible) return null;

  return (
    <span
      className="kep-new-year-accepted-burst"
      data-attempt-id={attemptId}
      style={{ animationDuration: `${burstDuration}ms` }}
    >
      <span className="kep-new-year-accepted-check" aria-hidden="true" />
      {t('problems.attempts.verdictTitles.accepted')}
    </span>
  );
}
