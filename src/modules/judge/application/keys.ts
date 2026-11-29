export const judgeKey = (user: string | undefined, scope: string, id?: number) =>
  user && (id === undefined || id > 0) ? ['judge', user, scope, id ?? 0] : null;
