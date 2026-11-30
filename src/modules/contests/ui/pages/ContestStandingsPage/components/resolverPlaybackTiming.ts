export type ResolverPhase =
  | 'arriving'
  | 'focus'
  | 'opening'
  | 'result'
  | 'move'
  | 'presenting'
  | 'card'
  | 'closing'
  | 'settled';

export const resolverMotionMs = { opening: 180, move: 460, closing: 100 } as const;

export function resolverCues(
  kind: 'reveal' | 'place',
  rate: number,
  movesRow: boolean,
  reducedMotion: boolean,
): { phase: ResolverPhase; ms?: number }[] {
  const focus = { phase: 'focus' as const, ms: 1800 / rate };
  if (kind === 'place') {
    return [
      focus,
      { phase: 'presenting' },
      { phase: 'card', ms: 1040 / rate },
      { phase: 'closing', ms: reducedMotion ? 0 : resolverMotionMs.closing },
    ];
  }
  return [
    focus,
    { phase: 'opening', ms: reducedMotion ? 0 : resolverMotionMs.opening },
    { phase: 'result', ms: 260 },
    { phase: 'move', ms: movesRow && !reducedMotion ? resolverMotionMs.move : 0 },
  ];
}
