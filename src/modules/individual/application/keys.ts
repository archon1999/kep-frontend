export const journalKey = (token: string, language: string) =>
  ['individual', token, language] as const;

export const assessmentsKey = (token: string, username: string, language: string) =>
  ['individual-tests', token, username, language] as const;
