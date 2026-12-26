import { Button } from '@mui/material';
import { resources } from 'app/routes/resources';
import type { Entry, summarize } from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { ProgressBar } from './Homework';

export function CurrentTask({
  summary,
  onTasks,
}: {
  summary: ReturnType<typeof summarize>;
  onTasks: () => void;
}) {
  const { t, date } = useJournalText();
  const { active, tasks, unknown, done } = summary;
  const current = active[active.length - 1];
  return (
    <section className="ij-paper ij-current">
      <div className="ij-kicker">
        <span className="ij-signal" />
        {t('current')}
      </div>
      {current ? (
        <>
          <h2>{current.title}</h2>
          <p>{current.description}</p>
          <ProgressBar task={current} />
          {current.remindedOn && (
            <small>
              <IconifyIcon icon="lucide:rotate-ccw" width={14} />
              {t('reminder', { date: date(current.remindedOn) })}
            </small>
          )}
          {current.link && (
            <Button
              variant="contained"
              fullWidth
              component="a"
              target="_blank"
              rel="noopener noreferrer"
              href={current.link.url}
              endIcon={<IconifyIcon icon="lucide:arrow-up-right" width={18} />}
            >
              {t('visit', { title: current.link.title })}
            </Button>
          )}
        </>
      ) : (
        <p>{t('noActive')}</p>
      )}
      <button className="ij-progress-link" type="button" onClick={onTasks}>
        <span>
          {t('review')} <IconifyIcon icon="lucide:arrow-right" width={16} />
        </span>
        <span className="ij-count">
          {done}/{tasks.length}
        </span>
      </button>
      {unknown > 0 && (
        <small>
          {t('unknown')} · {unknown}
        </small>
      )}
    </section>
  );
}

export function Achievement({
  entries,
  onSelect,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
}) {
  const { t, date } = useJournalText();
  const final = entries.find((e) => e.result?.youngest);
  if (!final) return null;
  return (
    <section className="ij-paper ij-revo">
      <div className="ij-kicker">
        <IconifyIcon icon="lucide:award" width={18} />
        {t('award')}
      </div>
      <div className="ij-cup" aria-hidden="true">
        <svg viewBox="0 0 84 72" fill="currentColor" shapeRendering="crispEdges">
          <path
            fill="#bc7c32"
            d="M29 14H12v17h5v6h5v5h14v-7H24v-5h-5V20h10zm26 0h17v17h-5v6h-5v5H48v-7h12v-5h5V20H55zM37 39h10v15h8v5H29v-5h8z"
          />
          <path
            fill="#ffce76"
            d="M22 8h40v19h-4v9h-5v5h-6v5H37v-5h-6v-5h-5v-9h-4zM27 54h30v5H27z"
          />
          <path fill="#ffe9ab" d="M21 8h42v5H21zM27 15h6v13h-6zm4 13h5v6h-5zM39 46h4v8h-4z" />
          <path fill="#e5a348" d="M54 14h8v13h-4v9h-5v5h-7v-6h5v-7h3z" />
          <path fill="#83502b" d="M24 59h36v7H24zM39 20h5v4h5v4h-3v5l-5-3-5 3v-5h-3v-4h6z" />
          <path d="M8 40h3v4h4v3h-4v4H8v-4H4v-3h4zM72 4h3v3h3v3h-3v3h-3v-3h-3V7h3zM68 49h4v4h-4z" />
        </svg>
      </div>
      <h2>{t('youngest')}</h2>
      <p>
        {t('competitionName')} · {date(final.date)}
      </p>
      <div className="ij-results">
        {entries.map(
          (e) =>
            e.result && (
              <button type="button" key={e.result.id} onClick={() => onSelect(e)}>
                <span>{t(e === final ? 'final' : 'qualifier')}</span>
                <strong>{t('solves', { n: e.result.solved })}</strong>
                <IconifyIcon icon="lucide:chevron-right" width={16} />
              </button>
            ),
        )}
      </div>
      <a className="ij-link" href={resources.RevoFinalWinners} target="_blank" rel="noreferrer">
        {t('awards')}
        <IconifyIcon icon="lucide:arrow-up-right" width={16} />
      </a>
    </section>
  );
}
