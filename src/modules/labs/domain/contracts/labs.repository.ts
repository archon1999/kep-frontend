import type { LabAction, MentorQuery, MentorReply, Workspace } from '../entities';

export interface LabsRepository {
  get(): Promise<Workspace>;
  change(action: LabAction): Promise<Workspace>;
  photo(id: number): Promise<string>;
  ask(query: MentorQuery): Promise<MentorReply>;
}
