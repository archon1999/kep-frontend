import { Box, Dialog, DialogContent, Link, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { Entry } from 'modules/individual/domain';
import { Count, Terms, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ClipboardButton from 'shared/components/common/ClipboardButton';
import DialogHeader from 'shared/components/common/DialogHeader';
import { TaskList } from '../components/Homework';
import { SolutionRows } from '../components/Solutions';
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
      slotProps={{ paper: { sx: { m: { xs: 1.5, sm: 3 }, width: 1, maxHeight: '90dvh' } } }}
    >
      <DialogHeader
        id="ij-dialog-title"
        title={entry.title}
        subtitle={<Meta entry={entry} />}
        onClose={onClose}
      />
      <DialogContent dividers>
        <Stack direction="column" gap={2}>
          {result && (
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={2}>
              {result.youngest && (
                <Typography color="warning.main" variant="body2" fontWeight={600}>
                  {t('youngest')}
                </Typography>
              )}
              <Link
                href={getResourceById(resources.ContestStandings, result.id)}
                target="_blank"
                rel="noreferrer"
                underline="hover"
                variant="body2"
              >
                {t('standings')} <IconifyIcon icon="mdi:arrow-top-right" />
              </Link>
            </Stack>
          )}
          <Typography fontWeight={500}>{entry.summary}</Typography>
          {entry.notes.map((note) => (
            <Typography key={note} color="text.secondary" sx={{ lineHeight: 1.65 }}>
              {note}
            </Typography>
          ))}
          {entry.code && (
            <Box
              sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.level1', minWidth: 0 }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ px: 2, py: 0.5, borderBottom: 1, borderColor: 'divider' }}
              >
                <Typography variant="body2" fontWeight={600}>
                  {t('sample')}
                </Typography>
                <ClipboardButton iconOnly text={entry.code} />
              </Stack>
              <Box
                component="pre"
                sx={{ p: 2, m: 0, overflowX: 'auto', fontSize: 13, lineHeight: 1.6 }}
              >
                <code>{entry.code}</code>
              </Box>
            </Box>
          )}
          {!!entry.solutions.length && (
            <section>
              <Typography variant="h6">
                {t(entry.number ? 'inClass' : 'solved')}
                <Count value={entry.solutions.length} />
              </Typography>
              <SolutionRows solutions={entry.solutions} compact />
            </section>
          )}
          {!!entry.tasks.length && (
            <section>
              <Typography variant="h6">
                {t('homework')}
                <Count value={entry.tasks.length} />
              </Typography>
              <TaskList tasks={entry.tasks} />
            </section>
          )}
          {!!entry.reminders.length && (
            <section>
              <Typography variant="h6">{t('reminded')}</Typography>
              <TaskList tasks={entry.reminders} />
            </section>
          )}
          {!!entry.terms.length && (
            <section>
              <Typography variant="h6">
                {t('terms')}
                <Count value={entry.terms.length} />
              </Typography>
              <Terms terms={entry.terms} />
            </section>
          )}
          {!!entry.links.length && (
            <Stack component="section" direction="column" gap={1} alignItems="flex-start">
              <Typography variant="h6">
                {t('links')}
                <Count value={entry.links.length} />
              </Typography>
              {entry.links.map((link) => (
                <Link
                  href={link.url}
                  key={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="body2"
                  underline="hover"
                >
                  {link.title} <IconifyIcon icon="mdi:arrow-top-right" />
                </Link>
              ))}
            </Stack>
          )}
          {entry.imageUrl && (
            <Box
              component="img"
              src={entry.imageUrl}
              alt={t('image')}
              referrerPolicy="no-referrer"
              loading="lazy"
              sx={{ width: 1, height: 'auto' }}
            />
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
