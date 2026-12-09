import type { editor as Monaco } from 'monaco-editor';

type Editor = Pick<
  Monaco.IStandaloneCodeEditor,
  | 'getModel'
  | 'getRawOptions'
  | 'pushUndoStop'
  | 'executeEdits'
  | 'setPosition'
  | 'revealLine'
  | 'focus'
>;

export async function restoreTemplate(
  editor: Editor,
  template: string,
  confirm: () => Promise<boolean>,
) {
  const model = editor.getModel();
  if (!model || !template.trim() || editor.getRawOptions().readOnly) return;

  const current = model.getValue();
  if (current.replace(/\r\n/g, '\n') === template.replace(/\r\n/g, '\n')) {
    editor.focus();
    return;
  }

  const version = model.getVersionId();
  if (current.trim() && !(await confirm())) return;
  if (
    editor.getModel() !== model ||
    model.getVersionId() !== version ||
    editor.getRawOptions().readOnly
  ) {
    return;
  }

  // A regular edit updates the current language's draft and preserves Monaco's undo history.
  editor.pushUndoStop();
  const applied = editor.executeEdits('restore-template', [
    { range: model.getFullModelRange(), text: template, forceMoveMarkers: true },
  ]);
  editor.pushUndoStop();
  if (applied) {
    editor.setPosition({ lineNumber: 1, column: 1 });
    editor.revealLine(1);
    editor.focus();
  }
}
