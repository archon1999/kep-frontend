import type { phases } from '../enums';

export interface LabAction {
  action: 'take' | 'release' | 'submit' | 'reset' | 'connect';
  task?: string;
  sample?: string;
  url?: string;
}
export interface Ticket {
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
  report: { reason?: string; engine?: string; checks?: Record<string, boolean> };
  shots: { id: number; name: string }[];
}
export interface Workspace {
  demo: boolean;
  ai: boolean;
  repository: string;
  teamRepository: string;
  development: string;
  production: string;
  steps: string[];
  completed: string[];
  tickets: Ticket[];
  runs: Run[];
}
