import { useRef, useState } from 'react';
import { Button, TextField } from '@mui/material';
import type { Lesson } from '../../../domain';
import { Glyph, useLabels } from './common';
import { type LabDrafts, useDraftField } from './drafts';

const reasonable = new Set([
  'remember',
  'development',
  'size',
  'search',
  'filter',
  'keyboard',
  'removeUpload',
  'uploadHelp',
  'uploadCount',
  'nameSort',
  'projectDetails',
  'recentSearches',
]);

export function Exercise({
  kind,
  intro = false,
  scenario,
}: {
  kind: string;
  intro?: boolean;
  scenario?: Lesson['practice'];
}) {
  const { tr } = useLabels();
  const [vote, setVote] = useState<boolean>();
  const correct = vote === (scenario?.accept ?? reasonable.has(kind));
  return (
    <section className={'lab-exercise' + (intro ? ' intro' : '')}>
      <div className="lab-choice">
        <div>
          <h3 className="lab-row">
            <Glyph name="branch" size={20} />
            {tr(intro ? 'review' : 'reviewPractice')}
          </h3>
          <p>{scenario?.claim ?? tr(kind + 'Case')}</p>
        </div>
        <div className="lab-row" role="group" aria-label={tr('whyDecision')}>
          {[true, false].map((value) => (
            <Button
              key={String(value)}
              variant={value === vote ? 'contained' : 'outlined'}
              aria-pressed={value === vote}
              size="small"
              onClick={() => setVote(value)}
            >
              {tr(value ? 'approve' : 'request')}
            </Button>
          ))}
        </div>
      </div>
      {vote !== undefined && (
        <div className={'lab-explanation ' + (correct ? 'passed' : 'failed')} role="status">
          <strong>{tr(correct ? 'right' : 'think')}</strong> {scenario?.why ?? tr(kind + 'Why')}
        </div>
      )}
    </section>
  );
}

export function Practice({
  drafts,
  task,
  title,
  detail,
  criteria,
}: {
  drafts: LabDrafts;
  task: string;
  title: string;
  detail: string;
  criteria: string[];
}) {
  const { tr } = useLabels();
  const [notice, setNotice] = useState('');
  const [constraint, setConstraint] = useDraftField(drafts, 'scope:' + task);
  const [testCase, setTestCase] = useDraftField(drafts, 'case:' + task);
  const preview = useRef<HTMLTextAreaElement>(null);
  const brief = [
    title,
    detail,
    tr('acceptance') +
      '\n' +
      criteria.map((text, index) => String(index + 1) + '. ' + text).join('\n'),
    ...(constraint.trim() ? [tr('myScope') + '\n' + constraint.trim()] : []),
    tr('briefPlan'),
    tr('briefEnd'),
  ].join('\n\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setNotice('briefCopied');
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setNotice('manualCopy');
    }
  };
  return (
    <>
      <details className="lab-practice">
        <summary>
          <Glyph name="code" />
          {tr('giveAgent')}
          <Glyph name="down" size={15} />
        </summary>
        <p>{tr('briefGuide')}</p>
        <div className="lab-plan-fields">
          <TextField
            fullWidth
            multiline
            maxRows={4}
            size="small"
            id="lab-scope"
            value={constraint}
            label={tr('myScope')}
            placeholder={tr('scopeExample')}
            onChange={(e) => {
              setConstraint(e.target.value);
              setNotice('');
            }}
            slotProps={{ htmlInput: { maxLength: 360 } }}
          />
          <TextField
            fullWidth
            multiline
            minRows={2}
            maxRows={5}
            size="small"
            id="lab-case"
            value={testCase}
            label={tr('myTest')}
            placeholder={tr('myTestExample')}
            helperText={tr('testPrivacy')}
            onChange={(e) => setTestCase(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 600 } }}
          />
        </div>
        <textarea
          readOnly
          ref={preview}
          aria-label={tr('briefPreview')}
          className="lab-brief-text"
          value={brief}
          rows={6}
        />
        <div className="lab-row">
          <Button
            size="small"
            variant="outlined"
            onClick={copy}
            startIcon={<Glyph name={notice === 'briefCopied' ? 'pass' : 'copy'} size={16} />}
          >
            {tr('copyBrief')}
          </Button>
          <small className="lab-note" role="status">
            {notice && tr(notice)}
          </small>
        </div>
      </details>
      {testCase.trim() && (
        <div className="lab-my-test">
          <strong>
            <Glyph name="target" size={15} />
            {tr('myTest')}
          </strong>
          <p>{testCase.trim()}</p>
        </div>
      )}
    </>
  );
}
