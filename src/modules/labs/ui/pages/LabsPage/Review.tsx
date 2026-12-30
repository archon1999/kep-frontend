import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
} from '@mui/material';
import { type useAttempts, useShot } from '../../../application';
import { type Lesson, type Run, active, shortCommit } from '../../../domain';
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
  lesson,
  history,
  pinned,
  choose,
  completed,
  pr,
}: {
  kind: string;
  lesson?: Lesson;
  history: ReturnType<typeof useAttempts>;
  pinned: boolean;
  choose: (run?: number) => void;
  completed: boolean;
  pr?: string;
}) {
  const { tr, stamp } = useLabels();
  const { runs, current: r, loading, unavailable, retry, fetching, more, loadMore } = history;
  const evidence = r?.report.observations;
  const checks = Object.entries(r?.report.checks || {});
  const heading = useRef<HTMLDivElement>(null);
  const wasPinned = useRef(pinned);
  const pending = !!r && active(r.state);
  useEffect(() => {
    if (loading) return;
    const show = pinned || wasPinned.current || pending;
    wasPinned.current = pinned;
    if (!show) return;
    const frame = requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [pinned, loading, pending, r?.id]);
  return (
    <aside className="lab-result" aria-live="polite">
      <div className="lab-between lab-rail-title" ref={heading} tabIndex={-1}>
        <h3>
          {tr('feedback')}
          {r && <small className="lab-run-id"> #{r.id}</small>}
        </h3>
        {r && <Status state={r.state} />}
      </div>
      {unavailable && (
        <Alert severity="warning" action={<Button onClick={retry}>{tr('retry')}</Button>}>
          {tr('loadError')}
        </Alert>
      )}
      {unavailable && !r ? null : loading ? (
        <LinearProgress />
      ) : !r && pinned ? (
        <div className="lab-empty">
          <Glyph name="question" size={42} />
          <p>{tr('missingRun')}</p>
          <Button variant="outlined" onClick={() => choose()}>
            {tr('latest')}
          </Button>
        </div>
      ) : !r ? (
        <div className="lab-empty">
          <Glyph name={completed ? 'pass' : 'screen'} size={42} />
          <h3>{tr(completed ? 'complete' : 'noRun')}</h3>
          <p>{tr(completed ? 'resultForTeam' : lesson ? 'proofWaiting' : 'onSubmit')}</p>
          {pr && <External href={pr}>GitHub PR</External>}
        </div>
      ) : (
        <>
          {r.id !== runs[0]?.id && (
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
                    {shortCommit(r.commit)}
                  </External>
                )}
              </>
            )}
          </div>
          {active(r.state) && (
            <div className="lab-wait" role="status">
              <LinearProgress />
              <p>
                {tr(r.state === 'queued' ? 'pendingQueue' : lesson ? 'pendingFiles' : 'pending')}
              </p>
            </div>
          )}
          {r.report.reason && (
            <Alert severity="warning">
              {tr(
                lesson && r.report.reason === 'evidence'
                  ? 'proofWrong'
                  : r.report.reason === 'size'
                    ? 'proofSize'
                    : r.report.reason,
              )}
            </Alert>
          )}
          {lesson && r.report.files?.length ? (
            <div className="lab-files">
              {r.report.files.map((f) => (
                <div key={f}>
                  <Glyph name="code" size={15} />
                  {r.sample ? (
                    <code>{f}</code>
                  ) : (
                    <External
                      href={
                        git +
                        r.repository +
                        '/blob/' +
                        r.commit +
                        '/' +
                        f.split('/').map(encodeURIComponent).join('/')
                      }
                    >
                      {f}
                    </External>
                  )}
                </div>
              ))}
            </div>
          ) : null}
          {lesson && r.report.feedback && (
            <div className="lab-advice">
              <h3>{tr('reviewFeedback')}</h3>
              <p>{r.report.feedback}</p>
            </div>
          )}
          {evidence && (
            <div className="lab-observed">
              <h3>{tr('observations')}</h3>
              {[
                { label: 'wrong', value: evidence.wrong, response: evidence.wrongResponse },
                { label: 'correct', value: evidence.expected, response: evidence.correctResponse },
              ].map(({ label, value, response }) => (
                <div key={label} className="lab-between">
                  <span>
                    {tr(label)} <code>{value}</code>
                  </span>
                  <strong className={response === label ? 'passed' : 'failed'}>
                    {tr(
                      response === 'correct'
                        ? 'observedYes'
                        : response === 'wrong'
                          ? 'observedNo'
                          : 'observedUnknown',
                    )}
                  </strong>
                </div>
              ))}
            </div>
          )}
          {checks.length > 0 && (
            <div className="lab-checks">
              {checks.map(([label, ok]) => (
                <div className="lab-row" key={label}>
                  <span className={'lab-check-icon ' + (ok ? 'passed' : 'failed')}>
                    <Glyph name={ok ? 'pass' : 'cross'} size={14} />
                  </span>
                  {lesson && label.startsWith('criterion')
                    ? lesson.criteria[Number(label.slice(9)) - 1]
                    : tr(lesson && label === 'evidence' ? 'filesReviewed' : label)}
                </div>
              ))}
            </div>
          )}
          {r.state === 'failed' && <p className="lab-note">{tr('retryHint')}</p>}
          {r.shots.length > 0 && <Evidence key={r.id} shots={r.shots} />}
          {(runs.length > 1 || more) && (
            <details className="lab-attempts">
              <summary>
                {tr('attempts')} · {runs.length}
                {more ? '+' : ''}
              </summary>
              {runs.map((run) => (
                <button
                  key={run.id}
                  onClick={() => choose(run.id)}
                  className="lab-plain lab-between"
                  aria-pressed={r.id === run.id}
                >
                  <span className="lab-attempt-name">
                    <span>
                      <b>#{run.id}</b> · {stamp(run.created)}
                    </span>
                    <small>{run.sample ? tr(run.sample) : shortCommit(run.commit)}</small>
                  </span>
                  <Status state={run.state} />
                </button>
              ))}
              {more && (
                <Button size="small" disabled={fetching} onClick={loadMore}>
                  {tr('more')}
                </Button>
              )}
            </details>
          )}
        </>
      )}
      <div className="lab-drill">
        {lesson ? (
          <div className="lab-review-questions">
            <h3>{tr('selfCheck')}</h3>
            <p>{tr('self' + lesson.kind)}</p>
            <small className="lab-note">{tr('evidenceLimit')}</small>
          </div>
        ) : (
          <>
            <Exercise key={kind} kind={kind} />
            <small className="lab-note">{tr('answerHint')}</small>
          </>
        )}
      </div>
    </aside>
  );
}
