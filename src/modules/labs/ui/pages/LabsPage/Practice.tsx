import { useRef, useState } from 'react';
import { Button } from '@mui/material';
import type { Lesson } from '../../../domain';
import { Glyph, useLabels } from './common';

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
  title,
  detail,
  criteria,
}: {
  title: string;
  detail: string;
  criteria: string[];
}) {
  const { tr } = useLabels();
  const [notice, setNotice] = useState('');
  const preview = useRef<HTMLTextAreaElement>(null);
  const brief = [
    title,
    detail,
    tr('acceptance') +
      '\n' +
      criteria.map((text, index) => String(index + 1) + '. ' + text).join('\n'),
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
    <details className="lab-practice">
      <summary>
        <Glyph name="code" />
        {tr('giveAgent')}
        <Glyph name="down" size={15} />
      </summary>
      <p>{tr('briefGuide')}</p>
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
  );
}
