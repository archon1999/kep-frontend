import { type ResumeProblem, Verdicts } from '../../domain/entities/problem.entity.ts';

export function mapResumeProblem(data: unknown): ResumeProblem | null {
  if (!data || typeof data !== 'object' || !('problem' in data)) return null;
  const problem = data.problem;
  if (!problem || typeof problem !== 'object') return null;
  const { id, title, lang, verdict } = problem as Partial<ResumeProblem>;
  if (
    typeof id !== 'number' ||
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    typeof title !== 'string' ||
    !title.trim() ||
    typeof lang !== 'string' ||
    !lang.trim() ||
    typeof verdict !== 'number' ||
    !Verdicts[verdict] ||
    verdict <= Verdicts.Accepted ||
    verdict === Verdicts.FakeAccepted
  )
    return null;

  return { id, title, lang, verdict };
}
