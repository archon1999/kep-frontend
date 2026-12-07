import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from '../../../../shared/testing/loadModule.ts';

const { mapContestant } = loadModule(new URL('./contestant.mapper.ts', import.meta.url));

test('nullable official standings flags stay distinct from an explicit unofficial flag', () => {
  const row = { rank: 1, rowType: 'official', isVirtual: false, isUnrated: false };

  assert.equal(mapContestant({ ...row, isOfficial: null }).isOfficial, undefined);
  assert.equal(mapContestant({ ...row, isOfficial: false }).isOfficial, false);
  assert.equal(mapContestant({ ...row, isOfficial: true }).isOfficial, true);
  assert.equal(mapContestant({ ...row, isOfficial: null, official: false }).isOfficial, false);
  assert.equal(mapContestant({ ...row, official: null }).isOfficial, undefined);
});
