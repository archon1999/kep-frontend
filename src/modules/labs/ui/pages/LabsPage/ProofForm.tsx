import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import { prepareVariation } from '../../../application';
import {
  type LabAction,
  type Lesson,
  type Variation,
  apiRuntime,
  editProofPaths,
  proofEditorState,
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
  removed?: ReadonlyMap<string, string>;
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
  const [restored, setRestored] = useState(() => drafts.has(task));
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
    // Changing the evidence invalidates any challenge issued in a different language.
    if (!challenge && !patch.followUp) next.followUp = undefined;
    setDraft(next);
    if (
      next.paths ||
      next.url ||
      next.reflection ||
      next.examples.some(Boolean) ||
      next.removed?.size ||
      next.sample !== initial ||
      next.probe ||
      next.port !== '8173'
    )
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
      ...(demo ? editProofPaths(files, nextFiles, examples, draft.removed) : {}),
      entry: nextFiles.includes(draft.entry) ? draft.entry : '',
    });
  };
  const { oversized, total, shortFile } = proofEditorState(demo ? files : [], examples);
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
        /(?:^|\/)\.env|\.(?:pem|p12|pfx|key)$/i.test(f),
    );
  const selectedLines =
    demo && challenge ? examples[files.indexOf(challenge.file)]?.split(/\r\n?|\n/) : undefined;
  const lineError = !challenge
    ? ''
    : !/^[1-9]\d{0,4}$/.test(challenge.line) || Number(challenge.line) > 65536
      ? 'lineRange'
      : demo && !selectedLines?.[Number(challenge.line) - 1]?.trim()
        ? 'caseLocation'
        : '';
  const answer = challenge?.answer.trim() || '';
  const repeated = !!answer && answer.toLowerCase() === reflection.trim().toLowerCase();
  const answerLength = Array.from(answer).length;
  const reflectionLength = Array.from(reflection.trim()).length;
  // One source of truth for the disabled state and the jump to the missing field.
  const pendingField = [
    !demo && !checkedUrl && ['commit', 'commitUrl'],
    (!files.length || badFiles) && ['paths', badFiles ? 'badPaths' : 'filePaths'],
    probe &&
      !entry && [entries.length ? 'entry' : 'paths', entries.length ? 'apiEntry' : 'apiMissing'],
    probe && !validPort && ['port', 'apiPort'],
    demo && !options.includes(sample) && ['example', 'example'],
    demo && shortFile >= 0 && ['file-' + shortFile, 'fileMinimum'],
    oversized && ['file-0', 'editorLimit'],
    (reflectionLength < 25 || reflectionLength > 1600) && ['reflection', 'reflection'],
    challenge && !files.includes(challenge.file) && ['case-file', 'variationFile'],
    lineError && ['case-line', lineError],
    challenge &&
      (answerLength < 45 || answerLength > 1600 || repeated) && [
        'case-answer',
        repeated ? 'caseRepeat' : 'variationAnswer',
      ],
  ].find((item): item is string[] => Array.isArray(item));
  const disabled = busy || preparing || !!pendingField;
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
          drafts.set(task, draft);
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
          if (accepted && drafts.get(task) === draft) {
            drafts.delete(task);
            setRestored(false);
            setDraft({ ...draft, removed: undefined, followUp: undefined });
          }
        });
      }}
    >
      <h3>{tr('submitTitle')}</h3>
      {lesson.variation && !challenge && (
        <p className="lab-variation-hint">{tr('variationStart')}</p>
      )}
      <small className="lab-note" role="status">
        {tr(restored ? 'draftBack' : 'draftSession')}
      </small>
      <p>{tr(demo ? 'proofLocal' : 'proofReal')}</p>
      {demo ? (
        options.length > 1 && (
          <TextField
            size="small"
            id="proof-example"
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
          id="proof-commit"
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
        id="proof-paths"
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
                    id="proof-entry"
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
                  id="proof-port"
                  label={tr('apiPort')}
                  value={draft.port}
                  onChange={(e) => update({ port: e.target.value })}
                  required
                  disabled={locked}
                  error={!validPort}
                  helperText="1024–65535"
                  slotProps={{ htmlInput: { inputMode: 'numeric' } }}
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
            id={'proof-file-' + i}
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
            error={!!examples[i] && i === shortFile}
            helperText={examples[i] && i === shortFile ? tr('fileMinimum') : undefined}
          />
        ))}
      {demo && !!files.length && (
        <div className="lab-between">
          <small
            role={oversized ? 'alert' : undefined}
            className={oversized ? 'failed' : 'lab-note'}
          >
            {tr('editorLimit')}
          </small>
          <small className={oversized ? 'failed' : 'lab-note'}>{total} / 18000</small>
        </div>
      )}
      <TextField
        size="small"
        multiline
        minRows={3}
        maxRows={8}
        id="proof-reflection"
        label={tr('reflection')}
        placeholder={tr('whyThis')}
        required
        value={reflection}
        onChange={(e) => update({ reflection: e.target.value })}
        disabled={locked}
        error={reflectionLength > 1600}
        helperText={tr('proofLength') + ' · ' + reflectionLength + ' / 1600'}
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
              id="proof-case-file"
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
              id="proof-case-line"
              label={tr('variationLine')}
              value={challenge.line}
              error={!!challenge.line && !!lineError}
              helperText={challenge.line && lineError ? tr(lineError) : undefined}
              size="small"
              disabled={busy}
              required
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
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
            id="proof-case-answer"
            label={tr('variationAnswer')}
            value={challenge.answer}
            error={answerLength > 1600 || repeated}
            helperText={
              repeated ? tr('caseRepeat') : tr('variationDetail') + ' · ' + answerLength + ' / 1600'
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
      {pendingField && !busy && !preparing && (
        <button
          className="lab-plain lab-remaining"
          type="button"
          onClick={() => {
            const field = document.getElementById('proof-' + pendingField[0]);
            field?.focus({ preventScroll: true });
            field?.scrollIntoView({ block: 'center' });
          }}
        >
          <Glyph name="target" size={16} />
          <span>
            {tr('nextField')} · {tr(pendingField[1])}
          </span>
          <Glyph name="arrow" size={16} />
        </button>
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
