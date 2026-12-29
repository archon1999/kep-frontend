export const phases = ['queued', 'running', 'passed', 'failed', 'inconclusive', 'error'] as const;
export const active = (state: string) => state === 'queued' || state === 'running';
