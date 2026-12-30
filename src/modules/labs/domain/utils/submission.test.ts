import assert from 'node:assert/strict';
import test from 'node:test';
import type { Run } from '../entities/labs.types';
import {
  alignExamples,
  apiRuntime,
  editProofPaths,
  proofEditorState,
  proofPaths,
  requestedRun,
  reviewSummary,
  sampleChoices,
  shortCommit,
  submissionUrl,
  suggestedCommit,
} from './submission.ts';

test('edits keep examples attached to the corresponding file path', () => {
  const names = proofPaths(' Dockerfile \r\n\n.dockerignore \n');
  assert.deepEqual(names, ['Dockerfile', '.dockerignore']);
  const contents = ['image', 'ignore'];
  assert.deepEqual(alignExamples(names, names.slice(1), contents), ['ignore']);
  assert.deepEqual(alignExamples(names, [...names].reverse(), contents), ['ignore', 'image']);
  assert.deepEqual(alignExamples(names, ['app.js', ...names], contents), ['', 'image', 'ignore']);
  assert.deepEqual(alignExamples(names, ['Dockerfile.dev', '.dockerignore'], contents), contents);
  assert.deepEqual(alignExamples([], ['app.ts'], ['source']), ['source']);
});

test('only a selected server file and a valid port can be sent for a live API check', () => {
  const files = ['README.md', 'server.py', 'app.js', 'src/index.cjs', 'main.mjs'];
  assert.deepEqual(apiRuntime(files, 'src/index.cjs', '1024').runtime, {
    entry: 'src/index.cjs',
    port: 1024,
  });
  assert.deepEqual(apiRuntime(['server.py', 'README.md'], '', '65535').runtime, {
    entry: 'server.py',
    port: 65535,
  });
  for (const selected of ['', 'README.md', 'other.js'])
    assert.equal(apiRuntime(files, selected, '8173').runtime, undefined);
  for (const port of ['', '1023', '65536', '8173.5', '1e4'])
    assert.equal(apiRuntime(['app.js'], '', port).runtime, undefined);
  assert.equal(apiRuntime(['app.ts'], 'app.ts', '8173').runtime, undefined);
});

const repository = 'dev/mini-kep';

test('keep legacy evidence and only collapse exact duplicates of per-check citations', () => {
  const feedback = 'Use a check on the title. (db/001.sql:3)';
  assert.equal(reviewSummary({ feedback }), feedback);
  const source = { file: 'db/001.sql', line: 3 };
  const report = {
    feedback,
    files: ['db/001.sql'],
    citations: { criterion1: source, criterion2: source },
  };
  assert.equal(reviewSummary(report), 'Use a check on the title.');
  assert.equal(reviewSummary({ ...report, files: [] }), feedback);
  assert.equal(reviewSummary({ ...report, feedback: feedback + ' More.' }), feedback + ' More.');
});
const commit = 'abcd'.repeat(10);
const base = 'https://github.com/' + repository;
const link = base + '/commit/' + commit;
const requires = { mobile: 'solve', development: 'solve', production: 'development' };
const data = {
  repository,
  requires,
  sampleProgress: { classic: ['solve'], journey: ['solve', 'development'], broken: [] },
  runs: [] as Run[],
};

test('GitHub links and the result show the same leading eight commit digits', () => {
  const sha = 'fc6aa65e62a2c529ad4c8a84033e1275d70bf6ac';
  assert.equal(shortCommit(sha), 'fc6aa65e');
  assert.equal(shortCommit(base + '/commit/' + sha), shortCommit(sha));
});

test('only the absence of an attempt parameter can select the most recent result', () => {
  assert.equal(requestedRun(null), 0);
  assert.equal(requestedRun('971'), 971);
  for (const item of ['', '0', '-1', 'abc', '1e2', '1.0', '9007199254740992'])
    assert.equal(requestedRun(item), -1);
});
test('stages follow each sample, including after older attempts leave the dashboard', () => {
  assert.deepEqual(sampleChoices(data, 'production', false, 'classic'), {
    options: ['journey'],
    selected: 'journey',
  });
  assert.deepEqual(sampleChoices(data, 'mobile', false, 'broken').options, ['classic', 'journey']);
  assert.equal(sampleChoices(data, 'solve', false, 'broken').selected, 'broken');
  assert.deepEqual(sampleChoices(data, 'OLD-1', true), { options: [], selected: '' });
});
test('resume the sample that passed last on a fresh visit', () => {
  const runs = [{ sample: 'journey', task: 'solve', state: 'passed' } as Run];
  assert.equal(sampleChoices({ ...data, runs }, 'mobile', false).selected, 'journey');
  assert.equal(sampleChoices({ ...data, runs }, 'mobile', false, 'classic').selected, 'classic');
});
test('validate exact repo, PR, and full commit links and support copied trailing slashes', () => {
  assert.equal(submissionUrl(' ' + base + '.git/ ', '', false), base);
  assert.equal(submissionUrl(link + '/', repository, false), link);
  assert.equal(submissionUrl(base + '/pull/23', repository, true), base + '/pull/23');
  for (const raw of [
    base,
    link + '?ref=x',
    link.slice(0, -1),
    link.replace('dev', 'other'),
    base + '/pull/1',
  ])
    assert.equal(submissionUrl(raw, repository, false), '');
  for (const raw of [base + '/pull/0', base + '/pull/1/files', link])
    assert.equal(submissionUrl(raw, repository, true), '');
  for (const raw of [
    base + '/tree/main',
    base.replace('github.com', 'github.com.example'),
    base + '/..',
    base.replace('dev', 'a_b'),
  ])
    assert.equal(submissionUrl(raw, '', false), '');
});
test('production suggests the tested commit, excluding other repos, failed and sample runs', () => {
  const good = { repository, task: 'development', commit, state: 'passed' } as Run;
  const runs = [
    { ...good, repository: 'a/b' },
    { ...good, state: 'failed' as const },
    { ...good, sample: 'classic' },
  ];
  assert.equal(suggestedCommit({ ...data, runs }, 'production'), '');
  assert.equal(suggestedCommit({ ...data, runs: [...runs, good] }, 'production'), link);
});

test('path editing preserves other editors and restores removed files only by path', () => {
  const files = ['README.md', 'docs/a.md'];
  const contents = ['hello', 'another file'];
  const deleted = editProofPaths(files, ['README.md'], contents);
  assert.deepEqual(deleted.examples, ['hello']);
  const undo = editProofPaths(['README.md'], files, deleted.examples, deleted.removed);
  assert.deepEqual(undo.examples, contents);
  const empty = editProofPaths(files, [], contents);
  assert.deepEqual(empty.examples, []);
  const replaced = editProofPaths([], ['docs/b.md'], empty.examples, empty.removed);
  assert.deepEqual(replaced.examples, ['']);
  const restored = editProofPaths([], [...files].reverse(), empty.examples, empty.removed);
  assert.deepEqual(restored.examples, [...contents].reverse());
  assert.equal(restored.removed.size, 0);
});

test('two files with matching contents can be deleted and restored separately', () => {
  const { examples, removed } = editProofPaths(['a', 'b'], ['b'], ['hello', 'hello']);
  assert.deepEqual(editProofPaths(['b'], ['b', 'a'], examples, removed).examples, [
    'hello',
    'hello',
  ]);
});

test('demo proof has one shared Unicode budget, and needs five letters or numbers per editor', () => {
  const examples = ['a'.repeat(13000), 'ф1234' + '🌿'.repeat(4995), 'not selected'];
  assert.deepEqual(proofEditorState(['a', 'b'], examples), {
    total: 18000,
    oversized: false,
    shortFile: -1,
  });
  assert.equal(proofEditorState(['a', 'b', 'c'], examples).oversized, true);
  assert.equal(proofEditorState(['a', 'b'], ['hello', '!!!!ф123']).shortFile, 1);
});
