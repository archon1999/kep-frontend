import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { resources } from 'app/routes/resources';
import type { LabAction, Project, Ticket, Workspace } from '../../../domain';

export type { Project };
export function labPath(project: Project, task?: string, run?: number | string) {
  if (!task) return generatePath(resources.LabsProject, { project });
  if (run !== undefined)
    return generatePath(resources.LabsRun, { project, task, run: String(run) });
  return generatePath(resources.LabsTask, { project, task });
}
export const labMapPath = (project: Project, focus?: string) =>
  labPath(project) + (focus ? '#' + encodeURIComponent(focus) : '');

export type Navigate = (project: Project, task?: string, run?: number) => void;
export type WorkProps = { data: Workspace; go: Navigate };
export type Actions = { busy: boolean; send: (request: LabAction) => Promise<boolean> };
export const git = 'https://github.com/';
export const jira = 'https://kepuz.atlassian.net';
export const board = jira + '/jira/software/projects/OLD/boards/3/backlog';
export { badge, nextStep, nextTicket } from '../../../domain';
export function useLabels(data?: Workspace) {
  const { t, i18n } = useTranslation();
  const tr = (key: string) => {
    if (data?.lessons && Object.hasOwnProperty.call(data.lessons, key))
      return data.lessons[key].title;
    if (key.endsWith('Text') && data?.lessons?.[key.slice(0, -4)])
      return data.lessons[key.slice(0, -4)].brief;
    return t('labs.' + key, { defaultValue: t('labs.unknown') });
  };
  const ticketCopy = (ticket: Ticket) => {
    const language = i18n.language.slice(0, 2);
    if (ticket.site) {
      const { copy } = ticket.site;
      return language === 'uz' || language === 'ru' ? copy[language] : copy.en;
    }
    return { title: ticket.key, description: '', criteria: [] };
  };
  const ticketLabel = (ticket: Ticket) =>
    ticket.site ? ticket.key + ' · ' + ticketCopy(ticket).title : ticket.key;
  const stamp = (date: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      day: '2-digit',
      month: i18n.language.startsWith('uz') ? '2-digit' : 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  return { tr, stamp, ticketCopy, ticketLabel };
}

const glyphs = {
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  back: 'M20 12H4m7-7-7 7 7 7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  down: 'm5 9 7 7 7-7',
  plus: 'M4 12h16M12 4v16',
  cross: 'M6 6l12 12m0-12L6 18',
  pass: 'm4 12 5 5L20 6',
  question: 'M9 9a3 3 0 1 1 4.5 2.6Q12 12.3 12 14m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  time: 'M12 6v6l3 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  solo: 'M3 4h18v16H3zM3 8h18M6 6h.1M9 6h.1M8 11l-2.5 3L8 17m8-6 2.5 3L16 17m-3-6-2 6',
  team: 'M5 8v8m14 0v-6q0-5-5-5h-3m3-3-3 3 3 3M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  layers: 'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
  panel: 'M3 4h18v16H3zM9 4v16m5-11 3 3-3 3',
  closePanel: 'M3 4h18v16H3zM9 4v16m8-11-3 3 3 3',
  list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  forward: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  branch:
    'M5 7v10m0-1q0-4 6-4t7-5M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  screen: 'M2 4h20v14H2zm6 17h8m-4-3v3',
  expand: 'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',
  target: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.01',
  photo: 'M3 3h18v18H3zM3 17l5-5 4 4 3-3 6 6M16 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
};
export function Glyph({ name, size = 18 }: { name: keyof typeof glyphs; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="lab-glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size > 24 ? 1.4 : 1.8}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={glyphs[name]} />
    </svg>
  );
}
export function Status({ state }: { state: string }) {
  const { tr } = useLabels();
  return (
    <span className={'lab-status ' + state}>
      <i aria-hidden="true" />
      {tr(state)}
    </span>
  );
}
export function External({ href, children }: { href: string; children: string }) {
  return (
    <a className="lab-external" href={href} target="_blank" rel="noreferrer">
      {children}
      <Glyph name="external" size={14} />
    </a>
  );
}
