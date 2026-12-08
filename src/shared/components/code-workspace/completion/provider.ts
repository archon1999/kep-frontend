import type { Monaco, OnMount } from '@monaco-editor/react';
import type { CancellationToken, editor as Editor, Position, languages } from 'monaco-editor';
import {
  type Language,
  type Scope,
  headerSuggestions,
  localCompletions,
  sameWord,
} from './completion';
import { CompletionSession } from './session';

const cppKinds = (monaco: Monaco) => {
  const kind = monaco.languages.CompletionItemKind;
  return [
    kind.Text,
    kind.Text,
    kind.Method,
    kind.Function,
    kind.Constructor,
    kind.Field,
    kind.Variable,
    kind.Class,
    kind.Interface,
    kind.Module,
    kind.Property,
    kind.Unit,
    kind.Value,
    kind.Enum,
    kind.Keyword,
    kind.Snippet,
    kind.Color,
    kind.File,
    kind.Reference,
    kind.Folder,
    kind.EnumMember,
    kind.Constant,
    kind.Struct,
    kind.Event,
    kind.Operator,
    kind.TypeParameter,
  ];
};

export function attachCompletion(
  editor: Parameters<OnMount>[0],
  monaco: Monaco,
  language: Language,
  scope: Scope,
) {
  const session = new CompletionSession(language, scope);
  const kinds = cppKinds(monaco);
  let disposed = false;
  const registration = monaco.languages.registerCompletionItemProvider(language, {
    triggerCharacters: language === 'python' ? ['.'] : ['.', ':', '>', '<', '/'],
    async provideCompletionItems(
      model: Editor.ITextModel,
      position: Position,
      context: languages.CompletionContext,
      token: CancellationToken,
    ) {
      if (model !== editor.getModel() || editor.getOption(monaco.editor.EditorOption.readOnly))
        return;
      const { lineNumber: line, column } = position;
      const prefix = model.getLineContent(line).slice(0, column - 1);
      if (language === 'cpp') {
        const header = headerSuggestions(prefix);
        if (header) {
          const insertEnd = model.getLineContent(line)[column - 1] !== '>';
          return {
            suggestions: header.headers.map((label) => ({
              label,
              insertText: label + (insertEnd ? '>' : ''),
              kind: monaco.languages.CompletionItemKind.File,
              range: new monaco.Range(line, column - header.name.length, line, column),
            })),
          };
        }
        if (context.triggerCharacter && !/(?:\.|::|->)$/.test(prefix)) return;
      }
      const word = model.getWordUntilPosition(position);
      const before = prefix.slice(0, word.startColumn - 1);
      if (/^\s*(?:\/\/|#)/.test(prefix) || /(?:^|\W)\d+\.$/.test(before)) return;
      const version = model.getVersionId();
      const source = model.getValue();
      const offset = model.getOffsetAt(position);
      const cancelled = () =>
        disposed ||
        token.isCancellationRequested ||
        model.isDisposed() ||
        model !== editor.getModel() ||
        (model.getVersionId() !== version && !sameWord(source, model.getValue(), offset)) ||
        model.getLanguageId() !== language;
      const local = localCompletions(
        language,
        scope,
        source.slice(Math.max(0, offset - 65536), offset),
        before,
        word.word,
        !!context.triggerCharacter,
      );
      const range = new monaco.Range(line, word.startColumn, line, column);
      const analyze = async () => {
        if (
          local.immediate ||
          source.length > 65536 ||
          new TextEncoder().encode(source).length > 65536
        )
          return [];
        // Coalesce edits that need semantic analysis. Local STL matches never
        // acquire a socket, even if the previous request is still running.
        if (!context.triggerCharacter)
          await new Promise((resolve) => window.setTimeout(resolve, 75));
        if (cancelled()) return [];
        const semantic = session.complete({ source, line, column }, cancelled);
        if (!local.matches || (!context.triggerCharacter && !word.word)) return semantic;
        // Leave the worker warming up without delaying an ordinary list.append.
        return Promise.race([
          semantic,
          new Promise<never[]>((resolve) =>
            window.setTimeout(() => resolve([]), language === 'python' ? 45 : 220),
          ),
        ]);
      };
      const items = await analyze();
      if (cancelled()) return;
      const results = items.length ? items : local.items;
      return {
        // A namespace or keyword prefix can grow beyond the built-in list.
        // Keep complete member lists stable so Enter selects the latest match.
        incomplete:
          local.incomplete ||
          (language === 'cpp' && items.length > 0 && (items.length >= 60 || before.endsWith('::'))),
        suggestions: results.map(({ label, detail, kind }, i) => ({
          label,
          insertText: label,
          range,
          detail,
          sortText: items.length ? String(i).padStart(5, '0') : label,
          kind:
            kind === undefined
              ? monaco.languages.CompletionItemKind.Text
              : language === 'python'
                ? kind
                : (kinds[kind] ?? monaco.languages.CompletionItemKind.Text),
        })),
      };
    },
  });
  return () => {
    disposed = true;
    registration.dispose();
    session.dispose();
  };
}
