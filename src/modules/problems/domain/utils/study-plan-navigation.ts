import type { StudyPlanDay } from '../entities/problem.entity';

export function getStudyPlanNeighbors(days: StudyPlanDay[], problemId: number) {
  const entries = days.flatMap((day) =>
    day.problems.map((problem) => ({ id: problem.id, day: day.day })),
  );
  const index = entries.findIndex((entry) => entry.id === problemId);
  return {
    day: entries[index]?.day,
    previous: index > 0 ? entries[index - 1].id : undefined,
    next: index >= 0 ? entries[index + 1]?.id : undefined,
  };
}

export function getStudyPlanReadingPosition(days: StudyPlanDay[], requestedDay: string | null) {
  const unfinished = days.find((day) =>
    day.problems.some((problem) => !problem.userInfo?.hasSolved),
  );
  const nextProblem = unfinished?.problems.find((problem) => !problem.userInfo?.hasSolved);
  const selectedDay =
    days.find((day) => String(day.day) === requestedDay) ??
    unfinished ??
    days.find((day) => day.problems.length > 0) ??
    days[0];

  return { selectedDay, nextProblem };
}
