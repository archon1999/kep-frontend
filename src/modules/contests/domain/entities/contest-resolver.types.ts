import type { ContestProblemInfo } from './contest-problem.entity';

export interface ResolverEntry {
  id: number;
  name: string;
  fullName?: string;
  avatar?: string | null;
  tieOrder: number;
  problems: ContestProblemInfo[];
  finalPoints: number;
  finalPenalties: number;
}

export interface ResolverData {
  problems: string[];
  rows: ResolverEntry[];
  resolutions: { id: number; problem: ContestProblemInfo }[];
}
