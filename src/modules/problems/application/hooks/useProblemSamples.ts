import { useMemo, useSyncExternalStore } from 'react';
import type { ProblemDetail } from '../../domain/entities/problem.entity';

type Sample = { id: string; input: string; output: string };
type Drafts = { custom: Sample[]; selectedId: string };
const blank = { id: '', input: '', output: '' };
const empty: Drafts = { custom: [], selectedId: '' };

const isCustomSample = (sample: unknown): sample is Sample =>
  typeof sample === 'object' &&
  sample !== null &&
  'id' in sample &&
  typeof sample.id === 'string' &&
  sample.id.startsWith('custom-') &&
  'input' in sample &&
  typeof sample.input === 'string' &&
  'output' in sample &&
  typeof sample.output === 'string';

function readDrafts(key: string): Drafts | undefined {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    if (!Array.isArray(stored?.custom)) return;
    return {
      custom: stored.custom.filter(isCustomSample),
      selectedId: typeof stored.selectedId === 'string' ? stored.selectedId : '',
    };
  } catch {
    return undefined;
  }
}

function openDrafts(key: string | null) {
  let drafts = (key && readDrafts(key)) || empty;
  let saved = true;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    getSnapshot: () => drafts,
    isSaved: () => saved,
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (!key || !saved || (event.key !== key && event.key !== null)) return;
        // Each open editor keeps its own selection while other tabs update the tests.
        drafts = { ...drafts, custom: readDrafts(key)?.custom ?? [] };
        notify();
      };
      listeners.add(listener);
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
      };
    },
    update(change: (current: Drafts) => Drafts) {
      if (!key) return;
      const latest = saved ? readDrafts(key) : undefined;
      drafts = change({ ...drafts, custom: latest?.custom ?? drafts.custom });
      try {
        window.localStorage.setItem(key, JSON.stringify(drafts));
        saved = true;
      } catch {
        // Keep edits available in this editor if the browser disallows a write.
        saved = false;
      }
      notify();
    },
  };
}

function appendSample(drafts: Drafts, sample: Pick<Sample, 'input' | 'output'>): Drafts {
  const id = 'custom-' + (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));
  return { custom: [...drafts.custom, { ...sample, id }], selectedId: id };
}

export function useProblemSamples(
  problem: Pick<ProblemDetail, 'id' | 'sampleTests'> | undefined,
  username?: string,
) {
  const key = problem && username ? `problem-${problem.id}-samples-${username}` : null;
  const store = useMemo(() => openDrafts(key), [key]);
  const drafts = useSyncExternalStore(store.subscribe, store.getSnapshot, () => empty);
  const official = (problem?.sampleTests ?? []).map((sample, index) => ({
    id: `official-${index}`,
    input: sample.input,
    output: sample.output ?? '',
  }));
  const selectedSample = ({ custom, selectedId }: Drafts) =>
    custom.find((sample) => sample.id === selectedId) ??
    official.find((sample) => sample.id === selectedId) ??
    official[0] ??
    custom[0] ??
    blank;
  const selected = selectedSample(drafts);
  const options = [
    ...official.map(({ id }, index) => ({ id, number: index + 1, isCustom: false })),
    ...drafts.custom.map(({ id }, index) => ({ id, number: index + 1, isCustom: true })),
  ];

  const selectSample = (id: string) => store.update((current) => ({ ...current, selectedId: id }));
  const addSample = () => store.update((current) => appendSample(current, blank));
  const editSample = (field: 'input' | 'output', value: string) => {
    const active = selectedSample(store.getSnapshot());
    if (active[field] === value) return;
    store.update((current) => {
      const sample = current.custom.find((item) => item.id === active.id) ?? active;
      const edited = { ...sample, [field]: value };
      if (!sample.id.startsWith('custom-')) return appendSample(current, edited);
      return {
        selectedId: sample.id,
        custom: current.custom.map((item) => (item.id === sample.id ? edited : item)),
      };
    });
  };

  return { options, selected, selectSample, addSample, editSample, storageError: !store.isSaved() };
}

export type ProblemSamples = ReturnType<typeof useProblemSamples>;
