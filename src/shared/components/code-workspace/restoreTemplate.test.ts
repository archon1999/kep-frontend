import assert from 'node:assert/strict';
import test from 'node:test';
import { restoreTemplate } from './restoreTemplate.ts';

function fixture(source: string) {
  const edits: string[] = [];
  let version = 1;
  const range = { startLineNumber: 1, startColumn: 1, endLineNumber: 2, endColumn: 4 };
  const model = {
    getVersionId: () => version,
    getValue: () => source,
    getFullModelRange: () => range,
  };
  const options = { readOnly: false };
  const editor = {
    getModel: () => model,
    getRawOptions: () => options,
    pushUndoStop: () => edits.push('stop'),
    executeEdits: (_: string, changes: { range: unknown; text: string }[]) => {
      assert.equal(changes.length, 1);
      assert.deepEqual(changes[0].range, range);
      edits.push(changes[0].text);
      return true;
    },
    setPosition: () => {},
    revealLine: () => {},
    focus: () => {},
  };
  return {
    editor: editor as unknown as Parameters<typeof restoreTemplate>[0],
    edits,
    options,
    edit: () => version++,
    switchModel: () => (editor.getModel = () => ({ ...model })),
  };
}

const unexpected = async () => assert.fail('Unexpected confirmation');

test('a blank editor loads the starter as one undoable edit without a prompt', async () => {
  const { editor, edits } = fixture('');
  await restoreTemplate(editor, 'n = int(input())\n', unexpected);
  assert.deepEqual(edits, ['stop', 'n = int(input())\n', 'stop']);
});

test('only an explicit confirmation replaces a draft', async () => {
  const { editor, edits } = fixture('my code');
  await restoreTemplate(editor, 'template', async () => false);
  assert.deepEqual(edits, []);
  await restoreTemplate(editor, 'template', async () => true);
  assert.deepEqual(edits, ['stop', 'template', 'stop']);
});

test('an empty template, matching starter or locked editor leaves the code alone', async () => {
  const { editor, edits, options } = fixture('hello\r\n');
  await restoreTemplate(editor, '   ', unexpected);
  await restoreTemplate(editor, 'hello\n', unexpected);
  options.readOnly = true;
  await restoreTemplate(editor, 'template', unexpected);
  assert.deepEqual(edits, []);
});

test('a stale confirmation cannot overwrite a changed, switched or newly locked editor', async () => {
  for (const change of ['edit', 'switch', 'lock']) {
    const context = fixture('draft');
    await restoreTemplate(context.editor, 'template', async () => {
      if (change === 'edit') context.edit();
      if (change === 'switch') context.switchModel();
      if (change === 'lock') context.options.readOnly = true;
      return true;
    });
    assert.deepEqual(context.edits, []);
  }
});
