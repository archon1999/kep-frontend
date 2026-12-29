import type { phases } from '../enums';

export interface LabAction {
  action: 'take' | 'release' | 'submit' | 'reset' | 'connect';
  task?: string;
  sample?: string;
  url?: string;
}
export interface Ticket {
  origin?: string;
  key: string;
  kind: string;
  taken: boolean;
  mine: boolean;
  done: boolean;
  pr: string;
}
export interface Run {
  id: number;
  state: (typeof phases)[number];
  task: string;
  stage: string;
  sample: string;
  commit: string;
  created: string;
  repository: string;
  pr: string;
  report: {
    reason?: string;
    engine?: string;
    checks?: Record<string, boolean>;
    observations?: {
      expected: number;
      wrong: number;
      wrongResponse: string;
      correctResponse: string;
    };
  };
  shots: { id: number; name: string }[];
}
export interface Workspace {
  sampleProgress?: Record<string, string[]>;
  demo: boolean;
  ai: boolean;
  repository: string;
  teamRepository: string;
  development: string;
  production: string;
  steps: string[];
  requires: Record<string, string>;
  related: [string, string][];
  completed: string[];
  tickets: Ticket[];
  runs: Run[];
}

export interface HistoryPage {
  runs: Run[];
  next: number | null;
  selected: Run | null;
}
export type MentorMode = 'test' | 'plan' | 'connect' | 'ask';
export interface MentorQuery {
  run?: number;
  question?: string;
  task: string;
  language: string;
  mode: MentorMode;
}
export interface MentorReply {
  hint: string;
  related: string[];
}
