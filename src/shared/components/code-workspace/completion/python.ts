import init, { State } from 'pyrefly-wasm';

export const openPython = async (wasm: string | Uint8Array) => {
  await init(wasm);
  const state = new State('3.12');
  // Replacing sandbox files otherwise silently selects the playground default.
  const version = state.updateSandboxFiles(
    {
      'pyrefly.toml': 'python-version = "3.12"\npython-platform = "linux"',
      'main.py': '',
    },
    true,
  );
  if (version !== '3.12') throw new Error('Unexpected Python version');
  state.setActiveFile('main.py');
  return state;
};
