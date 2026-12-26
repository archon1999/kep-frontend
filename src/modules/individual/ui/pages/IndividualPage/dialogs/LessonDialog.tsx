import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { Entry } from 'modules/individual/domain';
import { Terms, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ClipboardButton from 'shared/components/common/ClipboardButton';
import { TaskList } from '../components/Homework';
import { Meta } from '../components/Timeline';

export function LessonDialog({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const { t } = useJournalText();
  const { result } = entry;
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      aria-labelledby="ij-dialog-title"
      slotProps={{
        paper: {
          className: 'ij ij-dialog',
          sx: { m: { xs: 1.5, sm: 3 }, width: '100%', maxHeight: '90dvh' },
        },
      }}
    >
      <DialogTitle component="div">
        <div>
          <Meta entry={entry} />
          <h2 id="ij-dialog-title">{entry.title}</h2>
        </div>
        <IconButton aria-label={t('close')} onClick={onClose}>
          <IconifyIcon icon="lucide:x" width={22} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {result && (
          <div className="ij-result">
            <strong>
              {t('solves', { n: result.solved })}
              {result.rank && ' · ' + t('rank', { n: result.rank })}
            </strong>
            {result.youngest && <span>{t('youngest')}</span>}
            <a
              className="ij-link"
              href={getResourceById(resources.ContestStandings, result.id)}
              target="_blank"
              rel="noreferrer"
            >
              {t('standings')}
              <IconifyIcon icon="lucide:arrow-up-right" width={16} />
            </a>
          </div>
        )}
        <p className="ij-summary">{entry.summary}</p>
        {entry.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
        {entry.code && (
          <div className="ij-code">
            <div>
              {t('sample')}
              <ClipboardButton iconOnly text={entry.code} />
            </div>
            <pre>
              <code>{entry.code}</code>
            </pre>
          </div>
        )}
        {!!entry.tasks.length && (
          <section>
            <h3>{t('homework')}</h3>
            <TaskList tasks={entry.tasks} />
          </section>
        )}
        {!!entry.reminders.length && (
          <section>
            <h3>{t('reminded')}</h3>
            <TaskList tasks={entry.reminders} />
          </section>
        )}
        {!!entry.terms.length && (
          <section>
            <h3>{t('terms')}</h3>
            <small>{t('termHint')}</small>
            <Terms terms={entry.terms} />
          </section>
        )}
        {!!entry.links.length && (
          <section>
            <h3>{t('links')}</h3>
            {entry.links.map((link) => (
              <a
                className="ij-link"
                href={link.url}
                key={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.title}
                <IconifyIcon icon="lucide:arrow-up-right" width={16} />
              </a>
            ))}
          </section>
        )}
        {entry.imageUrl && (
          <img src={entry.imageUrl} alt={t('image')} referrerPolicy="no-referrer" loading="lazy" />
        )}
      </DialogContent>
    </Dialog>
  );
}
