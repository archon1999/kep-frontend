import { AdminChoiceOption } from 'modules/admin/shared/domain/types.ts';
import type { ContestAccess } from 'modules/contests/domain/enums/contest.enums';

export interface AdminContestProblem {
  id?: number;
  problemId: number;
  problemTitle?: string;
  symbol: string;
  ball: number;
  delta?: number | null;
}

export interface AdminContest {
  id: number;
  creator?: number;
  creatorUsername?: string;
  title: string;
  description?: string;
  descriptionUz?: string;
  descriptionEn?: string;
  descriptionRu?: string;
  startTime: string;
  finishTime: string;
  freezeMinutes: number;
  unfreezeAt: string | null;
  type: string;
  category: number;
  participationType: number;
  registrationType: ContestAccess;
  problemsVisibility: ContestAccess;
  isRated: boolean;
  private: boolean;
  privateLink?: string | null;
  problems: AdminContestProblem[];
  logoUrl?: string | null;
  ogImageUrl?: string | null;
  created?: string;
}

export type AdminContestPayload = Omit<
  AdminContest,
  'id' | 'creatorUsername' | 'logoUrl' | 'ogImageUrl' | 'created'
>;

export interface AdminContestMeta {
  types: AdminChoiceOption<string>[];
  categories: AdminChoiceOption<number>[];
  participationTypes: AdminChoiceOption<number>[];
}
