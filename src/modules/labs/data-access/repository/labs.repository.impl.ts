import { instance } from 'shared/api/http/axiosInstance';
import type { LabsRepository, Workspace } from '../../domain';
import { readWorkspace } from '../mappers';

const route = '/api/labs/';
export const labsRepository: LabsRepository = {
  async get() {
    return readWorkspace((await instance.get<Workspace>(route)).data);
  },
  async change(action) {
    return readWorkspace((await instance.post<Workspace>(route, action)).data);
  },
  async photo(id) {
    const { data } = await instance.get<{ png: string }>(route + 'shots/' + id + '/');
    return 'data:image/png;base64,' + data.png;
  },
};
