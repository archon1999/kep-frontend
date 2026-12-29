import type { Workspace } from '../../domain';

export function readWorkspace(data: Workspace): Workspace {
  if (!Array.isArray(data?.steps) || !Array.isArray(data?.runs) || !Array.isArray(data?.tickets))
    throw new Error('labs_response');
  return {
    ...data,
    runs: data.runs.map((run) => ({ ...run, report: run.report ?? {}, shots: run.shots ?? [] })),
  };
}
