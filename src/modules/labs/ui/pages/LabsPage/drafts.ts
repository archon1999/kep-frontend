import { useReducer } from 'react';
import type { ProofDraft } from './ProofForm';

// A Labs visit owns its drafts. Leaving Labs or switching account/repository drops them.
export function createDrafts() {
  return {
    proofs: new Map<string, ProofDraft>(),
    fields: new Map<string, string>(),
  };
}
export type LabDrafts = ReturnType<typeof createDrafts>;

// Each field has a single editor. Keep keystrokes local to that editor, and re-read
// the appropriate value when the same workspace is reused for a different task.
export function useDraftField(drafts: LabDrafts, key: string) {
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  const setValue = (value: string) => {
    if (value) drafts.fields.set(key, value);
    else drafts.fields.delete(key);
    refresh();
  };
  return [drafts.fields.get(key) ?? '', setValue] as const;
}
