import { axiosMutator } from 'shared/api/http/axiosMutator';
import type { PracticeRepository } from '../../domain/contracts/practice.repository';
import { mapResumeProblem } from '../mappers/resume.mapper';

export const practiceRepository: PracticeRepository = {
  async getResumeProblem() {
    const result = await axiosMutator<unknown>({ url: '/api/problems/resume/', method: 'GET' });
    return mapResumeProblem(result);
  },
};
