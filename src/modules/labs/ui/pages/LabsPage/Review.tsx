import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
} from '@mui/material';
import { useShot } from '../../../application';
import { type Run, active } from '../../../domain';
import { Exercise } from './Practice';
import { External, Glyph, Status, git, useLabels } from './common';

function Evidence({ shots }: { shots: Run['shots'] }) {
  const { tr } = useLabels();
  const [chosen, setChosen] = useState(0);
  const [full, setFull] = useState(false);
  const shot = shots[chosen] || shots[0];
  const { data, error } = useShot(shot.id);
  return (
    <div className="lab-evidence">
      <div className="lab-row lab-photo-tabs">
        {shots.map((s, i) => (
          <button
            key={s.id}
            className="lab-plain"
            onClick={() => setChosen(i)}
            aria-pressed={s === shot}
          >
            {tr(s.name)}
          </button>
        ))}
      </div>
      {error ? (
        <Alert severity="error">{tr('loadError')}</Alert>
      ) : data ? (
        <button
          className="lab-plain lab-photo"
          aria-label={tr('expand')}
          onClick={() => setFull(true)}
        >
          <img src={data} alt={tr(shot.name)} />
          <span>
            <Glyph name="expand" />
          </span>
        </button>
      ) : (
        <LinearProgress />
      )}
      <Dialog open={full} maxWidth="lg" onClose={() => setFull(false)}>
        <DialogTitle>{tr(shot.name)}</DialogTitle>
        <DialogContent>
          {data && (
            <img
              src={data}
              style={{ display: 'block', maxWidth: '100%', maxHeight: '69vh', margin: 'auto' }}
              alt={tr(shot.name)}
            />
          )}
        </DialogContent>
        <DialogActions>
          {shots.map((s, i) => (
            <Button key={s.id} size="small" onClick={() => setChosen(i)} disabled={s === shot}>
              {tr(s.name)}
            </Button>
          ))}
          <Button onClick={() => setFull(false)}>{tr('close')}</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export function Review({
  kind,
  runs,
  selected,
  choose,
  completed,
  pr,
}: {
  kind: string;
  runs: Run[];
  selected?: Run;
  choose: (run?: number) => void;
  completed: boolean;
  pr?: string;
}) {
  const { tr, stamp } = useLabels();
  const r = selected;
  const checks = Object.entries(r?.report.checks || {});
  return (
    <aside className="lab-result" aria-live="polite">
      <div className="lab-between lab-rail-title">
        <h3>{tr('feedback')}</h3>
        {r && <Status state={r.state} />}
      </div>
      {!r ? (
        <div className="lab-empty">
          <Glyph name={completed ? 'pass' : 'screen'} size={42} />
          <h3>{tr(completed ? 'complete' : 'noRun')}</h3>
          <p>{tr(completed ? 'resultForTeam' : 'onSubmit')}</p>
          {pr && <External href={pr}>GitHub PR</External>}
        </div>
      ) : (
        <>
          {r !== runs[0] && (
            <div className="lab-notice">
              <span>{tr('oldRun')}</span>
              <Button onClick={() => choose()} size="small">
                {tr('latest')}
              </Button>
            </div>
          )}
          <div className="lab-report-meta">
            <time dateTime={r.created}>{stamp(r.created)}</time>
            {r.report.engine && <span>{tr(r.report.engine)}</span>}
            {r.sample ? (
              <span>{tr(r.sample)}</span>
            ) : (
              <>
                {r.pr && <External href={r.pr}>{'PR #' + r.pr.split('/').pop()}</External>}
                {r.commit && (
                  <External href={git + r.repository + '/commit/' + r.commit}>
                    {r.commit.slice(0, 8)}
                  </External>
                )}
              </>
            )}
          </div>
          {active(r.state) && (
            <div className="lab-wait">
              <LinearProgress />
              <p>{tr('pending')}</p>
            </div>
          )}
          {r.report.reason && <Alert severity="warning">{tr(r.report.reason)}</Alert>}
          {checks.length > 0 && (
            <div className="lab-checks">
              {checks.map(([label, ok]) => (
                <div className="lab-row" key={label}>
                  <span className={'lab-check-icon ' + (ok ? 'passed' : 'failed')}>
                    <Glyph name={ok ? 'pass' : 'cross'} size={14} />
                  </span>
                  {tr(label)}
                </div>
              ))}
            </div>
          )}
          {r.state === 'failed' && <p className="lab-note">{tr('retryHint')}</p>}
          {r.shots.length > 0 && <Evidence key={r.id} shots={r.shots} />}
          {runs.length > 1 && (
            <details className="lab-attempts">
              <summary>
                {tr('attempts')} · {runs.length}
              </summary>
              {runs.map((run) => (
                <button
                  key={run.id}
                  onClick={() => choose(run.id)}
                  className="lab-plain lab-between"
                  aria-pressed={r.id === run.id}
                >
                  <span>{stamp(run.created)}</span>
                  <Status state={run.state} />
                </button>
              ))}
            </details>
          )}
        </>
      )}
      <div className="lab-drill">
        <Exercise key={kind} kind={kind} />
        <small className="lab-note">{tr('answerHint')}</small>
      </div>
    </aside>
  );
}
