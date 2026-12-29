import { useState } from 'react';
import type { KeyedMutator } from 'swr';
import { labsRepository } from '../data-access';
import type { LabAction, Workspace } from '../domain';

export function useLabAction(mutate: KeyedMutator<Workspace>) {
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState('');
  const send = async (action: LabAction) => {
    if (pending) return;
    setProblem('');
    setPending(true);
    try {
      await mutate(labsRepository.change(action), { revalidate: false, throwOnError: true });
    } catch (e) {
      const err = e as { data?: { reason?: string } };
      setProblem(err?.data?.reason || 'runtime');
      void mutate();
    } finally {
      setPending(false);
    }
  };
  return { send, pending, problem, clear: () => setProblem('') };
}
