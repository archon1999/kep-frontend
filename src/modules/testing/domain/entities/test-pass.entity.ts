import { Test } from './test.entity.ts';

export interface TestPass {
  journal?: string;
  id: number;
  started: string;
  finished?: string;
  test: Test;
}
