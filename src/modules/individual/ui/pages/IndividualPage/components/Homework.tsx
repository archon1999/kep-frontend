import { getResourceById, getResourceByParams, resources } from 'app/routes/resources';
import { type Entry, type Task, summarize, taskStatus } from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export function ProgressBar({ task }: { task: Task }) {
  const { t } = useJournalText();
  const { completed, target } = task;
  if (completed === null || target <= 1) return null;
  return (
    <div className="ij-meter">
      <div
        role="progressbar"
        className="ij-track"
        aria-label={task.title}
        aria-valuenow={completed}
        aria-valuemin={0}
        aria-valuemax={target}
      >
        <span style={{ width: (100 * completed) / target + '%' }} />
      </div>
      <strong aria-label={t('exerciseProgress', { done: completed, all: target })}>
        {completed}/{target}
      </strong>
    </div>
  );
}

function Exercises({ task }: { task: Task }) {
  const { t, date } = useJournalText();
  return (
    <details className="ij-exercises">
      <summary>
        {t('exercises')} <IconifyIcon icon="lucide:chevron-down" width={15} />
      </summary>
      {task.problems.map((p) => {
        const href = p.contestId
          ? getResourceByParams(resources.ContestProblem, { id: p.contestId, symbol: p.symbol })
          : getResourceById(resources.Problem, p.id);
        return (
          <a
            className="ij-exercise"
            key={p.id}
            target="_blank"
            rel="noopener noreferrer"
            href={href}
          >
            <strong>{p.symbol || '#' + p.id}</strong>
            <span>{p.title}</span>
            <small className={p.solvedOn ? 'ij-done' : ''}>
              <IconifyIcon icon={p.solvedOn ? 'lucide:check' : 'lucide:circle'} width={15} />
              {p.solvedOn ? (
                <>
                  {p.solvedOn < task.assignedOn && t('before') + ' · '}
                  {date(p.solvedOn, false, true)}
                </>
              ) : (
                t('open')
              )}
            </small>
          </a>
        );
      })}
    </details>
  );
}

export function TaskList({ tasks }: { tasks: Task[] }) {
  const { t, date } = useJournalText();
  return (
    <div className="ij-task-list">
      {tasks.map((task) => {
        const status = taskStatus(task);
        return (
          <div key={task.title} className="ij-task">
            <div className="ij-task-title">
              <strong>{task.title}</strong>
              <span className={'ij-status ij-' + status}>
                <IconifyIcon
                  icon={
                    status === 'done'
                      ? 'lucide:circle-check'
                      : status === 'open'
                        ? 'lucide:circle-dashed'
                        : 'lucide:circle-help'
                  }
                  width={15}
                />
                {t(status)}
              </span>
            </div>
            {task.description && <p>{task.description}</p>}
            {task.remindedOn && (
              <small>
                {t('assigned', { date: date(task.assignedOn) })} ·{' '}
                {t('reminder', { date: date(task.remindedOn) })}
              </small>
            )}
            <ProgressBar task={task} />
            {!!task.problems.length && <Exercises task={task} />}
            {task.link && (
              <a className="ij-link" href={task.link.url} target="_blank" rel="noreferrer">
                {task.link.title}
                <IconifyIcon icon="lucide:arrow-up-right" width={16} />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Homework({
  entries,
  onSelect,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
}) {
  const { t, label, date } = useJournalText();
  const { tasks, done, active, unknown } = summarize(entries);
  if (!tasks.length) return <p>{t('noTasks')}</p>;
  return (
    <>
      <div className="ij-task-totals" aria-label={t('progress')}>
        <span className="ij-open">
          {t('open')} <b>{active.length}</b>
        </span>
        <span className="ij-done">
          {t('done')} <b>{done}</b>
        </span>
        <span>
          {t('unknown')} <b>{unknown}</b>
        </span>
      </div>
      {entries
        .filter((e) => e.tasks.length)
        .reverse()
        .map((e) => (
          <article className="ij-paper ij-group" key={e.date}>
            <button className="ij-group-header" type="button" onClick={() => onSelect(e)}>
              {date(e.date)} · {label(e)}
              <IconifyIcon icon="lucide:arrow-up-right" width={18} />
            </button>
            <TaskList tasks={e.tasks} />
          </article>
        ))}
    </>
  );
}
