import assert from 'node:assert/strict';
import test from 'node:test';
import { type ApiDailyTasks, mapDailyTasks } from './daily-tasks.mapper.ts';

const today: ApiDailyTasks = {
  streak: 8,
  maxStreak: 12,
  dailyTasks: ([1, 2, 3] as const).map((type) => ({
    type,
    description: String(type),
    kepcoin: type,
    total: 2,
    progress: 1,
    completed: false,
  })),
};

test('a previous streak and unfinished progress do not cover today', () => {
  const board = mapDailyTasks(today);
  assert.equal(board.streakSecured, false);
  assert.equal(board.setBonus, null);
  assert.equal(board.completedCount, 0);
  assert.equal(mapDailyTasks({ ...today, dailyTasks: [] }).streakSecured, false);
  assert.deepEqual(
    board.tasks.map((task) => task.kind),
    ['problem', 'test', 'challenge'],
  );
});

test('any completed task covers the day and all rewards remain visible', () => {
  for (const type of [1, 2, 3]) {
    const board = mapDailyTasks({
      ...today,
      dailyTasks: today.dailyTasks.map((task) => ({ ...task, completed: task.type === type })),
    });

    assert.equal(board.streakSecured, true);
    assert.equal(board.completedCount, 1);
    assert.deepEqual(
      board.tasks.map((task) => task.reward),
      [1, 2, 3],
    );
  }
});

test('completing the whole board keeps the server streak and record', () => {
  const board = mapDailyTasks({
    ...today,
    dailyTasks: today.dailyTasks.map((task) => ({ ...task, completed: true })),
  });
  assert.equal(board.completedCount, 3);
  assert.equal(board.streakSecured, true);
  assert.equal(board.streak, 8);
  assert.equal(board.maxStreak, 12);
});

test('personal tasks are ordered by effort and one completion secures only the streak', () => {
  const tiers = ['hard', 'easy', 'medium'] as const;
  const rewards = [7, 1, 3];
  const board = mapDailyTasks({
    ...today,
    dailyTasks: today.dailyTasks.map((task, index) => ({
      ...task,
      tier: tiers[index],
      kepcoin: rewards[index],
      completed: task.type === 2,
    })),
    setBonus: { kepcoin: 5, awarded: false },
  });
  assert.deepEqual(
    board.tasks.map((task) => task.kind),
    ['test', 'challenge', 'problem'],
  );
  assert.deepEqual(
    board.tasks.map((task) => task.reward),
    [1, 3, 7],
  );
  assert.equal(board.completedCount, 1);
  assert.equal(board.streakSecured, true);
  assert.deepEqual(board.setBonus, { reward: 5, awarded: false });
});

test('a full board displays a paid bonus only when confirmed by the server', () => {
  for (const awarded of [false, true]) {
    const board = mapDailyTasks({
      ...today,
      dailyTasks: today.dailyTasks.map((task) => ({ ...task, completed: true })),
      setBonus: { kepcoin: 5, awarded },
    });
    assert.deepEqual(board.setBonus, { reward: 5, awarded });
    assert.equal(board.completedCount, 3);
    assert.equal(board.streak, today.streak);
  }
});
