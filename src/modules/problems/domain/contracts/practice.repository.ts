import type { ResumeProblem } from '../entities/problem.entity';

export interface PracticeRepository {
  getResumeProblem(): Promise<ResumeProblem | null>;
}
