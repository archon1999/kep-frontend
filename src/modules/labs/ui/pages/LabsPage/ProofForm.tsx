import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import { prepareVariation } from '../../../application';
import {
  type LabAction,
  type Lesson,
  type Variation,
  alignExamples,
  apiRuntime,
  proofPaths,
  submissionUrl,
} from '../../../domain';
import { type Actions, Glyph, git, useLabels } from './common';

const examplePath: Record<Lesson['kind'], string> = {
  docs: 'README.md',
  test: 'tests/problems.test.ts',
  sql: 'sql/schema.sql',
  config: 'Dockerfile',
  code: 'src/problems.ts',
};

export type ProofDraft = {
  paths: string;
  url: string;
  reflection: string;
  examples: string[];
  sample: string;
  probe: boolean;
  entry: string;
  port: string;
  followUp?: Variation & { language: string; file: string; line: string; answer: string };
};

export default function ProofForm({
  drafts,
  previousFiles,
  lesson,
  task,
  repo,
  options,
  initial,
  submit,
  busy,
  demo,
}: {
  drafts: Map<string, ProofDraft>;
  previousFiles?: string[];
  lesson: Lesson;
  task: string;
  repo: string;
  options: string[];
  initial: string;
  submit: Actions['send'];
  busy: boolean;
  demo: boolean;
}) {
  const { tr } = useLabels();
  const { i18n } = useTranslation();
  const [restored] = useState(() => drafts.has(task));
  const [draft, setDraft] = useState<ProofDraft>(
    () =>
      drafts.get(task) ?? {
        paths: '',
        url: '',
        reflection: '',
        examples: [],
        sample: initial,
        probe: false,
        entry: '',
        port: '8173',
      },
  );
  const { paths, url, reflection, examples, sample } = draft;
  const language = i18n.language.slice(0, 2);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState('');
  const question = useRef<HTMLDivElement>(null);
  const challenge =
    lesson.variation && draft.followUp?.language === language ? draft.followUp : undefined;
  const locked = busy || preparing || Boolean(challenge);
  useEffect(() => {
    if (question.current) question.current.focus();
  }, [challenge?.ticket]);
  const update = (patch: Partial<ProofDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (next.paths || next.url || next.reflection || next.examples.some(Boolean) || next.probe)
      drafts.set(task, next);
    else drafts.delete(task);
  };
  const files = proofPaths(paths);
  const api = task === 'api-1';
  const probe = api && !demo && draft.probe;
  const { entries, entry, validPort, runtime } = apiRuntime(files, draft.entry, draft.port);
  const changePaths = (value: string) => {
    const nextFiles = proofPaths(value);
    update({
      paths: value,
      examples: demo ? alignExamples(files, nextFiles, examples) : [],
      entry: nextFiles.includes(draft.entry) ? draft.entry : '',
    });
  };
  const oversized =
    demo && examples.slice(0, files.length).reduce((sum, s) => sum + s.length, 0) > 18000;
  const checkedUrl = submissionUrl(url, repo, false);
  const badFiles =
    files.length > 5 ||
    new Set(files).size !== files.length ||
    files.some(
      (f) =>
        f.length > 200 ||
        f
          .split('/')
          .some((p) => !p || p === '.' || p === '..' || p.length > 100 || p !== p.trim()) ||
        f.includes('\\') ||
        f.includes('://') ||
        /^(?:.*\/)?\.env/i.test(f),
    );
  const invalidAnswer =
    challenge &&
    (!files.includes(challenge.file) ||
      !/^[1-9]\d{0,4}$/.test(challenge.line) ||
      Number(challenge.line) > 65536 ||
      challenge.answer.trim().length < 45 ||
      challenge.answer.trim() === reflection.trim());
  const disabled =
    busy ||
    preparing ||
    invalidAnswer ||
    !files.length ||
    badFiles ||
    (probe && !runtime) ||
    oversized ||
    reflection.trim().length < 25 ||
    (demo
      ? files.some((_, i) => (examples[i] || '').trim().length < 5) || !options.includes(sample)
      : !checkedUrl);
  return (
    <form
      className="lab-form lab-proof"
      onSubmit={(e) => {
        e.preventDefault();
        if (disabled) return;
        const payload: LabAction = {
          action: 'submit',
          task,
          files,
          reflection: reflection.trim(),
          language,
          ...(probe && runtime ? { runtime } : {}),
          ...(demo ? { sample, examples: examples.slice(0, files.length) } : { url: checkedUrl }),
        };
        if (lesson.variation && !challenge) {
          setPreparing(true);
          setError('');
          void prepareVariation(payload)
            .then((value) => {
              if (drafts.get(task) !== draft) return;
              update({ followUp: { ...value, language, file: files[0], line: '', answer: '' } });
            })
            .catch((e: { data?: { reason?: string } }) => {
              setError(e?.data?.reason || 'runtime');
            })
            .finally(() => setPreparing(false));
          return;
        }
        if (challenge) {
          payload.variation = {
            ticket: challenge.ticket,
            file: challenge.file,
            line: Number(challenge.line),
            answer: challenge.answer.trim(),
          };
        }
        void submit(payload).then((accepted) => {
          if (accepted && drafts.get(task) === draft) drafts.delete(task);
        });
      }}
    >
      <h3>{tr('submitTitle')}</h3>
      {lesson.variation && !challenge && (
        <p className="lab-variation-hint">{tr('variationStart')}</p>
      )}
      {restored && (
        <small className="lab-note" role="status">
          {tr('draftBack')}
        </small>
      )}
      <p>{tr(demo ? 'proofLocal' : 'proofReal')}</p>
      {demo ? (
        options.length > 1 && (
          <TextField
            size="small"
            label={tr('example')}
            select
            value={sample}
            disabled={locked}
            onChange={(e) => update({ sample: e.target.value })}
          >
            {options.map((s) => (
              <MenuItem key={s} value={s}>
                {tr(s)}
              </MenuItem>
            ))}
          </TextField>
        )
      ) : (
        <TextField
          size="small"
          fullWidth
          required
          type="url"
          label={tr('commitUrl')}
          value={url}
          onChange={(e) => update({ url: e.target.value })}
          disabled={locked}
          placeholder={git + repo + '/commit/…'}
          error={!!url.trim() && !checkedUrl}
          helperText={url.trim() && !checkedUrl ? tr('invalidCommit') : undefined}
        />
      )}
      <TextField
        size="small"
        required
        fullWidth
        label={tr('filePaths')}
        value={paths}
        onChange={(e) => changePaths(e.target.value)}
        disabled={locked}
        placeholder={api && !demo ? 'server.py' : examplePath[lesson.kind]}
        multiline
        minRows={2}
        maxRows={5}
        error={badFiles}
        helperText={badFiles ? tr('badPaths') : tr('fileKind' + lesson.kind)}
        slotProps={{ htmlInput: { maxLength: 900 } }}
      />
      {!paths.trim() && !!previousFiles?.length && (
        <div>
          <Button
            size="small"
            disabled={locked}
            type="button"
            onClick={() => changePaths(previousFiles.join('\n'))}
          >
            {tr('oldProof')}
          </Button>
        </div>
      )}
      {api && demo && <small className="lab-note">{tr('apiDemo')}</small>}
      {api && !demo && (
        <div className="lab-api">
          <FormControlLabel
            control={<Checkbox size="small" checked={probe} />}
            label={tr('apiOptIn')}
            disabled={locked}
            onChange={(_, checked) => update({ probe: checked })}
          />
          {!probe ? (
            <small className="lab-note">{tr('apiOptional')}</small>
          ) : (
            <>
              <p>{tr('apiSetup')}</p>
              <div className="lab-api-fields">
                {entries.length > 1 ? (
                  <TextField
                    size="small"
                    select
                    required
                    label={tr('apiEntry')}
                    disabled={locked}
                    value={entry}
                    onChange={(e) => update({ entry: e.target.value })}
                  >
                    {entries.map((file) => (
                      <MenuItem
                        key={file}
                        value={file}
                        sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}
                      >
                        {file}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : entry ? (
                  <code>{entry}</code>
                ) : (
                  <small className="lab-note failed" role="alert">
                    {tr('apiMissing')}
                  </small>
                )}
                <TextField
                  size="small"
                  label={tr('apiPort')}
                  value={draft.port}
                  onChange={(e) => update({ port: e.target.value })}
                  required
                  disabled={locked}
                  error={!validPort}
                  helperText="1024–65535"
                  slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 5 } }}
                />
              </div>
              <small className="lab-note">{tr('apiContract')}</small>
            </>
          )}
        </div>
      )}
      {demo &&
        Array.from({ length: Math.max(1, Math.min(files.length, 5)) }, (_, i) => (
          <TextField
            key={i}
            className="lab-editor"
            size="small"
            multiline
            required
            minRows={4}
            maxRows={12}
            label={tr('artifact') + (files[i] ? ' · ' + files[i] : '')}
            value={examples[i] || ''}
            onChange={(e) => {
              const list = examples.slice();
              list[i] = e.target.value;
              update({ examples: list });
            }}
            disabled={locked}
            slotProps={{ htmlInput: { maxLength: 12000 } }}
          />
        ))}
      {oversized && (
        <p role="alert" className="failed">
          {tr('editorLimit')}
        </p>
      )}
      <TextField
        size="small"
        multiline
        minRows={3}
        maxRows={8}
        label={tr('reflection')}
        placeholder={tr('whyThis')}
        required
        value={reflection}
        onChange={(e) => update({ reflection: e.target.value })}
        disabled={locked}
        slotProps={{ htmlInput: { maxLength: 1600 } }}
        helperText={tr('proofLength') + ' · ' + reflection.trim().length + ' / 1600'}
      />
      <small className="lab-note">{tr('proofPrivacy')}</small>
      {challenge && (
        <div
          className="lab-variation"
          ref={question}
          tabIndex={-1}
          role="group"
          aria-label={tr('variationTitle')}
        >
          <h3 className="lab-row">
            <Glyph name="branch" size={20} />
            {tr('variationTitle')}
          </h3>
          <p>{challenge.prompt}</p>
          <div className="lab-variation-row">
            <TextField
              label={tr('variationFile')}
              value={challenge.file}
              select
              size="small"
              disabled={busy}
              onChange={(e) =>
                update({ followUp: { ...challenge, file: e.target.value, line: '' } })
              }
            >
              {files.map((f) => (
                <MenuItem value={f} key={f}>
                  {f}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={tr('variationLine')}
              value={challenge.line}
              size="small"
              disabled={busy}
              required
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 5 } }}
              onChange={(e) => update({ followUp: { ...challenge, line: e.target.value } })}
            />
          </div>
          <TextField
            size="small"
            multiline
            minRows={4}
            fullWidth
            disabled={busy}
            required
            label={tr('variationAnswer')}
            value={challenge.answer}
            slotProps={{ htmlInput: { maxLength: 1600 } }}
            helperText={
              challenge.answer.trim() && challenge.answer.trim() === reflection.trim()
                ? tr('caseRepeat')
                : tr('variationDetail')
            }
            onChange={(e) => update({ followUp: { ...challenge, answer: e.target.value } })}
          />
          <Button
            type="button"
            size="small"
            disabled={busy}
            onClick={() => update({ followUp: undefined })}
          >
            {tr('variationEdit')}
          </Button>
        </div>
      )}
      {error && (
        <p className="failed" role="alert">
          {tr(error)}
        </p>
      )}
      <Button
        type="submit"
        disabled={disabled}
        variant="contained"
        endIcon={<Glyph name="arrow" />}
      >
        {tr(lesson.variation && !challenge ? 'variationNext' : 'check')}
      </Button>
    </form>
  );
}
