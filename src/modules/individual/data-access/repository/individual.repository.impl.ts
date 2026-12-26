import { getIndividualAlias } from 'app/routes/resources';
import { getTraining } from 'shared/api/orval/generated/individual';
import type { IndividualRepository } from '../../domain';
import { mapJournal } from '../mappers';

const api = getTraining();

export const individualRepository: IndividualRepository = {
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
