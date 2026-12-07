import { useEffect, useRef, useState } from 'react';
import type { ContestantEntity } from 'modules/contests/domain/entities/contestant.entity';
import { getStandingsRowId } from 'modules/contests/domain/utils/standings';

export function getVisibleOfficialRank(contestant: ContestantEntity) {
  if (
    contestant.rowType === 'upsolve' ||
    contestant.isVirtual ||
    contestant.isUnrated ||
    contestant.isOfficial === false ||
    contestant.isDisqualified
  )
    return undefined;

  const rank = contestant.rank;
  return rank !== undefined && Number.isInteger(rank) && rank > 0 ? rank : undefined;
}

export function useStandingsRankRise(
  contestants: ContestantEntity[],
  scope: string,
  enabled: boolean,
) {
  const previous = useRef<{ scope: string; ranks: Map<string, number> } | null>(null);
  const [rise, setRise] = useState<{ scope: string; ids: Set<string> } | null>(null);

  useEffect(() => {
    if (!enabled) {
      previous.current = null;
      setRise(null);
      return;
    }

    const baseline = previous.current;
    const ranks = new Map<string, number>();
    const improved = new Set<string>();

    for (const contestant of contestants) {
      const rank = getVisibleOfficialRank(contestant);
      if (rank === undefined) continue;

      const id = getStandingsRowId(contestant);
      const before = baseline?.scope === scope ? baseline.ranks.get(id) : undefined;
      ranks.set(id, rank);
      if (before !== undefined && rank < before) improved.add(id);
    }

    previous.current = { scope, ranks };
    if (baseline?.scope !== scope) setRise(null);
    else if (improved.size) setRise({ scope, ids: improved });
  }, [contestants, enabled, scope]);

  useEffect(() => {
    if (!rise) return;
    const timeout = window.setTimeout(() => setRise(null), 1100);
    return () => window.clearTimeout(timeout);
  }, [rise]);

  return enabled && rise?.scope === scope ? rise.ids : undefined;
}
