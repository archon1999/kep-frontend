import type {
  Board,
  CatalogCandidate,
  CatalogSource,
  Fields,
  Item,
  Library,
  Member,
  Proposal,
  RejudgeAttempt,
  Snapshot,
  Teams,
} from '../entities';
import type { Kind, Lang, Role } from '../enums';

export interface JudgeRepository {
  teams(): Promise<Teams>;
  board(id: number): Promise<Board>;
  item(id: number): Promise<Item>;
  library(id: number): Promise<Library>;
  searchCatalog(id: number, query: string): Promise<CatalogCandidate[]>;
  pinCatalog(item: Item, problem: number): Promise<CatalogSource>;
  members(id: number): Promise<Member[]>;
  team(name: string, ai: boolean): Promise<{ id: number }>;
  setting(id: number, ai: boolean): Promise<void>;
  grant(id: number, username: string, role: Role, material: number | null): Promise<void>;
  revoke(id: number, grant: number): Promise<void>;
  create(team: number, kind: Kind, title: string, data: Fields): Promise<Item>;
  save(item: Item, title: string, data: Fields, note?: string): Promise<Item>;
  action(item: Item, action: string, note: string): Promise<Item>;
  preview(item: Item, answer: string | number[]): Promise<{ correct: boolean }>;
  version(id: number, version: number): Promise<Snapshot>;
  rejudgeTarget(itemId: number, attemptId: number): Promise<RejudgeAttempt>;
  rejudge(itemId: number, target: RejudgeAttempt, note: string): Promise<Item>;
  assist(item: Item, field: string, language: Lang, task: string): Promise<Proposal>;
}
