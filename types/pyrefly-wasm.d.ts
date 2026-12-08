declare module 'pyrefly-wasm' {
  export default function init(url: string | Uint8Array): Promise<void>;
  export class State {
    constructor(version: string);
    updateSandboxFiles(files: Record<string, string>, force: boolean): string | null;
    setActiveFile(filename: string): void;
    updateSingleFile(filename: string, source: string): void;
    autoComplete(line: number, column: number): { label: string; kind: number; detail?: string }[];
    free(): void;
  }
}
