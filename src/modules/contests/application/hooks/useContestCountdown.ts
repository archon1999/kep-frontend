import { useEffect, useState } from 'react';
import { formatCountdownClock, getDateTimeValue } from 'shared/lib/dateTime';
import { ContestStatus } from '../../domain/entities/contest-status';

export const useContestRemainingMs = (target?: string | null) => {
  const [now, setNow] = useState(Date.now);
  const end = getDateTimeValue(target);
  useEffect(() => {
    if (!end) return;
    let timer: number;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current < end) timer = window.setTimeout(tick, Math.min(1000, end - current));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [end]);

  return Math.max(end - now, 0);
};

export const useContestCountdown = (finishTime?: string, status?: ContestStatus) => {
  const remaining = useContestRemainingMs(
    status === ContestStatus.Already ? finishTime : undefined,
  );
  return remaining > 0 ? formatCountdownClock(remaining) : '';
};
