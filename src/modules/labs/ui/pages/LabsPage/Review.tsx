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
import { type Lesson, type Run, active, reviewSummary, shortCommit } from '../../../domain';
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

function ApiResult({ run }: { run: Run }) {
  const { tr } = useLabels();
  const { runtime, checks } = run.report;
  if (!runtime) return null;
  const { entry, port, outcome, status, count } = runtime;
  const result = outcome ?? (active(run.state) ? 'pending' : 'unavailable');
  let verdict: Run['state'] = 'inconclusive';
  if (result === 'pending') verdict = run.state;
  if (checks?.http === true && result === 'ok') verdict = 'passed';
  if (checks?.http === false) verdict = 'failed';
  return (
    <section className="lab-api lab-api-result">
      <div className="lab-between">
        <code>GET /api/problems</code>
        <Status state={verdict} />
      </div>
      <small className="lab-note">
        <code>{entry}</code> · {tr('apiPort')} {port}
        {status != null && ' · HTTP ' + status}
        {count != null && ' · ' + tr('apiCount') + ' ' + count}
      </small>
      {result !== 'pending' && !(result === 'ok' && verdict !== 'passed') && (
        <p>{tr('apiResult.' + result)}</p>
      )}
      {verdict !== 'passed' && result !== 'pending' && (
        <small className="lab-note">{tr('apiSkipped')}</small>
      )}
    </section>
  );
}

export function Review({
  kind,
  issueTitle,
  lesson,
  history,
  pinned,
  choose,
  completed,
  pr,
}: {
  kind: string;
  issueTitle?: string;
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
  const runtime = r?.report.runtime;
  const checks = Object.entries(r?.report.checks || {}).filter(
    ([key]) => key !== 'http' || !runtime,
  );
  const heading = useRef<HTMLDivElement>(null);
  const wasPinned = useRef(pinned);
  const pending = !!r && active(r.state);
  const historical = !!r && !!runs.length && r.id !== runs[0].id;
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
      <div className="lab-between lab-rail-title" id="lab-report-start" ref={heading} tabIndex={-1}>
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
          {pinned && (
            <div className="lab-notice">
              <span>{tr(historical ? 'oldRun' : 'pinnedRun')}</span>
              {historical && (
                <span className="lab-row">
                  {tr('latest')} #{runs[0].id}
                  <Status state={runs[0].state} />
                </span>
              )}
              <Button onClick={() => choose()} size="small">
                {tr('liveResult')}
              </Button>
            </div>
          )}
          <div className="lab-report-meta">
            <time dateTime={r.created}>{stamp(r.created)}</time>
            {r.report.engine && (!runtime || runtime.outcome === 'ok') && (
              <span>{tr(r.report.engine)}</span>
            )}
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
          {r.report.release && (
            <p className="lab-note" role="status">
              {tr('release_' + r.report.release)}
            </p>
          )}
          {runtime && <ApiResult run={r} />}
          {active(r.state) && (
            <div className="lab-wait" role="status">
              <LinearProgress />
              <p>
                {tr(
                  r.state === 'queued'
                    ? 'pendingQueue'
                    : runtime
                      ? 'apiPending'
                      : lesson
                        ? 'pendingFiles'
                        : 'pending',
                )}
              </p>
            </div>
          )}
          {r.report.reason &&
            !(runtime && r.report.checks?.http === false && r.report.reason === 'criteria') && (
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
          {r.report.feedback && (
            <div className="lab-advice">
              <h3>{tr('reviewFeedback')}</h3>
              <p>{reviewSummary(r.report)}</p>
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
              {checks.map(([label, ok]) => {
                const mergePending = label === 'merged' && !ok;
                const citation = r.report.citations?.[label];
                const showLine =
                  !!citation &&
                  r.report.files?.includes(citation.file) &&
                  Number.isSafeInteger(citation.line) &&
                  citation.line > 0;
                const lineLabel = showLine ? citation.file + ':' + citation.line : '';
                return (
                  <div className="lab-row" key={label}>
                    <span
                      className={'lab-check-icon ' + (mergePending ? '' : ok ? 'passed' : 'failed')}
                      role="img"
                      aria-label={tr(
                        mergePending ? 'mergePending' : ok ? 'successCheck' : 'failedCheck',
                      )}
                    >
                      <Glyph name={mergePending ? 'time' : ok ? 'pass' : 'cross'} size={14} />
                    </span>
                    <div className="lab-criterion">
                      {mergePending
                        ? tr('mergePending')
                        : issueTitle && label === kind
                          ? issueTitle
                          : lesson && label.startsWith('criterion')
                            ? lesson.criteria[Number(label.slice(9)) - 1]
                            : tr(lesson && label === 'evidence' ? 'filesReviewed' : label)}
                      {showLine && (
                        <div className="lab-line-ref" title={tr('reviewLine')}>
                          {r.sample || !r.commit || !r.repository ? (
                            <code>{lineLabel}</code>
                          ) : (
                            <External
                              href={
                                git +
                                r.repository +
                                '/blob/' +
                                r.commit +
                                '/' +
                                citation.file.split('/').map(encodeURIComponent).join('/') +
                                '#L' +
                                citation.line
                              }
                            >
                              {lineLabel}
                            </External>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {Object.entries(r.report.citations || {})
            .filter(
              ([key, citation]) =>
                !checks.some(([label]) => label === key) &&
                r.report.files?.includes(citation.file) &&
                Number.isSafeInteger(citation.line) &&
                citation.line > 0,
            )
            .map(([key, citation]) => (
              <div className="lab-line-ref" key={key} title={tr('reviewLine')}>
                {r.sample || !r.commit || !r.repository ? (
                  <code>{citation.file + ':' + citation.line}</code>
                ) : (
                  <External
                    href={
                      git +
                      r.repository +
                      '/blob/' +
                      r.commit +
                      '/' +
                      citation.file.split('/').map(encodeURIComponent).join('/') +
                      '#L' +
                      citation.line
                    }
                  >
                    {citation.file + ':' + citation.line}
                  </External>
                )}
              </div>
            ))}
          {!historical && r.state === 'failed' && <p className="lab-note">{tr('retryHint')}</p>}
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
      {!issueTitle && (
        <div className="lab-drill">
          {lesson && !lesson.practice ? (
            <div className="lab-review-questions">
              <h3>{tr('selfCheck')}</h3>
              <p>{tr('self' + lesson.kind)}</p>
              <small className="lab-note">{tr(runtime ? 'apiLimit' : 'evidenceLimit')}</small>
            </div>
          ) : (
            <>
              <Exercise key={kind} kind={kind} scenario={lesson?.practice} />
              <small className="lab-note">{tr('answerHint')}</small>
              {lesson && (
                <small className="lab-note">{tr(runtime ? 'apiLimit' : 'evidenceLimit')}</small>
              )}
            </>
          )}
        </div>
      )}
      <button
        className="lab-plain lab-report-link lab-return"
        onClick={() => {
          const el = document.getElementById('lab-current-lesson');
          el?.focus({ preventScroll: true });
          el?.scrollIntoView({ block: 'start' });
        }}
      >
        {tr('jumpLesson')} <Glyph name="down" size={14} />
      </button>
    </aside>
  );
}
