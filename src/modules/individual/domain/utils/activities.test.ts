import assert from 'node:assert/strict';
import test from 'node:test';
import type { Solution } from '../entities';
import { byDay, findTerms, solutionGroups } from './activities.ts';

test('a problem can count for homework or a contest while appearing just once in the activity list', () => {
  const s: Solution = {
    id: 17,
    title: 'Loop',
    date: '2026-12-06',
    time: '22:09',
    lesson: 5,
    homework: true,
    contestId: null,
    symbol: '',
  };
  const all = [
    s,
    { ...s, lesson: null, id: 10 },
    { ...s, id: 100, lesson: null, contestId: 506 },
    { ...s, id: 25, lesson: null, homework: false, date: '2026-12-08' },
  ];
  const groups = solutionGroups(all, '');
  assert.equal(groups.all.length, 4);
  assert.deepEqual(groups.inClass, [s]);
  assert.deepEqual(groups.independent, [all[3]]);
  assert.deepEqual(groups.inContest, [all[2]]);
  assert.deepEqual(groups.assignedSet, all.slice(0, 3));
  assert.deepEqual(solutionGroups(all, '#17').all, [s]);
  assert.deepEqual(solutionGroups(all, '17').all, [s]);
  assert.deepEqual(solutionGroups(all, 'loop').all, all);
  assert.deepEqual(
    byDay(all).map(([date, list]) => [date, list.length]),
    [
      ['2026-12-08', 1],
      ['2026-12-06', 3],
    ],
  );
});

test('glossary search prioritizes term names and accepts Uzbek apostrophes, spaces and punctuation', () => {
  const all = [
    { name: 'Alpha', meaning: 'UI elementlari' },
    { name: 'CI/CD', meaning: 'Avtomatik tekshirish' },
    { name: 'UI', meaning: 'O‘zaro ta’sir' },
    { name: 'UI Kit', meaning: 'To‘plam' },
  ];
  const names = (q: string) => findTerms(all, q).map((t) => t.name);
  assert.deepEqual(names(' ui '), ['UI', 'UI Kit', 'Alpha']);
  assert.deepEqual(names("ta'sir ozaro"), ['UI']);
  assert.deepEqual(names('cicd'), ['CI/CD']);
  assert.deepEqual(names('CI / CD'), ['CI/CD']);
  assert.deepEqual(names('unknown'), []);
  assert.equal(names('').length, 4);
});
