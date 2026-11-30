import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResolverFrame, Reveal } from 'modules/contests/domain/utils/contestResolver';
import { type ResolverPhase, resolverCues } from './resolverPlaybackTiming';

type Intent = 'forward' | 'back' | 'seek';
type Visit = { index: number; intent: Intent };
type Mode = 'manual' | 'auto' | 'paused';
type Playback = { visit: Visit; phase: ResolverPhase; mode: Mode };

function visitFrame(frames: ResolverFrame[], index: number, intent: Intent, mode: Mode): Playback {
  const frame = frames[index - 1];
  const phase =
    frame && intent === 'forward' ? 'arriving' : frame?.kind === 'place' ? 'presenting' : 'settled';
  return { visit: { index, intent }, phase, mode };
}

function advance(frames: ResolverFrame[], index: number) {
  const next = index >= frames.length + 1 ? 1 : index + 1;
  return visitFrame(frames, next, 'forward', next > frames.length ? 'manual' : 'auto');
}

export function useResolverPlayback(frames: ResolverFrame[], steps: Reveal[], reduced: boolean) {
  const [state, setState] = useState<Playback>(() => visitFrame(frames, 0, 'seek', 'manual'));
  const [rate, setRate] = useState(1);
  const { visit, phase, mode } = state;
  const last = frames.length ? frames.length + 1 : 0;
  const frame = frames[visit.index - 1];
  const step = frame?.kind === 'reveal' ? steps[frame.revealed - 1] : undefined;
  const cues = frame
    ? resolverCues(frame.kind, rate, !!step && step.sourceIndex !== step.destinationIndex, reduced)
    : [];
  const cueIndex = cues.findIndex((cue) => cue.phase === phase);
  const duration = cues[cueIndex]?.ms;
  const following = cues[cueIndex + 1]?.phase ?? 'settled';
  const paused = mode === 'paused';
  const remainder = useRef<{ visit: Visit; phase: ResolverPhase; fraction: number } | null>(null);

  const go = useCallback(
    (index: number, intent: Intent) => {
      setState(visitFrame(frames, Math.max(0, Math.min(last, index)), intent, 'manual'));
    },
    [frames, last],
  );

  const focusReady = useCallback(() => {
    setState((current) =>
      current.visit === visit && current.phase === 'arriving'
        ? { ...current, phase: 'focus' }
        : current,
    );
  }, [visit]);

  const cardReady = useCallback(() => {
    setState((current) =>
      current.visit === visit && current.phase === 'presenting'
        ? { ...current, phase: 'card' }
        : current,
    );
  }, [visit]);

  const toggle = useCallback(() => {
    if (!frames.length) return;
    setState((current) => {
      if (current.mode === 'auto') return { ...current, mode: 'paused' };
      if (current.phase === 'settled' || current.visit.intent !== 'forward') {
        return advance(frames, current.visit.index);
      }
      return { ...current, mode: 'auto' };
    });
  }, [frames]);

  useEffect(() => {
    if (paused || duration === undefined) return;
    // Keep the unspent fraction if the operator pauses or changes speed.
    const saved = remainder.current;
    const fraction = saved?.visit === visit && saved.phase === phase ? saved.fraction : 1;
    const started = performance.now();
    const timer = window.setTimeout(() => {
      setState((current) => {
        if (current.visit !== visit || current.phase !== phase || current.mode === 'paused')
          return current;
        if (following === 'settled' && current.mode === 'auto') return advance(frames, visit.index);
        return { ...current, phase: following };
      });
    }, duration * fraction);
    return () => {
      window.clearTimeout(timer);
      remainder.current = {
        visit,
        phase,
        fraction: duration ? Math.max(0, fraction - (performance.now() - started) / duration) : 0,
      };
    };
  }, [frames, visit, phase, paused, duration, following]);

  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden)
        setState((current) => (current.mode === 'auto' ? { ...current, mode: 'paused' } : current));
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  return {
    visit,
    phase,
    mode,
    rate,
    setRate,
    last,
    frame,
    step,
    focusReady,
    cardReady,
    go,
    toggle,
  };
}
