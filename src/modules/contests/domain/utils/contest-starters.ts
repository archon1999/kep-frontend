import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import { ContestType } from '../enums/contest.enums.ts';

const sizeScored = new Set<ContestType>([
  ContestType.CodeGolf,
  ContestType.LessCode,
  ContestType.LessLine,
]);

// Reading the input is part of the score here. Keep non-I/O scaffolds such as function stubs.
export function contestEditorProblem<
  T extends Pick<ProblemDetail, 'sampleTests' | 'availableLanguages'>,
>(problem: T | undefined, type: ContestType | undefined): T | undefined {
  if (!problem || !type) return undefined;
  if (!sizeScored.has(type) || !problem.sampleTests.some(({ input }) => input.trim()))
    return problem;
  return {
    ...problem,
    availableLanguages: problem.availableLanguages.map((item) => ({ ...item, codeTemplate: '' })),
  };
}
