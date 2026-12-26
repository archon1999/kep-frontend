import { useState } from 'react';
import { Button, InputAdornment, TextField } from '@mui/material';
import { type Entry, type Term, taskStatus } from 'modules/individual/domain';
import { Terms, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';

export function Meta({ entry }: { entry: Entry }) {
  const { t, label, date } = useJournalText();
  return (
    <div className="ij-meta">
      <strong>{label(entry)}</strong>
      <span>{date(entry.date)}</span>
      {entry.time && (
        <span>
          <IconifyIcon icon="lucide:clock-3" width={14} />
          {entry.time}
        </span>
      )}
      {entry.place && (
        <span>
          <IconifyIcon
            icon={entry.place === 'Google Meet' ? 'lucide:video' : 'lucide:map-pin'}
            width={15}
          />
          {entry.place}
        </span>
      )}
      {!!entry.solved && !entry.result && (
        <span className="ij-done">
          <IconifyIcon icon="lucide:check-check" width={16} />
          {t('solves', { n: entry.solved })}
        </span>
      )}
    </div>
  );
}

export function Timeline({
  entries,
  onSelect,
}: {
  entries: Entry[];
  onSelect: (e: Entry) => void;
}) {
  const { t } = useJournalText();
  const [newest, setNewest] = useState(true);
  const ordered = newest ? [...entries].reverse() : entries;
  return (
    <>
      <div className="ij-order">
        <Button
          size="small"
          color="neutral"
          aria-label={t('order')}
          onClick={() => setNewest(!newest)}
          startIcon={
            <IconifyIcon
              icon={newest ? 'lucide:arrow-down-wide-narrow' : 'lucide:arrow-up-wide-narrow'}
              width={16}
            />
          }
        >
          {t(newest ? 'newFirst' : 'oldFirst')}
        </Button>
      </div>
      <ol className="ij-line">
        {ordered.map((entry, index) => {
          const tasks = entry.tasks;
          return (
            <li key={entry.date + entry.title} className={'ij-point ij-' + entry.kind}>
              <span aria-hidden="true" className="ij-marker">
                <IconifyIcon
                  icon={
                    entry.kind === 'lesson'
                      ? 'lucide:book-open'
                      : entry.kind === 'assignment'
                        ? 'lucide:list-checks'
                        : 'lucide:trophy'
                  }
                  width={16}
                />
              </span>
              <article className="ij-paper ij-lesson-card">
                <Meta entry={entry} />
                <h2>
                  <button type="button" className="ij-open-card" onClick={() => onSelect(entry)}>
                    {entry.title}
                    <IconifyIcon icon="lucide:chevron-right" width={20} />
                  </button>
                </h2>
                <p>{entry.summary}</p>
                <Terms
                  terms={entry.terms}
                  limit={index === 0 ? 5 : 4}
                  onMore={() => onSelect(entry)}
                />
                {(!!tasks.length || entry.result || !!entry.reminders.length) && (
                  <div className="ij-brief">
                    {entry.result && (
                      <span className="ij-done">
                        <IconifyIcon icon="lucide:trophy" width={15} />
                        {t('solves', { n: entry.result.solved })}
                        {entry.result.rank && ' · ' + t('rank', { n: entry.result.rank })}
                      </span>
                    )}
                    {!!tasks.length && (
                      <span>
                        <IconifyIcon icon="lucide:list-checks" width={17} />
                        {t('homework')} ·{' '}
                        {tasks.filter((task) => taskStatus(task) === 'done').length}/{tasks.length}
                      </span>
                    )}
                    {!!entry.reminders.length && (
                      <span>
                        <IconifyIcon icon="lucide:rotate-ccw" width={14} />
                        {t('reminded')}
                      </span>
                    )}
                  </div>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function Glossary({ terms }: { terms: Term[] }) {
  const { t } = useJournalText();
  const [query, setQuery] = useState('');
  const matches = terms
    .filter((term) =>
      (term.name + ' ' + term.meaning)
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="ij-dictionary">
      <TextField
        fullWidth
        value={query}
        size="small"
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('search')}
        slotProps={{
          htmlInput: { 'aria-label': t('search') },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <IconifyIcon icon="lucide:search" width={19} />
              </InputAdornment>
            ),
            endAdornment: <InputAdornment position="end">{matches.length}</InputAdornment>,
          },
        }}
      />
      {!matches.length && <p role="status">{t('empty')}</p>}
      <dl>
        {matches.map((term) => (
          <div className="ij-paper" key={term.name}>
            <dt>{term.name}</dt>
            <dd>{term.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
