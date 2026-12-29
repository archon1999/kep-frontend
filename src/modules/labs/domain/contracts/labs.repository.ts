import type { HistoryPage, LabAction, MentorQuery, MentorReply, Workspace } from '../entities';

export interface LabsRepository {
  get(): Promise<Workspace>;
  history(task: string, before?: number, selected?: number): Promise<HistoryPage>;
  change(action: LabAction): Promise<Workspace>;
  photo(id: number): Promise<string>;
  ask(query: MentorQuery): Promise<MentorReply>;
}
