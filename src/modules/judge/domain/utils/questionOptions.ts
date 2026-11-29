import type { Lang, Option } from '../index';

export const isChoiceQuestion = (type?: number | string) => [1, 2].includes(Number(type ?? 1));

export function optionsForTextAnswer(options: Option[]): Option[] {
  const answers = options.filter((option) => option.correct);
  return answers.length ? answers : [{ text: {}, correct: true }];
}

export function suggestedDistractors(
  existing: Option[],
  language: Lang,
  suggestion: string,
): Option[] {
  const seen = new Set(existing.map((option) => option.text[language]?.trim().toLowerCase()));
  const additions: Option[] = [];
  for (const line of suggestion.split('\n')) {
    if (existing.length + additions.length >= 12) break;
    const value = line.trim();
    const key = value.toLowerCase();
    if (value && Array.from(value).length <= 255 && !seen.has(key)) {
      additions.push({ text: { [language]: value }, correct: false });
      seen.add(key);
    }
  }
  return additions;
}
