import type { Workspace } from '../entities/labs.types';

export type Project = 'solo' | 'team';
type Destination = { project?: string; task?: string; run?: string };

// The catalogue owns task IDs. Do not carry a run or a highlighted node
// across projects when opening incomplete or outdated shared links.
export function resolveLabPage(
  { steps, tickets }: Pick<Workspace, 'steps' | 'tickets'>,
  route: Destination,
  search: string,
  focus?: unknown,
) {
  const query = new URLSearchParams(route.project ? '' : search);
  const task = route.task || query.get('task') || '';
  const map = query.get('map') === '1';
  const node = query.get('node') || (map ? task : focus);
  const owner = (id: unknown): Project | undefined =>
    typeof id === 'string' && steps.includes(id)
      ? 'solo'
      : tickets.some((ticket) => ticket.key === id)
        ? 'team'
        : undefined;
  const project = route.project || query.get('project') || (map ? owner(node) : owner(task));
  if (project !== 'solo' && project !== 'team') return null;
  if (!map && task && owner(task) === project)
    return { project, task, run: route.run ?? query.get('run') ?? undefined } as const;
  return {
    project,
    focus: typeof node === 'string' && owner(node) === project ? node : undefined,
  } as const;
}

export function searchText(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['‘’ʻʼ`]/g, '')
    .replace(/[\s\u2010-\u2015_-]+/g, ' ')
    .trim();
}

type Course = Pick<Workspace, 'steps' | 'requires' | 'completed'>;

// Start with the earliest actionable step, including across module boundaries.
export function prerequisites({ steps, completed, requires }: Course, task: string) {
  const path: string[] = [];
  const seen = new Set([task]);
  let id = requires[task];
  while (id && !completed.includes(id)) {
    if (!steps.includes(id) || seen.has(id)) return [];
    seen.add(id);
    path.push(id);
    id = requires[id];
  }
  return path.reverse();
}

export function nextStep({ steps, completed, requires }: Course) {
  return (
    steps.find(
      (id) => !completed.includes(id) && (!requires[id] || completed.includes(requires[id])),
    ) || steps[steps.length - 1]
  );
}
