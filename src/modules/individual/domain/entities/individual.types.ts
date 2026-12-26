import type { EntryKind, TaskKind } from '../enums';

export type Term = { name: string; meaning: string };
export type Reading = { title: string; url: string };
export type Exercise = {
  id: number;
  title: string;
  symbol: string;
  contestId: number | null;
  solvedOn: string | null;
};
export type TaskGoal = { kind: 'projects' } | { kind: 'perfect'; ids: number[] };
export type Task = {
  goal?: TaskGoal;
  title: string;
  description: string;
  kind: TaskKind;
  assignedOn: string;
  remindedOn: string | null;
  target: number;
  completed: number | null;
  link: Reading | null;
  problems: Exercise[];
};
export type Result = { id: number; solved: number; rank: number | null; youngest: boolean };
export type Solution = {
  id: number;
  title: string;
  date: string;
  time: string;
  lesson: number | null;
  homework: boolean;
  contestId: number | null;
  symbol: string;
};
export interface Entry {
  mode?: 'onsite' | 'online';
  project?: Reading;
  solutions: Solution[];
  kind: EntryKind;
  number: number | null;
  date: string;
  time: string;
  minutes: number | null;
  place: string;
  title: string;
  summary: string;
  notes: string[];
  terms: Term[];
  links: Reading[];
  imageUrl: string;
  code: string;
  solved: number;
  result: Result | null;
  tasks: Task[];
  reminders: Task[];
}
export type Journal = {
  solutions: Solution[];
  username: string;
  solved: number;
  entries: Entry[];
  glossary: Term[];
};

export interface AssessmentAttempt {
  id: number;
  finished: string;
  solved: number;
  seconds: number;
  missed: number[];
}

export interface Assessment {
  id: number;
  title: string;
  description: string;
  minutes: number;
  total: number;
  active: number | null;
  available: string | null;
  retest: boolean;
  attempts: AssessmentAttempt[];
}

export type AssignedTests = { student: boolean; tests: Assessment[] };
