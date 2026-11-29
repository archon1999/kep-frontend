import type { StudyPlanDay } from '../entities/problem.entity';

export function getStudyPlanNeighbors(days: StudyPlanDay[], problemId: number) {
  const ids = days.flatMap((day) => day.problems.map((problem) => problem.id));
  const index = ids.indexOf(problemId);
  return {
    previous: index > 0 ? ids[index - 1] : undefined,
    next: index >= 0 ? ids[index + 1] : undefined,
  };
}
