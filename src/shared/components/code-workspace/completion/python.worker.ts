import wasmUrl from 'pyrefly-wasm/pyrefly_wasm_bg.wasm?url';
import type { Query, Reply } from './completion';
import { openPython } from './python';

const ready = openPython(wasmUrl);

self.onmessage = async ({ data }: MessageEvent<Query>) => {
  const { id, source, line, column } = data;
  try {
    const state = await ready;
    state.updateSingleFile('main.py', source);
    const items = state
      .autoComplete(line, column)
      .filter((item) => item.label.length <= 120 && !item.label.startsWith('__'))
      .map(({ label, kind, detail }) => ({ label, kind, detail: detail?.slice(0, 220) }));
    self.postMessage({ id, items } satisfies Reply);
  } catch {
    self.postMessage({ id, items: [] } satisfies Reply);
  }
};
