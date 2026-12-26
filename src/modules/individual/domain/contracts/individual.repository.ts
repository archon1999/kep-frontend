import type { Journal } from '../entities';

export interface IndividualRepository {
  get(token: string): Promise<Journal>;
}
