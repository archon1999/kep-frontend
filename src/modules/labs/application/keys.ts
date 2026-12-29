export const labKey = (user?: string) => (user ? (['labs', user] as const) : null);
