import { instance } from 'shared/api/http/axiosInstance';
import type { JudgeRepository } from '../../domain';
import { type TeamDto, mapTeam } from '../mappers';

const base = '/api/judge/';
const team = (id: number) => base + 'teams/' + id + '/';
const item = (id: number) => base + 'items/' + id + '/';
const rejudgeUrl = (id: number, attempt: number) => item(id) + 'attempts/' + attempt + '/rejudge/';
export const judgeRepository: JudgeRepository = {
  async teams() {
    const res = await instance.get<{ teams: TeamDto[]; create: boolean }>(base + 'teams/');
    return { ...res.data, teams: res.data.teams.map(mapTeam) };
  },
  async board(id) {
    return (await instance.get(team(id))).data;
  },
  async item(id) {
    return (await instance.get(item(id))).data;
  },
  async library(id) {
    return (await instance.get(item(id) + 'library/')).data;
  },
  async searchCatalog(id, query) {
    return (await instance.get(item(id) + 'catalog/', { params: { q: query } })).data;
  },
  async pinCatalog(row, problem) {
    return (await instance.post(item(row.id) + 'catalog/', { version: row.version, problem })).data;
  },
  async members(id) {
    return (await instance.get(team(id) + 'members/')).data;
  },
  async team(name, ai) {
    return (await instance.post(base + 'teams/', { name, allow_ai: ai })).data;
  },
  async setting(id, ai) {
    await instance.post(team(id) + 'members/', { allow_ai: ai });
  },
  async grant(id, username, role, material) {
    await instance.post(team(id) + 'members/', { username, role, material });
  },
  async revoke(id, grant) {
    await instance.delete(team(id) + 'members/' + grant + '/');
  },
  async create(id, kind, title, data) {
    return (await instance.post(team(id), { kind, title, data })).data;
  },
  async save(row, title, data, note = '') {
    return (await instance.put(item(row.id), { version: row.version, title, data, note })).data;
  },
  async action(row, action, note) {
    return (await instance.post(item(row.id) + action + '/', { version: row.version, note })).data;
  },
  async preview(row, answer) {
    return (await instance.post(item(row.id) + 'preview/', { version: row.version, answer })).data;
  },
  async version(id, number) {
    return (await instance.get(item(id) + 'versions/' + number + '/')).data;
  },
  async rejudgeTarget(id, attempt) {
    return (await instance.get(rejudgeUrl(id, attempt))).data;
  },
  async rejudge(id, target, note) {
    return (await instance.post(rejudgeUrl(id, target.id), { updated: target.updated, note })).data;
  },
  async assist(row, field, language, task) {
    return (
      await instance.post(
        item(row.id) + 'assist/',
        { version: row.version, field, language, task },
        { timeout: 40000 },
      )
    ).data;
  },
};
