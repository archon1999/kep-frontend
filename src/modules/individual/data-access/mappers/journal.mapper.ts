import { getIndividualAlias, resources } from 'app/routes/resources';
import { SITE_URL } from 'app/seo/routes';
import type { TrainingJournal } from 'shared/api/orval/generated/individual/index.schemas';
import {
  type Entry,
  type Journal,
  type Solution,
  type Task,
  type TaskGoal,
  perfectTestIds,
} from '../../domain';

// A mentor opts a manual goal into live counts via its KEP destination.
// Plain links (including links to the project list) keep their manual status.
function linkedGoal(href: string | undefined, target: number): TaskGoal | undefined {
  if (!href || !href.startsWith(SITE_URL + '/')) return;
  const { pathname, searchParams } = new URL(href);
  if (pathname === resources.Projects && searchParams.get('goal') === 'completed') {
    return { kind: 'projects' };
  }
  if (getIndividualAlias(pathname) && searchParams.get('tab') === 'tests') {
    const ids = perfectTestIds(searchParams.get('perfect'));
    if (ids.length === target) return { kind: 'perfect', ids };
  }
}

export const mapJournal = (data: TrainingJournal, token: string): Journal => {
  const solutions: Solution[] = data.solutions.map((s) => ({
    id: s.id,
    title: s.title,
    date: s.date,
    time: s.time,
    contestId: s.contestId ?? null,
    symbol: s.symbol,
    homework: s.homework,
    lesson: s.lesson ?? null,
  }));
  const glossary = data.glossary.map(({ name, meaning }) => ({ name, meaning }));
  const terms = new Map(glossary.map((term) => [term.name, term]));
  const entries: Entry[] = data.entries.map((item) => {
    const tasks: Task[] = item.tasks.map((task) => ({
      title: task.title,
      description: task.description,
      kind: task.kind,
      goal: task.kind === 'manual' ? linkedGoal(task.link?.url, task.target) : undefined,
      assignedOn: item.date,
      target: task.target,
      completed: task.completed ?? null,
      remindedOn: task.remindedOn ?? null,
      link: task.link ? { ...task.link } : null,
      problems: task.problems.map((p) => ({
        ...p,
        contestId: p.contestId ?? null,
        solvedOn: p.solvedOn ?? null,
      })),
    }));
    return {
      kind: item.kind,
      date: item.date,
      number: item.number ?? null,
      minutes: item.minutes ?? null,
      time: item.start && item.end ? item.start + '–' + item.end : '',
      place: item.place || '',
      mode: item.mode,
      project: item.project ? { ...item.project } : undefined,
      solutions: solutions.filter((s) =>
        item.number != null
          ? s.lesson === item.number
          : item.result != null && s.contestId === item.result.id,
      ),

      title: item.title,
      summary: item.summary,
      notes: item.notes ?? [],
      links: item.links ?? [],
      code: item.code ?? '',
      solved: item.solved,
      result: item.result ? { ...item.result, rank: item.result.rank ?? null } : null,
      terms: (item.terms ?? []).flatMap((name) => terms.get(name) ?? []),
      imageUrl: item.image
        ? (import.meta.env.VITE_API_URL || '') +
          '/api/individual/' +
          token +
          '/images/' +
          encodeURIComponent(item.image) +
          '/'
        : '',
      tasks,
      reminders: [],
    };
  });
  const reminders = entries.flatMap((entry) => entry.tasks).filter((task) => task.remindedOn);
  for (const entry of entries) {
    if (entry.kind === 'lesson')
      entry.reminders = reminders.filter((task) => task.remindedOn === entry.date);
  }
  return { entries, solutions, glossary, solved: data.solved, username: data.username };
};
