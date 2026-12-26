import type {
  ClassificationGroup,
  QuestionState,
  TestPassQuestion,
} from '../entities/test-pass.types.ts';
import { QuestionType } from '../enums/question-type.enum.ts';

export const randomInt = (lower: number, upper: number) =>
  Math.floor(Math.random() * (upper - lower + 1)) + lower;

export const randomChoice = <T>(items: T[]): T => {
  if (!items.length) {
    return items[0];
  }

  const index = randomInt(0, items.length - 1);
  return items[index];
};

export const randomShuffle = <T>(items: T[]): T[] => {
  const shuffled = [...items];

  for (let currentIndex = shuffled.length - 1; currentIndex > 0; currentIndex -= 1) {
    const randomIndex = randomInt(0, currentIndex);
    [shuffled[currentIndex], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[currentIndex],
    ];
  }

  return shuffled;
};

const sameItems = (items: unknown, expected: string[]): items is string[] => {
  if (!Array.isArray(items) || items.length !== expected.length) return false;
  const values = [...items].sort();
  return [...expected].sort().every((value, i) => values[i] === value);
};

export const buildInitialState = (question: TestPassQuestion): QuestionState => {
  const saved = question.savedArrangement;
  switch (question.type) {
    case QuestionType.SingleChoice:
      return {
        type: QuestionType.SingleChoice,
        selectedOption: question.options?.findIndex((option) => option.selected) ?? -1,
      };
    case QuestionType.MultipleChoice:
      return {
        type: QuestionType.MultipleChoice,
        selectedOptions:
          question.options?.reduce<number[]>((acc, option, index) => {
            if (option.selected) {
              acc.push(index);
            }
            return acc;
          }, []) ?? [],
      };
    case QuestionType.TextInput:
    case QuestionType.CodeInput:
      return {
        type: question.type,
        value: question.input ?? '',
      };
    case QuestionType.Conformity: {
      const options = question.options ?? [];
      const left = options.map((option) => option.optionMain ?? '');
      const right = options.map((option) => option.optionSecondary ?? '');
      if (sameItems(saved?.groupOne, left) && sameItems(saved?.groupTwo, right)) {
        return { type: question.type, groupOne: saved.groupOne, groupTwo: saved.groupTwo };
      }
      return { type: question.type, groupOne: randomShuffle(left), groupTwo: randomShuffle(right) };
    }
    case QuestionType.Ordering: {
      const values = (question.options ?? []).map(
        (option, index) =>
          option.option ?? option.optionSecondary ?? option.optionMain ?? `#${index + 1}`,
      );
      const ordering = sameItems(saved?.ordering, values) ? saved.ordering : randomShuffle(values);
      return { type: QuestionType.Ordering, ordering };
    }
    case QuestionType.Classification: {
      const optionKeys = Array.from(
        new Set((question.options ?? []).map((option) => option.optionMain ?? '').filter(Boolean)),
      );
      const stored = saved?.groups;
      if (
        Array.isArray(stored) &&
        stored.every((group) => Array.isArray(group?.values)) &&
        sameItems(
          stored.map(({ key }) => key),
          optionKeys,
        ) &&
        sameItems(
          stored.flatMap(({ values }) => values),
          (question.options ?? []).map((option) => option.optionSecondary ?? ''),
        )
      ) {
        return { type: question.type, groups: stored };
      }
      const groupsMap = new Map<string, string[]>();

      optionKeys.forEach((key) => groupsMap.set(key, []));

      (question.options ?? []).forEach((option, index) => {
        const fallbackKey = option.optionMain || `Group ${index + 1}`;
        const randomKey = randomChoice(optionKeys.length ? optionKeys : [fallbackKey]);
        const values = groupsMap.get(randomKey) ?? [];
        values.push(option.optionSecondary ?? '');
        groupsMap.set(randomKey, values);
      });

      const groups: ClassificationGroup[] = Array.from(groupsMap.entries()).map(
        ([key, values]) => ({
          key,
          values,
        }),
      );

      return { type: QuestionType.Classification, groups };
    }
    default:
      return { type: QuestionType.SingleChoice, selectedOption: -1 };
  }
};

export const formatRemainingTime = (milliseconds: number) => {
  const totalSeconds = Math.max(Math.floor(milliseconds / 1000), 0);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
    seconds: seconds.toString().padStart(2, '0'),
  };
};

// Links use the public question number, not the array offset or the question bank ID.
export const resolveQuestionIndex = (
  questions: Pick<TestPassQuestion, 'number' | 'answered'>[],
  requested: string | null,
) => {
  const position = questions.findIndex((q) => String(q.number) === requested);
  if (position >= 0) return position;
  if (requested !== null) return 0;
  return Math.max(
    0,
    questions.findIndex((q) => !q.answered),
  );
};
