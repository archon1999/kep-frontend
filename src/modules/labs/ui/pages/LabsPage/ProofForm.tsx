import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, MenuItem, TextField } from '@mui/material';
import { type Lesson, submissionUrl } from '../../../domain';
import { type Actions, Glyph, git, useLabels } from './common';

const examplePath: Record<Lesson['kind'], string> = {
  docs: 'README.md',
  test: 'tests/problems.test.ts',
  sql: 'sql/schema.sql',
  config: 'Dockerfile',
  code: 'src/problems.ts',
};

export default function ProofForm({
  lesson,
  task,
  repo,
  options,
  initial,
  submit,
  busy,
  demo,
}: {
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
  const [paths, setPaths] = useState('');
  const [url, setUrl] = useState('');
  const [reflection, setReflection] = useState('');
  const [examples, setExamples] = useState<string[]>([]);
  const [sample, setSample] = useState(initial);
  const files = paths
    .split('\n')
    .map((part) => part.trim())
    .filter(Boolean);
  const checkedUrl = submissionUrl(url, repo, false);
  const badFiles =
    files.length > 5 ||
    new Set(files).size !== files.length ||
    files.some(
      (f) =>
        f.includes('..') || f.startsWith('/') || f.includes('://') || /^(?:.*\/)?\.env/i.test(f),
    );
  const disabled =
    busy ||
    !files.length ||
    badFiles ||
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
        void submit({
          action: 'submit',
          task,
          files,
          reflection: reflection.trim(),
          language: i18n.language.slice(0, 2),
          ...(demo ? { sample, examples: examples.slice(0, files.length) } : { url: checkedUrl }),
        });
      }}
    >
      <h3>{tr('submitTitle')}</h3>
      <p>{tr(demo ? 'proofLocal' : 'proofReal')}</p>
      {demo ? (
        options.length > 1 && (
          <TextField
            size="small"
            label={tr('example')}
            select
            value={sample}
            disabled={busy}
            onChange={(e) => setSample(e.target.value)}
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
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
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
        onChange={(e) => setPaths(e.target.value)}
        disabled={busy}
        placeholder={examplePath[lesson.kind]}
        multiline
        minRows={2}
        maxRows={5}
        error={badFiles}
        helperText={badFiles ? tr('badPaths') : tr('fileKind' + lesson.kind)}
        slotProps={{ htmlInput: { maxLength: 900 } }}
      />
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
              setExamples(list);
            }}
            disabled={busy}
            slotProps={{ htmlInput: { maxLength: 12000 } }}
          />
        ))}
      <TextField
        size="small"
        multiline
        minRows={3}
        maxRows={8}
        label={tr('reflection')}
        placeholder={tr('whyThis')}
        required
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        disabled={busy}
        slotProps={{ htmlInput: { maxLength: 1600 } }}
        helperText={tr('proofLength') + ' · ' + reflection.trim().length + ' / 1600'}
      />
      <small className="lab-note">{tr('proofPrivacy')}</small>
      <Button
        type="submit"
        disabled={disabled}
        variant="contained"
        endIcon={<Glyph name="arrow" />}
      >
        {tr('check')}
      </Button>
    </form>
  );
}
