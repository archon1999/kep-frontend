import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import PageHeader from 'shared/components/sections/common/PageHeader';
import { action, loadItem, save, useLibrary } from '../../../../application';
import type { Fields, Item, Lang } from '../../../../domain';
import { validationMessages } from '../../../shared/helpers/validationMessages';
import DraftNavigationGuard from './DraftNavigationGuard';
import EventForm from './EventForm';
import { Field, FormLocked, Section, useLabels } from './FormParts';
import { MaterialState } from './MaterialBoard';
import ProblemForm from './ProblemForm';
import QuestionForm from './QuestionForm';
import RejudgeForm from './RejudgeForm';
import RevisionConflict from './RevisionConflict';
import { Assistant, HistoryPanel, Preview, type Run } from './StudioTools';
import ValidationReport from './ValidationReport';

export default function Editor({
  item,
  user,
  allowAi,
  backTo,
  showValidation,
  update,
  run,
  busy,
}: {
  item: Item;
  user: string;
  allowAi: boolean;
  backTo: string;
  showValidation: boolean;
  update: (i: Item) => Promise<void>;
  run: Run;
  busy: boolean;
}) {
  const l = useLabels();
  const validationErrors = validationMessages(
    item.validation.errors,
    l,
    item.validation.caseResults,
  );
  const [baseline, setBaseline] = useState(item);
  const [correctionReason, setCorrectionReason] = useState('');
  const [fields, setFields] = useState<Fields>(item.data ?? {});
  const [title, setTitle] = useState(item.title);
  const [tab, setTab] = useState(showValidation ? 'testResults' : 'edit');
  const [note, setNote] = useState('');
  const [lang, setLang] = useState<Lang>('uz');
  const catalog = useLibrary(
    item.kind !== 'problem' && item.actions.includes('content') ? user : undefined,
    item.id,
  );
  const dirty =
    title !== baseline.title || JSON.stringify(fields) !== JSON.stringify(baseline.data ?? {});
  const newer = item.version > baseline.version;
  const conflict = newer && dirty;
  if (newer && !dirty) {
    setBaseline(item);
    setTitle(item.title);
    setFields(item.data ?? {});
    setCorrectionReason('');
    setNote('');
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
  const reportAvailable = item.kind === 'problem' && !!item.data;
  const tabs = [
    'edit',
    ...(item.data ? ['preview'] : []),
    ...(reportAvailable ? ['testResults'] : []),
    'history',
  ];
  const activeTab = tabs.includes(tab) ? tab : 'edit';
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
      <DraftNavigationGuard
        dirty={(writable && dirty) || (item.actions.includes('return') && !!note.trim())}
      />
      <PageHeader
        variant="detail"
        title={item.title}
        titleId="judge-material-title"
        backTo={backTo}
        backLabel={l('workspace')}
        actionComponent={
          item.live && livePath ? (
            <Button
              size="small"
              href={getResourceById(livePath, item.live)}
              endIcon={<IconifyIcon icon="mdi:arrow-top-right" />}
            >
              {l('openLive')}
            </Button>
          ) : undefined
        }
        navigationComponent={
          <Stack
            direction="row"
            alignItems="center"
            gap={1.25}
            flexWrap="wrap"
            sx={{ pb: { xs: 0, sm: 1.75 } }}
          >
            <Stack direction="row" alignItems="center" gap={0.65} color="text.secondary">
              <KepIcon name={item.kind} sx={{ fontSize: 17 }} />
              <Typography variant="body2">{l(item.kind)}</Typography>
            </Stack>
            <MaterialState state={item.state} />
            <Typography
              color="text.secondary"
              variant="caption"
              sx={{ borderInlineStart: '1px solid var(--kep-line)', pl: 1.25 }}
            >
              <UserPopover username={item.author} sx={{ display: 'inline' }} /> · v{item.version}
            </Typography>
          </Stack>
        }
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(260px, 30%)' },
          alignItems: 'start',
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            order: { xs: 2, md: 0 },
            borderInlineEnd: { md: '1px solid var(--kep-line)' },
          }}
        >
          <Stack
            direction="row"
            flexWrap="wrap"
            alignItems="center"
            justifyContent="space-between"
            columnGap={1}
            sx={{ px: 'var(--kep-content-inset)', borderBottom: 1, borderColor: 'divider' }}
          >
            <Tabs
              value={activeTab}
              variant="scrollable"
              scrollButtons={false}
              aria-label={l('materials')}
              onChange={(_, v) => setTab(v)}
              sx={{ maxWidth: '100%', minWidth: 0 }}
            >
              {tabs.map((v) => (
                <Tab
                  key={v}
                  id={'studio-tab-' + v}
                  aria-controls="studio-tabpanel"
                  value={v}
                  label={l(v === 'edit' && !writable ? 'statement' : v)}
                />
              ))}
            </Tabs>
            {['edit', 'preview'].includes(activeTab) && item.data && item.kind !== 'arena' && (
              <ButtonGroup aria-label={l('language')} size="small" sx={{ my: 0.75 }}>
                {(['uz', 'ru', 'en'] as const).map((v, i) => (
                  <Button
                    key={v}
                    aria-label={['O‘zbekcha', 'Русский', 'English'][i]}
                    aria-pressed={lang === v}
                    variant={lang === v ? 'contained' : 'text'}
                    onClick={() => setLang(v)}
                    sx={{ minWidth: '35px!important', px: 1 }}
                  >
                    {v.toUpperCase()}
                  </Button>
                ))}
              </ButtonGroup>
            )}
          </Stack>
          <Box id="studio-tabpanel" role="tabpanel" aria-labelledby={'studio-tab-' + activeTab}>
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
            {activeTab === 'history' ? (
              <HistoryPanel item={item} run={run} />
            ) : activeTab === 'testResults' ? (
              <ValidationReport report={item.validation} errors={validationErrors} />
            ) : item.data === null ? (
              <Alert severity="info">{l('metadataOnly')}</Alert>
            ) : (
              <>
                {activeTab === 'preview' ? (
                  <Preview
                    key={item.version + '-' + lang}
                    item={{ ...item, title }}
                    data={fields}
                    lang={lang}
                    run={run}
                    dirty={dirty}
                    busy={busy}
                    library={catalog.data}
                  />
                ) : (
                  <Box
                    component="fieldset"
                    disabled={!writable || busy || conflict}
                    sx={{ border: 0, p: 0, m: 0, minWidth: 0, '&:disabled': { opacity: 0.88 } }}
                  >
                    <FormLocked.Provider value={!writable || busy || conflict}>
                      <Stack>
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
                    </FormLocked.Provider>
                  </Box>
                )}
              </>
            )}
          </Box>
        </Box>
        <Box
          component="aside"
          aria-label={l('workflow')}
          sx={{
            display: { xs: 'contents', md: 'block' },
            minWidth: 0,
            position: { md: 'sticky' },
            top: { md: 0 },
            '--kep-content-inset': { md: 'clamp(16px, 1.8vw, 28px)' },
          }}
        >
          <Box sx={{ order: { xs: 1, md: 0 }, minWidth: 0 }}>
            <Section title={l('workflow')}>
              {item.reviewFeedback && (
                <Alert severity="warning" role="note" aria-label={l('changesRequested')}>
                  <Typography variant="subtitle2">{l('changesRequested')}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.reviewFeedback.reviewer} · v{item.reviewFeedback.version}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ mt: 0.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  >
                    {item.reviewFeedback.note}
                  </Typography>
                </Alert>
              )}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={0.75}
              >
                <Typography variant="body2" color="text.secondary">
                  {l('status')}
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={item.validation.status === 'passed' ? 'success.main' : 'text.primary'}
                >
                  {l(item.validation.status ?? 'unchecked')}
                </Typography>
              </Stack>
              {reportAvailable && (item.validation.caseResults?.length || item.validation.total) ? (
                <Button
                  size="small"
                  sx={{ alignSelf: 'flex-start' }}
                  endIcon={<IconifyIcon icon="mdi:arrow-right" />}
                  onClick={() => {
                    setTab('testResults');
                    document.getElementById('studio-tab-testResults')?.focus();
                  }}
                >
                  {l('testResults')} ·{' '}
                  {item.validation.caseResults?.length ?? item.validation.total}
                </Button>
              ) : null}
              {validationErrors.length > 0 && activeTab !== 'testResults' && (
                <Alert severity="warning">
                  <Stack spacing={0.75}>
                    {validationErrors.map((message, i) => (
                      <Typography variant="body2" key={i}>
                        {message}
                      </Typography>
                    ))}
                  </Stack>
                </Alert>
              )}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  flexWrap: 'wrap',
                  '& > .MuiButton-root': { flex: { xs: '1 1 auto', md: '1 1 100%' } },
                  '& > .MuiTextField-root, & > .MuiTypography-root': { width: '100%' },
                }}
              >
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
                    slotProps={{ htmlInput: { maxLength: 1500 } }}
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
                      onClick={() =>
                        run(async () => {
                          const reviewNote = v === 'approve' || v === 'return' ? note.trim() : '';
                          const next = await action(item, v, reviewNote);
                          setNote('');
                          await update(next);
                        })
                      }
                    >
                      {l(v)}
                    </Button>
                  ))}
              </Box>
            </Section>
          </Box>
          <Box sx={{ order: 3, minWidth: 0 }}>
            {item.live && item.actions.includes('rejudge') ? (
              <RejudgeForm item={item} update={update} run={run} busy={busy} />
            ) : null}
            {allowAi && item.kind !== 'arena' && item.actions.includes('assist') && (
              <Assistant item={item} lang={lang} apply={set} run={run} disabled={dirty || busy} />
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
}
