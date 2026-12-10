import assert from 'node:assert/strict';
import test from 'node:test';
import { ContestType } from '../enums/contest.enums.ts';
import { contestEditorProblem } from './contest-starters.ts';

const source = {
  sampleTests: [{ input: '1\n2' }],
  availableLanguages: [
    { lang: 'py', langFull: 'Python', codeTemplate: 'a = input()', codeGolf: 36 },
    { lang: 'cpp', langFull: 'C++', codeTemplate: 'int main() {}' },
  ],
};

test('size-scored contests leave input reading to the participant without mutating practice data', () => {
  for (const type of [ContestType.CodeGolf, ContestType.LessCode, ContestType.LessLine]) {
    const editor = contestEditorProblem(source, type);
    assert.deepEqual(
      editor?.availableLanguages.map((l) => l.codeTemplate),
      ['', ''],
    );
    assert.equal(editor?.availableLanguages[0].codeGolf, 36);
  }
  assert.equal(source.availableLanguages[0].codeTemplate, 'a = input()');
  assert.equal(contestEditorProblem(source, ContestType.IOI), source);
  assert.equal(contestEditorProblem(source, ContestType.ACM20M), source);
});

test('wait for the contest format and preserve scaffolds without sample input', () => {
  assert.equal(contestEditorProblem(source, undefined), undefined);
  assert.equal(contestEditorProblem(undefined, ContestType.CodeGolf), undefined);
  for (const sampleTests of [[], [{ input: '  ' }]]) {
    const stub = { ...source, sampleTests };
    assert.equal(contestEditorProblem(stub, ContestType.LessCode), stub);
  }
});
