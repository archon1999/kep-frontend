import type { RecapSummary, YearRecap } from 'modules/users/domain/entities/yearRecap';
import { instance } from 'shared/api/http/axiosInstance';

const endpoint = '/api/users/me/recap/2026/';

export const yearRecapClient = {
  summary: async () =>
    (await instance.get<RecapSummary>(endpoint, { params: { summary: 1 } })).data,
  details: async (username: string) =>
    (await instance.get<YearRecap>(`/api/users/recap/2026/${encodeURIComponent(username)}/`)).data,
};
