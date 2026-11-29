import { judgeRepository } from '../data-access';

export const {
  item: loadItem,
  team,
  setting,
  grant,
  revoke,
  create,
  save,
  action,
  assist,
  rejudgeTarget,
  rejudge,
  preview,
  version,
  pinCatalog,
} = judgeRepository;
