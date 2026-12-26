import type { AssignedTests, Journal } from '../entities';

export interface IndividualRepository {
  tests(token: string): Promise<AssignedTests>;
  start(token: string, assessment: number, retest: boolean): Promise<number>;
  get(token: string): Promise<Journal>;
}
