import { useState } from 'react';
import { Button } from '@mui/material';
import { Glyph, useLabels } from './common';

const reasonable = new Set(['remember', 'development', 'size', 'search', 'filter', 'keyboard']);

export function Exercise({ kind, intro = false }: { kind: string; intro?: boolean }) {
  const { tr } = useLabels();
  const [vote, setVote] = useState<boolean>();
  const correct = vote === reasonable.has(kind);
  return (
    <section className={'lab-exercise' + (intro ? ' intro' : '')}>
      <div className="lab-choice">
        <div>
          <h3 className="lab-row">
            <Glyph name="branch" size={20} />
            {tr('review')}
          </h3>
          <p>{tr(kind + 'Case')}</p>
        </div>
        <div className="lab-row">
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
          <strong>{tr(correct ? 'right' : 'think')}</strong> {tr(kind + 'Why')}
        </div>
      )}
    </section>
  );
}

export function Practice() {
  const { tr } = useLabels();
  return (
    <details className="lab-practice">
      <summary>
        <Glyph name="code" />
        {tr('hint')}
        <Glyph name="down" size={15} />
      </summary>
      <p>{tr('advice')}</p>
    </details>
  );
}
