import { useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import { Box, Button, IconButton, Skeleton, Stack, Tooltip } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getIndividualAlias, resources } from 'app/routes/resources';
import { contentInsetSx } from 'app/theme/styles/content';
import { useJournal, useJournalProgress } from 'modules/individual/application';
import { type Entry, type Journal, summarize } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import FramedPage from 'shared/components/sections/common/FramedPage';
import { Assessments } from './components/Assessments';
import { Glossary } from './components/Glossary';
import { Header } from './components/Header';
import { Achievement, CurrentTasks, Project } from './components/Highlights';
import { Homework } from './components/Homework';
import { Solutions } from './components/Solutions';
import { Timeline } from './components/Timeline';
import { LessonDialog } from './dialogs/LessonDialog';

const sections = ['timeline', 'tasks', 'tests', 'solutions', 'dictionary'] as const;
type Section = (typeof sections)[number];

const JournalView = ({ journal, token }: { journal: Journal; token: string }) => {
  const { t } = useJournalText();
  const [params, setParams] = useSearchParams();
  const section = sections.find((key) => key === params.get('tab')) ?? 'timeline';
  const setSection = (key: Section) =>
    setParams(key === 'timeline' ? {} : { tab: key }, { replace: true, preventScrollReset: true });
  const { currentUser, isAuthLoading } = useAuth();
  const { tests, entries } = useJournalProgress(journal, token, currentUser?.username);
  const [newest, setNewest] = useState(true);
  const [selected, setSelected] = useState<Entry | null>(null);
  const summary = summarize(entries);
  const selectedEntry =
    selected && entries.find((e) => e.date === selected.date && e.title === selected.title);
  const project = [...entries].reverse().find((e) => e.project)?.project;
  const linkedLesson = entries.find(
    (e) => e.kind === 'lesson' && e.number === Number(params.get('lesson')),
  );
  const counts = {
    tests: tests.data?.tests.length,
    timeline: summary.lessons.length,
    tasks: summary.tasks.length,
    solutions: journal.solutions.length,
    dictionary: journal.glossary.length,
  };
  const showTasks = () => {
    setSection('tasks');
    requestAnimationFrame(() =>
      document.getElementById('journal-sections')?.scrollIntoView({ block: 'start' }),
    );
  };
  return (
    <>
      <Header journal={journal} summary={summary} onSelect={setSelected} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(344px,32%)' },
          gridTemplateAreas: {
            xs: section === 'timeline' ? '"side" "main"' : '"main" "side"',
            md: '"main side"',
          },
          alignItems: 'stretch',
        }}
      >
        <Box
          component="section"
          id="journal-sections"
          sx={{
            gridArea: 'main',
            scrollMarginTop: 'var(--kep-header-height)',
            minWidth: 0,
            borderRight: { md: 1 },
            borderColor: { md: 'divider' },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap={1.5}
            component="nav"
            sx={{
              ...contentInsetSx,
              py: { xs: 1.5, sm: 0 },
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <ResponsiveTabs<Section>
              value={section}
              onChange={setSection}
              ariaLabel={t('title')}
              containerSx={{ flex: 1, minWidth: 0 }}
              items={sections.map((key) => ({
                value: key,
                label: (
                  <span>
                    {t(key)}
                    {counts[key] !== undefined && <Count value={counts[key]} />}
                  </span>
                ),
                tabProps: {
                  id: 'ij-tab-' + key,
                  'aria-controls': 'ij-panel',
                  'aria-label': counts[key] === undefined ? t(key) : t(key) + ' ' + counts[key],
                },
              }))}
            />
            {section === 'timeline' && (
              <Tooltip title={t(newest ? 'newFirst' : 'oldFirst')}>
                <IconButton
                  aria-label={t('order') + ' · ' + t(newest ? 'newFirst' : 'oldFirst')}
                  onClick={() => setNewest(!newest)}
                  size="small"
                  sx={{ color: 'text.secondary' }}
                >
                  <IconifyIcon
                    icon={newest ? 'mdi:sort-calendar-descending' : 'mdi:sort-calendar-ascending'}
                    width={20}
                  />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
          <Box id="ij-panel" role="tabpanel" aria-label={t(section)}>
            {section === 'timeline' && (
              <Timeline
                entries={entries}
                solutions={journal.solutions}
                onSelect={setSelected}
                newest={newest}
                latestLesson={summary.latestLesson}
              />
            )}
            {section === 'tasks' && <Homework entries={entries} onSelect={setSelected} />}
            {section === 'tests' && (
              <Assessments
                key={currentUser?.username}
                token={token}
                data={tests.data}
                busy={isAuthLoading || tests.isLoading}
                signedIn={!!currentUser}
                error={tests.error}
                retry={() => void tests.mutate()}
              />
            )}
            {section === 'solutions' && <Solutions solutions={journal.solutions} />}
            {section === 'dictionary' && <Glossary terms={journal.glossary} />}
          </Box>
        </Box>
        <Box component="aside" sx={{ gridArea: 'side', minWidth: 0 }}>
          {project && <Project project={project} />}
          {section === 'timeline' ? (
            <CurrentTasks
              tasks={summary.current}
              onTasks={showTasks}
              onDetails={(task) => setSelected(entries.find((e) => e.tasks.includes(task)) ?? null)}
            />
          ) : (
            <Achievement entries={summary.results} onSelect={setSelected} />
          )}
        </Box>
      </Box>
      {linkedLesson ? (
        <LessonDialog
          entry={linkedLesson}
          onClose={() => {
            const next = new URLSearchParams(params);
            next.delete('lesson');
            setParams(next, { replace: true, preventScrollReset: true });
          }}
        />
      ) : (
        selectedEntry && <LessonDialog entry={selectedEntry} onClose={() => setSelected(null)} />
      )}
    </>
  );
};

export default function IndividualPage() {
  const { pathname } = useLocation();
  const { token = getIndividualAlias(pathname) } = useParams();
  const { t } = useJournalText();
  const { data, error, isLoading, mutate } = useJournal(token);
  const missing = error?.status === 404;
  return (
    <FramedPage>
      {error || (!data && !isLoading) ? (
        <EmptyState
          kind="error"
          title={t(missing ? 'notFound' : 'error')}
          action={
            missing ? (
              <Button component={Link} to={resources.Home}>
                {t('home')}
              </Button>
            ) : (
              <Button onClick={() => void mutate()}>{t('retry')}</Button>
            )
          }
        />
      ) : !data ? (
        <Box role="status" aria-label={t('load')} sx={contentInsetSx}>
          <Skeleton variant="rectangular" height={128} />
          <Skeleton height={96} />
          <Skeleton height={360} />
        </Box>
      ) : (
        <JournalView key={token} token={token} journal={data} />
      )}
    </FramedPage>
  );
}
