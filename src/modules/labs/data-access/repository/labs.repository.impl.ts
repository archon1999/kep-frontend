import { instance } from 'shared/api/http/axiosInstance';
import type {
  AIUsagePage,
  Course,
  HistoryPage,
  LabLeader,
  LabsRepository,
  MentorReply,
  Variation,
  Workspace,
} from '../../domain';
import { readWorkspace } from '../mappers';

const route = '/api/labs/';
export const labsRepository: LabsRepository = {
  async get() {
    return readWorkspace(
      (await instance.get<Workspace>(route, { params: { curriculum: 2 } })).data,
    );
  },
  async aiUsage(before) {
    return (await instance.get<AIUsagePage>(route + 'ai-usage/', { params: { before } })).data;
  },
  async course(language) {
    return (await instance.get<Course>(route + 'course/', { params: { language } })).data;
  },
  async leaders() {
    return (await instance.get<{ leaders: LabLeader[] }>(route + 'leaders/')).data.leaders;
  },
  async history(task, before, selected) {
    return (
      await instance.get<HistoryPage>(route + 'history/' + encodeURIComponent(task) + '/', {
        params: { before, selected },
      })
    ).data;
  },
  async ask(query) {
    return (await instance.post<MentorReply>(route + 'mentor/', query, { timeout: 95000 })).data;
  },
  async change(action) {
    return readWorkspace(
      (await instance.post<Workspace>(route, action, { params: { curriculum: 2 } })).data,
    );
  },
  async prepare(input) {
    const response = await instance.post<Variation>(route, { ...input, action: 'prepare' });
    return response.data;
  },
  async photo(id) {
    const { data } = await instance.get<{ png: string }>(route + 'shots/' + id + '/');
    return 'data:image/png;base64,' + data.png;
  },
};
