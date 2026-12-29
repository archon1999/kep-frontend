import type { LabAction, Workspace } from '../entities';

export interface LabsRepository {
  get(): Promise<Workspace>;
  change(action: LabAction): Promise<Workspace>;
  photo(id: number): Promise<string>;
}
