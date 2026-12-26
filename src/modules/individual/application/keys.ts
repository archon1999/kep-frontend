export const journalKey = (token: string, language: string) =>
  ['individual', token, language] as const;
