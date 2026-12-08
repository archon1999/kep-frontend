import { Verdicts } from '../entities/problem.entity.ts';
import type { CustomRunResult, CustomTestResult } from '../entities/workspace.types.ts';

export const getCustomRunResult = ({
  verdict,
  output = '',
  error,
  time,
  memory,
}: CustomTestResult): CustomRunResult => {
  const limit =
    verdict === Verdicts.TimeLimitExceeded
      ? 'TLE'
      : verdict === Verdicts.MemoryLimitExceeded
        ? 'MLE'
        : undefined;
  // Preserve stdout, including significant whitespace, when copying a run.
  if (error && !limit) {
    output += (output && !output.endsWith('\n') ? '\n' : '') + error;
  }
  return { output, time, memory, limit };
};
