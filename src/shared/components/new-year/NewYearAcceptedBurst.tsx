import { useEffect } from 'react';
import { useNewYear } from './newYearPreferences';

export default function NewYearAcceptedBurst({ onComplete }: { onComplete: () => void }) {
  const { effect } = useNewYear();
  useEffect(() => {
    if (!effect) onComplete();
  }, [effect, onComplete]);

  if (!effect) return null;

  return (
    <span className="kep-new-year-accepted-burst" aria-hidden="true" onAnimationEnd={onComplete} />
  );
}
