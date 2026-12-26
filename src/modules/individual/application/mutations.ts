import { individualRepository } from '../data-access';

export const startAssessment = (token: string, assessment: number, retest: boolean) =>
  individualRepository.start(token, assessment, retest);
