import { useCallback, useState } from 'react';
import type { KeyedMutator } from 'swr';
import { labsRepository } from '../data-access';
import type { LabAction, MentorQuery, MentorReply, Workspace } from '../domain';

export function prepareVariation(action: LabAction) {
  return labsRepository.prepare(action);
}

export function useMentor() {
  const [pending, setPending] = useState(false);
  const [reply, setReply] = useState<MentorReply>();
  const [problem, setProblem] = useState('');
  const ask = async (query: MentorQuery) => {
    if (pending) return;
    setPending(true);
    setProblem('');
    setReply(undefined);
    try {
      setReply(await labsRepository.ask(query));
    } catch (e) {
      const err = e as { status?: number; data?: { reason?: string } };
      setProblem(err?.data?.reason || (err?.status === 429 ? 'limit' : 'model_unavailable'));
    } finally {
      setPending(false);
    }
  };
  return { ask, pending, problem, reply };
}

export function useLabAction(mutate: KeyedMutator<Workspace>) {
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState('');
  const send = async (action: LabAction) => {
    if (pending) return false;
    setProblem('');
    setPending(true);
    try {
      await mutate(labsRepository.change(action), { revalidate: false, throwOnError: true });
      return true;
    } catch (e) {
      const err = e as { data?: { reason?: string } };
      setProblem(err?.data?.reason || 'runtime');
      void mutate();
      return false;
    } finally {
      setPending(false);
    }
  };
  const clear = useCallback(() => setProblem(''), []);
  return { send, pending, problem, clear };
}
