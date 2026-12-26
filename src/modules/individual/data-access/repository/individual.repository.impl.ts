import { getIndividualAlias } from 'app/routes/resources';
import { getTraining } from 'shared/api/orval/generated/individual';
import type { IndividualRepository } from '../../domain';
import { mapJournal } from '../mappers';

const api = getTraining();

export const individualRepository: IndividualRepository = {
  async tests(token) {
    const data = await api.individualTests(token);
    return {
      student: data.student,
      tests: data.tests.map((exam) => ({
        id: exam.id,
        title: exam.title,
        description: exam.description,
        minutes: exam.minutes,
        total: exam.total,
        retest: exam.retest,
        active: exam.active ?? null,
        available: exam.available ?? null,
        attempts: exam.attempts.map(({ id, finished, solved, seconds, missed }) => ({
          id,
          finished,
          solved,
          seconds,
          missed,
        })),
      })),
    };
  },
  async start(token, assessment, retest) {
    return (await api.startIndividualTest(token, { assessment, retest })).id;
  },
  async get(token) {
    if (
      (!token || getIndividualAlias('/' + token) !== token) &&
      !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(token)
    )
      throw { status: 404 };
    const data = await api.individualJournal(token);
    return mapJournal(data, token);
  },
};
