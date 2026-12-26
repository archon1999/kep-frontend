import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button, Skeleton, Tab, Tabs } from '@mui/material';
import { resources } from 'app/routes/resources';
import { useJournal } from 'modules/individual/application';
import { type Entry, type Journal, summarize } from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import Kepper from 'shared/components/common/Kepper';
import { Header } from './components/Header';
import { Achievement, CurrentTask } from './components/Highlights';
import { Homework } from './components/Homework';
import { Glossary, Timeline } from './components/Timeline';
import { LessonDialog } from './dialogs/LessonDialog';
import './individual.css';

const sections = ['timeline', 'tasks', 'dictionary'] as const;
type Section = (typeof sections)[number];

const JournalView = ({ journal }: { journal: Journal }) => {
  const { t } = useJournalText();
  const [section, setSection] = useState<Section>('timeline');
  const [selected, setSelected] = useState<Entry | null>(null);
  const summary = summarize(journal.entries);
  const selectSection = (value: Section) => {
    setSection(value);
    const panel = document.getElementById('journal-sections');
    if (panel && panel.getBoundingClientRect().top > window.innerHeight / 2) {
      panel.scrollIntoView({ block: 'start' });
    }
  };
  return (
    <div className="ij ij-page">
      <Header journal={journal} summary={summary} />
      <div className="ij-content">
        <div className="ij-focus">
          <CurrentTask summary={summary} onTasks={() => selectSection('tasks')} />
        </div>
        <section className="ij-main" id="journal-sections">
          <Tabs
            aria-label={t('title')}
            value={section}
            onChange={(_, value: Section) => selectSection(value)}
            className="ij-tabs"
            variant="scrollable"
            scrollButtons={false}
          >
            {sections.map((key, index) => (
              <Tab
                key={key}
                id={'ij-tab-' + key}
                value={key}
                aria-controls="ij-panel"
                icon={
                  <IconifyIcon
                    icon={['lucide:book-open', 'lucide:list-checks', 'lucide:book-a'][index]}
                    width={18}
                  />
                }
                iconPosition="start"
                label={t(key)}
              />
            ))}
          </Tabs>
          <div id="ij-panel" role="tabpanel" aria-labelledby={'ij-tab-' + section}>
            {section === 'timeline' && (
              <Timeline entries={journal.entries} onSelect={setSelected} />
            )}
            {section === 'tasks' && <Homework entries={journal.entries} onSelect={setSelected} />}
            {section === 'dictionary' && <Glossary terms={journal.glossary} />}
          </div>
        </section>
        <aside className="ij-award">
          <Achievement entries={summary.results} onSelect={setSelected} />
        </aside>
      </div>
      {selected && <LessonDialog entry={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default function IndividualPage() {
  const { token = '' } = useParams();
  const { t } = useJournalText();
  const { data, error, isLoading, mutate } = useJournal(token);
  if (error || (!data && !isLoading)) {
    const missing = error?.status === 404;
    return (
      <div className="ij ij-empty" role="alert">
        <Kepper pose="confused" size={140} />
        <h2>{t(missing ? 'notFound' : 'error')}</h2>
        {missing ? (
          <Button component={Link} to={resources.Home}>
            {t('home')}
          </Button>
        ) : (
          <Button onClick={() => void mutate()}>{t('retry')}</Button>
        )}
      </div>
    );
  }
  if (!data)
    return (
      <div className="ij ij-page" role="status" aria-label={t('load')}>
        <Skeleton variant="rounded" height={240} />
        <Skeleton variant="rounded" height={320} sx={{ mt: 3 }} />
      </div>
    );
  return <JournalView key={token} journal={data} />;
}
