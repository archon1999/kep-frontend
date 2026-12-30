import type {
  AIUsagePage,
  Course,
  HistoryPage,
  LabAction,
  LabLeader,
  MentorQuery,
  MentorReply,
  Variation,
  Workspace,
} from '../entities';

export interface LabsRepository {
  get(): Promise<Workspace>;
  aiUsage(before?: number): Promise<AIUsagePage>;
  course(language: string): Promise<Course>;
  leaders(): Promise<LabLeader[]>;
  history(task: string, before?: number, selected?: number): Promise<HistoryPage>;
  change(action: LabAction): Promise<Workspace>;
  prepare(action: LabAction): Promise<Variation>;
  photo(id: number): Promise<string>;
  ask(query: MentorQuery): Promise<MentorReply>;
}
