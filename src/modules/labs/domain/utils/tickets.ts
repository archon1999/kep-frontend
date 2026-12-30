import type { Ticket, Workspace } from '../entities/labs.types';

export function missingIssues({ tickets }: Pick<Workspace, 'tickets'>, ticket: Ticket) {
  return (ticket.site?.requires ?? []).filter(
    (key) => !tickets.some((item) => item.key === key && item.done),
  );
}

export function badge(data: Pick<Workspace, 'tickets'>, item: Ticket) {
  if (item.done) return 'complete';
  if (missingIssues(data, item).length) return 'waiting';
  return item.mine ? 'assigned' : item.taken ? 'taken' : 'free';
}

export function nextTicket(data: Pick<Workspace, 'tickets'>, tickets = data.tickets) {
  return (
    tickets.find((t) => badge(data, t) === 'assigned') ||
    tickets.find((t) => badge(data, t) === 'free') ||
    tickets.find((t) => !t.done) ||
    tickets[0]
  );
}
