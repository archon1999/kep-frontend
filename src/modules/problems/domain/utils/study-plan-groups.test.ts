import assert from 'node:assert/strict';
import test from 'node:test';
import { studyPlanGroups } from './study-plan-groups.ts';

test('study plan filters keep the catalogue order, purchases and custom entries', () => {
  const plans = ['sql-foundations', 'custom', 'django-orm', 'algorithms-iii', 'contest-prep'].map(
    (code, id) => ({
      code,
      id,
      title: code,
      descriptionShort: '',
      isPurchased: id === 1 || id === 2,
    }),
  );
  assert.deepEqual(
    studyPlanGroups(plans).map(({ key, items }) => [key, items.map(({ id }) => id)]),
    [
      ['all', [0, 1, 2, 3, 4]],
      ['mine', [1, 2]],
      ['algorithms', [3]],
      ['practice', [0, 2]],
      ['contests', [4]],
    ],
  );
  assert.deepEqual(studyPlanGroups([]), []);
  assert.deepEqual(
    studyPlanGroups([plans[0]]).map(({ key }) => key),
    ['all', 'practice'],
  );
});
