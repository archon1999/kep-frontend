import type { Kind, Lang, Role } from '../enums';

export type LocalText = Partial<Record<Lang, string>>;
export type Program = { lang: string; source: string };
export type Example = { input: string; output: string };
export type Option = { text: LocalText; correct: boolean };
export type Slot = { release?: number; catalog?: number; symbol: string; points: number };
export interface Fields {
  body?: LocalText;
  input?: LocalText;
  output?: LocalText;
  time?: number;
  memory?: number;
  difficulty?: number;
  public?: boolean;
  samples?: Example[];
  cases?: Example[];
  reference?: Program;
  wrong?: Program;
  validator?: Program;
  generator?: Program;
  oracle?: Program;
  invalid?: string;
  type?: number;
  options?: Option[];
  chapter?: number | null;
  bank?: boolean;
  start?: string;
  end?: string;
  private?: boolean;
  format?: string;
  participation?: number;
  slots?: Slot[];
  count?: number;
  seconds?: number;
  mode?: number;
  pool?: number[];
  chapters?: number[];
}
export interface Team {
  id: number;
  name: string;
  allowAi: boolean;
}
export interface Teams {
  teams: Team[];
  create: boolean;
}
export interface Row {
  id: number;
  workspace: number;
  title: string;
  kind: Kind;
  author: string;
  state: string;
  version: number;
  updated: string;
}
export interface Event {
  actor: string;
  action: string;
  note: string;
  version: number;
  date: string;
}
export type CaseResult = {
  group: 'sample' | 'hidden' | 'generated';
  index: number;
  referenceTimeMs?: number;
  referenceMemoryMb?: number;
} & Partial<Record<'reference' | 'wrong' | 'oracle' | 'validator' | 'generator', number>>;
export interface Report {
  status?: string;
  errors?: unknown;
  total?: number;
  caught?: number[];
  caseResults?: CaseResult[];
}
export interface Item extends Row {
  actions: string[];
  data: Fields | null;
  validation: Report;
  versions: number[];
  live: number | null;
  history: Event[];
  reviewFeedback?: { reviewer: string; version: number; note: string } | null;
}
export interface Board {
  items: (Row & { starts?: string | null; next?: string })[];
  create: Kind[];
  manage: boolean;
}
export interface Source {
  id: number;
  title: string;
  version?: number;
}
export interface CatalogCandidate extends Source {
  supported: boolean;
}
export interface CatalogSource extends Source {
  source: number;
  fingerprint: string;
}
export interface Library {
  catalog: CatalogSource[];
  releases: Source[];
  chapters: Source[];
}
export interface Member {
  id: number;
  username: string;
  role: Role;
  material: number | null;
}
export interface RejudgeAttempt {
  id: number;
  contestant: string;
  problem: string;
  verdict: string;
  version: number;
  updated: string;
  ready: boolean;
}
export interface Proposal {
  version: number;
  field: 'body' | 'input' | 'output';
  language: Lang;
  task: string;
  suggestion: string;
}
export type Snapshot = { title: string; data: Fields; version: number };
