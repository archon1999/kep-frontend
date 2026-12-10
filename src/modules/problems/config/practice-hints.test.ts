import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { practiceHintIds, practiceHintLocale } from './practice-hints.ts';

test('practice hint locales accept region tags and fall back to English', () => {
  assert.equal(practiceHintLocale('uz-UZ'), 'uz');
  assert.equal(practiceHintLocale('ru_RU'), 'ru');
  assert.equal(practiceHintLocale('en'), 'en');
  assert.equal(practiceHintLocale('fr'), 'en');
});

for (const locale of ['uz', 'ru', 'en']) {
  test(`each indexed problem has two distinct plain-text hints in ${locale}`, () => {
    const path = new URL(
      `../../../app/locales/langs/${locale}/practice-hints.json`,
      import.meta.url,
    );
    const hints: Record<number, string[]> = JSON.parse(readFileSync(path, 'utf8'));
    assert.deepEqual(new Set(Object.keys(hints).map(Number)), practiceHintIds);
    assert.ok(practiceHintIds.has(6) && practiceHintIds.has(15));
    for (const [id, pair] of Object.entries(hints)) {
      assert.equal(pair.length, 2, id);
      assert.notEqual(pair[0], pair[1], id);
      for (const text of pair) {
        assert.ok(text.trim() && text === text.trim(), id);
        assert.doesNotMatch(text, /<[^>]+>|https?:\/\/|\{\{|\n/, id);
      }
    }
  });
}
