import type { phases } from '../enums';

export interface ApiRuntime {
  entry: string;
  port: number;
}

export interface LabAction {
  action: 'take' | 'release' | 'submit' | 'reset' | 'connect';
  task?: string;
  sample?: string;
  url?: string;
  files?: string[];
  examples?: string[];
  language?: string;
  reflection?: string;
  runtime?: ApiRuntime;
  variation?: VariationAnswer;
}
export interface Variation {
  ticket: string;
  prompt: string;
}
export interface VariationAnswer {
  ticket: string;
  file: string;
  line: number;
  answer: string;
}
export interface Lesson {
  variation?: boolean;
  moduleId: string;
  title: string;
  brief: string;
  criteria: string[];
  tags: string[];
  kind: 'docs' | 'code' | 'test' | 'config' | 'sql';
  practice?: { accept: boolean; claim: string; why: string };
}
export interface LearningModule {
  id: string;
  title: string;
  tasks: string[];
}
export interface Course {
  modules: LearningModule[];
  lessons: Record<string, Lesson>;
  steps: string[];
  requires: Record<string, string>;
  related: [string, string][];
}
export interface LabLeader {
  rank: number;
  username: string;
  mine: boolean;
  solo: number;
  team: number;
  points: number;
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
    files?: string[];
    runtime?: ApiRuntime & {
      outcome?: 'ok' | 'start' | 'timeout' | 'status' | 'json' | 'shape' | 'fields' | 'unavailable';
      status?: number;
      count?: number;
    };
    citations?: Record<string, { file: string; line: number }>;
    feedback?: string;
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
  modules?: LearningModule[];
  lessons?: Record<string, Lesson>;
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

export interface AIRequest {
  id: number;
  run: number | null;
  task: string;
  purpose: 'mentor' | 'security' | 'evidence' | 'followUp' | 'visual' | 'browser';
  model: string;
  provider: 'codex' | 'openai';
  started: string;
  finished: string | null;
  state: 'completed' | 'pending' | 'incomplete' | 'invalid' | 'error';
  inputTokens: number | null;
  cachedTokens: number | null;
  outputTokens: number | null;
  reasoningTokens: number | null;
  writes: number;
  estimatedUsd: number | null;
}

export interface AIUsagePage {
  summary: {
    requests: number;
    active: number;
    minute: number;
    estimated: number;
    reserved: number;
    inputs: number;
    outputs: number;
    cached: number;
  };
  limits: { perMinute: number; perDay: number; concurrent: number; dailyUsd: number };
  next: number | null;
  requests: AIRequest[];
}
