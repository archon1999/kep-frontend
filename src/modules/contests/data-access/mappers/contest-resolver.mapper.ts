import type { ResolverData, ResolverEntry } from '../../domain/entities/contest-resolver.types';
import { mapContestProblemInfo } from './contest-problem.mapper';

export interface ResolverDto {
  problems: string[];
  rows: (Omit<ResolverEntry, 'problems'> & { problems: unknown[] })[];
  resolutions: { id: number; problem: unknown }[];
}

export const mapResolver = (data: ResolverDto): ResolverData => ({
  problems: data.problems,
  rows: data.rows.map((row) => ({ ...row, problems: row.problems.map(mapContestProblemInfo) })),
  resolutions: data.resolutions.map(({ id, problem }) => ({
    id,
    problem: mapContestProblemInfo(problem),
  })),
});
