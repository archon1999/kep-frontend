import { useState } from 'react';
import { Alert, Box, Button, Chip, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { action, loadItem, save, useLibrary } from '../../../../application';
import type { Fields, Item, Lang } from '../../../../domain';
import EventForm from './EventForm';
import { Field, Section, SelectField, useLabels } from './FormParts';
import ProblemForm from './ProblemForm';
import QuestionForm from './QuestionForm';
import RejudgeForm from './RejudgeForm';
import RevisionConflict from './RevisionConflict';
import { Assistant, HistoryPanel, Preview, type Run } from './StudioTools';

export function issues(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(issues);
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([key, v]) => issues(v).map((m) => key + ' · ' + m));
  return [];
}
export default function Editor({
  item,
  user,
  allowAi,
  update,
  run,
  busy,
}: {
  item: Item;
  user: string;
  allowAi: boolean;
  update: (i: Item) => Promise<void>;
  run: Run;
  busy: boolean;
}) {
  const l = useLabels();
  const [baseline, setBaseline] = useState(item);
  const [correctionReason, setCorrectionReason] = useState('');
  const [fields, setFields] = useState<Fields>(item.data ?? {});
  const [title, setTitle] = useState(item.title);
  const [tab, setTab] = useState('edit');
  const [note, setNote] = useState('');
  const [lang, setLang] = useState<Lang>('uz');
  const catalog = useLibrary(item.actions.includes('content') ? user : undefined, item.id);
  const dirty =
    title !== baseline.title || JSON.stringify(fields) !== JSON.stringify(baseline.data ?? {});
  const newer = item.version > baseline.version;
  const conflict = newer && dirty;
  if (newer && !dirty) {
    setBaseline(item);
    setTitle(item.title);
    setFields(item.data ?? {});
    setCorrectionReason('');
  }
  const correction = item.state === 'published';
  const saveDraft = async () => {
    let next: Item;
    try {
      next = await save(baseline, title, fields, correction ? correctionReason.trim() : '');
    } catch (error) {
      if ((error as { status?: number })?.status !== 409) throw error;
      await update(await loadItem(item.id));
      return;
    }
    setBaseline(next);
    setTitle(next.title);
    setFields(next.data ?? {});
    setCorrectionReason('');
    await update(next);
  };
  const writable = item.actions.includes('save');
  const set = (v: Fields) => setFields((f) => ({ ...f, ...v }));
  const props = { kind: item.kind, data: fields, set, lang, library: catalog.data };
  const waiting = ['queued', 'running'].includes(item.validation.status ?? '');
  const livePath = {
    question: undefined,
    problem: resources.Problem,
    contest: resources.Contest,
    arena: resources.ArenaTournament,
  }[item.kind];
  return (
    <>
      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
        <Chip label={l(item.kind)} size="small" />
        <Chip label={l(item.state)} color="primary" size="small" />
        <Typography color="text.secondary" variant="caption">
          {item.author} · v{item.version}
        </Typography>
        {item.live && livePath && (
          <Button size="small" href={getResourceById(livePath, item.live)}>
            {l('openLive')} ↗
          </Button>
        )}
      </Stack>
      <Typography variant="h3" sx={{ overflowWrap: 'anywhere' }}>
        {item.title}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(250px, 310px)' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        <Stack gap={2} minWidth={0}>
          {conflict && item.data && (
            <RevisionConflict
              key={item.version}
              base={{ ...baseline.data, title: baseline.title }}
              local={{ ...fields, title }}
              latest={{ ...item.data, title: item.title }}
              version={item.version}
              accept={({ title: mergedTitle, ...merged }) => {
                setBaseline(item);
                setTitle(mergedTitle);
                setFields(merged);
              }}
            />
          )}
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            {(item.data ? ['edit', 'preview', 'history'] : ['edit', 'history']).map((v) => (
              <Tab key={v} value={v} label={l(v)} />
            ))}
          </Tabs>
          {tab === 'history' ? (
            <HistoryPanel item={item} run={run} />
          ) : item.data === null ? (
            <Alert severity="info">{l('metadataOnly')}</Alert>
          ) : (
            <>
              <SelectField
                name="language"
                value={lang}
                options={[
                  ['uz', 'O‘zbekcha'],
                  ['ru', 'Русский'],
                  ['en', 'English'],
                ]}
                onChange={(v) => setLang(v as Lang)}
              />
              {tab === 'preview' ? (
                <Preview
                  item={{ ...item, title }}
                  data={fields}
                  lang={lang}
                  run={run}
                  dirty={dirty}
                  library={catalog.data}
                />
              ) : (
                <Box
                  component="fieldset"
                  disabled={!writable || busy || conflict}
                  sx={{ border: 0, p: 0, m: 0, minWidth: 0, '&:disabled': { opacity: 0.88 } }}
                >
                  <Stack gap={2}>
                    <Section title={l('statement')}>
                      <Field name="title" value={title} onChange={setTitle} />
                      {(item.kind === 'problem'
                        ? (['body', 'input', 'output'] as const)
                        : item.kind === 'arena'
                          ? []
                          : (['body'] as const)
                      ).map((k) => (
                        <Field
                          key={k}
                          name={k}
                          value={fields[k]?.[lang]}
                          multi
                          onChange={(v) => set({ [k]: { ...fields[k], [lang]: v } })}
                        />
                      ))}
                    </Section>
                    {item.kind === 'problem' ? (
                      <ProblemForm {...props} />
                    ) : item.kind === 'question' ? (
                      <QuestionForm {...props} />
                    ) : (
                      <EventForm
                        {...props}
                        item={item}
                        user={user}
                        run={run}
                        refreshLibrary={() => catalog.mutate()}
                      />
                    )}
                  </Stack>
                </Box>
              )}
            </>
          )}
        </Stack>
        <Stack gap={2} sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
          <Section title={l('workflow')}>
            <Typography variant="body2" color="text.secondary">
              {l('status')} · {l(item.validation.status ?? 'unchecked')}
            </Typography>
            {item.validation.total !== undefined && (
              <Typography variant="body2">
                {l('totalTests')} · {item.validation.total}
                <br />
                {l('caught')} · {item.validation.caught?.join(', ')}
              </Typography>
            )}
            {issues(item.validation.errors).map((message, i) => (
              <Alert severity="warning" key={i}>
                {message
                  .split(' · ')
                  .map((x) => (l(x) === 'judge.' + x ? x : l(x)))
                  .join(' · ')}
              </Alert>
            ))}
            {writable && dirty && correction && (
              <TextField
                label={l('correctionReason')}
                size="small"
                multiline
                value={correctionReason}
                onChange={(event) => setCorrectionReason(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 1500 } }}
              />
            )}
            {writable && (
              <Button
                variant="contained"
                disabled={
                  !dirty ||
                  busy ||
                  conflict ||
                  !title.trim() ||
                  (correction && !correctionReason.trim())
                }
                onClick={() => run(saveDraft)}
              >
                {l('save')}
              </Button>
            )}
            {dirty && <Typography variant="caption">{l('unsaved')}</Typography>}
            {item.actions.includes('return') && (
              <TextField
                size="small"
                label={l('note')}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                multiline
              />
            )}
            {['validate', 'submit', 'approve', 'return', 'publish']
              .filter((v) => item.actions.includes(v))
              .map((v) => (
                <Button
                  key={v}
                  variant={v === 'publish' ? 'contained' : 'outlined'}
                  color={v === 'return' ? 'warning' : 'primary'}
                  disabled={
                    dirty ||
                    busy ||
                    (v === 'validate' && waiting) ||
                    (v === 'return' && !note.trim())
                  }
                  onClick={() => run(async () => update(await action(item, v, note)))}
                >
                  {l(v)}
                </Button>
              ))}
          </Section>
          {item.live && item.actions.includes('rejudge') ? (
            <RejudgeForm item={item} update={update} run={run} busy={busy} />
          ) : null}
          {allowAi && item.kind !== 'arena' && item.actions.includes('assist') && (
            <Assistant item={item} lang={lang} apply={set} run={run} disabled={dirty || busy} />
          )}
        </Stack>
      </Box>
    </>
  );
}
