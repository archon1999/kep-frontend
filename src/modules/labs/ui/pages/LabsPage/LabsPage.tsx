import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  MenuItem,
  TextField,
} from '@mui/material';
import { useLabAction, useLabs, useShot } from '../../../application';
import { type Run, type Ticket, active } from '../../../domain';
import Illustration from './Illustration';
import './labs.css';

const jira = 'https://kepuz.atlassian.net';
const repo = 'https://github.com/';
type Project = 'solo' | 'team';
const badge = (item: Ticket) =>
  item.done ? 'complete' : item.mine ? 'assigned' : item.taken ? 'taken' : 'free';
const checks: Record<string, string[]> = {
  solve: ['found', 'rejectsWrong', 'acceptsRight'],
  remember: ['saved', 'rejectsWrong', 'acceptsRight'],
  mobile: ['fits', 'visual', 'acceptsRight'],
  development: ['versionCheck', 'acceptsRight', 'fits'],
  production: ['versionCheck', 'acceptsRight', 'fits'],
};
function Feedback({ run }: { run: Run }) {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<{ id: number; name: string }>();
  const { data, error } = useShot(photo?.id);
  const tr = (name: string) => t('labs.' + name, { defaultValue: t('labs.unknown') });
  return (
    <section className="lab-result" aria-live="polite">
      <div className="lab-row">
        <h3>{tr('feedback')}</h3>
        <span className={'lab-status ' + run.state}>{tr(run.state)}</span>
      </div>
      <div className="lab-muted">
        {[
          run.sample ? tr(run.sample) : run.repository,
          run.commit.slice(0, 8),
          run.report.engine ? tr(run.report.engine) : null,
        ]
          .filter(Boolean)
          .join(' · ')}
      </div>
      {active(run.state) && (
        <>
          <LinearProgress sx={{ my: 2 }} />
          <p>{tr('pending')}</p>
        </>
      )}
      {run.report.reason && <Alert severity="warning">{tr(run.report.reason)}</Alert>}
      {Object.entries(run.report.checks || {}).map(([name, pass]) => (
        <div className="lab-test" key={name}>
          <strong className={pass ? 'passed' : 'failed'}>{pass ? '✓' : '×'}</strong>
          {tr(name)}
        </div>
      ))}
      {run.state === 'failed' && <p>{tr('retryHint')}</p>}
      {run.shots.length > 0 && (
        <div className="lab-actions">
          <strong>{tr('evidence')}</strong>
          {run.shots.map((shot) => (
            <Button key={shot.id} size="small" variant="outlined" onClick={() => setPhoto(shot)}>
              {tr(shot.name)}
            </Button>
          ))}
        </div>
      )}
      <Dialog open={!!photo} maxWidth="md" onClose={() => setPhoto(undefined)}>
        <DialogTitle>{photo && tr(photo.name)}</DialogTitle>
        <DialogContent>
          {error ? (
            <Alert severity="error">{tr('loadError')}</Alert>
          ) : data ? (
            <img
              src={data}
              style={{ display: 'block', maxWidth: '100%', maxHeight: '68vh', margin: 'auto' }}
              alt={photo ? tr(photo.name) : ''}
            />
          ) : (
            <CircularProgress />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPhoto(undefined)}>{tr('close')}</Button>
        </DialogActions>
      </Dialog>
    </section>
  );
}
export default function LabsPage() {
  const { t, i18n } = useTranslation();
  const tr = (key: string) => t('labs.' + key, { defaultValue: t('labs.unknown') });
  const { data, error, mutate } = useLabs();
  const { send, problem, pending, clear } = useLabAction(mutate);
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [sample, setSample] = useState('classic');
  const [teamSample, setTeamSample] = useState('original');
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [reset, setReset] = useState(false);
  useEffect(() => {
    if (!data || params.has('task')) return;
    const project = params.get('project');
    if (project === 'team' || project === 'solo') {
      const task =
        project === 'team'
          ? (
              data.tickets.find((item) => item.mine && !item.done) ||
              data.tickets.find((item) => !item.taken) ||
              data.tickets[0]
            ).key
          : data.steps.find((item) => !data.completed.includes(item)) ||
            data.steps[data.steps.length - 1];
      setParams({ project, task }, { replace: true });
    }
  }, [data, params, setParams]);
  if (!data)
    return error ? (
      <Alert
        severity="warning"
        action={<Button onClick={() => void mutate()}>{tr('retry')}</Button>}
      >
        {tr(error.status === 404 ? 'private' : 'loadError')}
      </Alert>
    ) : (
      <LinearProgress />
    );
  const { steps, tickets, completed, runs, demo } = data;
  const requested = params.get('project');
  const team = requested === 'team';
  const home = !team && requested !== 'solo';
  const chosen = params.get('task') || '';
  const mine = tickets.find((item) => item.mine && !item.done);
  const current = steps.find((s) => !completed.includes(s)) || steps[steps.length - 1];
  const selected =
    tickets.find((item) => item.key === chosen) ||
    mine ||
    tickets.find((item) => !item.taken) ||
    tickets[0];
  const task = team ? selected.key : steps.includes(chosen) ? chosen : current;
  const label = team ? selected.kind : task;
  const index = steps.indexOf(task);
  const next = steps[index + 1];
  const locked = !team && index > 0 && !completed.includes(steps[index - 1]);
  const done = team ? selected.done : completed.includes(task);
  const latest =
    runs.find((r) => r.task === task && r.id === Number(params.get('run'))) ||
    runs.find((r) => r.task === task);
  const busy = pending || runs.some((r) => active(r.state));
  const input = team ? teamSample : sample;
  const linking = !team && !demo && !data.repository;
  const field = linking ? 'repository' : task;
  const url = urls[field] || '';
  const go = (project?: Project, id?: string, run?: number) => {
    clear();
    setParams(
      project
        ? {
            project,
            task: id || (project === 'team' ? selected.key : current),
            ...(run ? { run: String(run) } : {}),
          }
        : {},
    );
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const progress = (part: Project) =>
    part === 'team' ? tickets.filter((item) => item.done).length : completed.length;
  const filtered = tickets.filter((item) =>
    filter === 'mine' ? item.mine : filter === 'free' ? !item.taken && !item.done : true,
  );
  const repoName = team ? data.teamRepository : data.repository;
  const sourceLink = repoName ? repo + repoName : '';
  const showForm = team ? selected.mine && !selected.done : !locked;
  const development = !team && ['development', 'production'].includes(task);
  const target = task === 'production' ? data.production : data.development;
  const slug = team ? 'team' : 'solo';
  const history = runs.slice(0, 5);
  return (
    <Box
      className="labs"
      sx={(theme) => ({
        '--labs-paper': theme.vars.palette.background.paper,
        '--labs-line': theme.vars.palette.divider,
        '--labs-muted': theme.vars.palette.text.secondary,
        '--labs-accent': theme.vars.palette.primary.main,
        '--labs-wash': theme.vars.palette.action.hover,
      })}
    >
      <div className="lab-row lab-heading">
        <div>
          {!home && (
            <button className="lab-link" onClick={() => go()}>
              ← {tr('title')}
            </button>
          )}
          <div className="lab-actions">
            <h1>{tr(home ? 'title' : slug)}</h1>
            <span className="lab-badge">{tr('beta')}</span>
          </div>
          <p>{tr(home ? 'subtitle' : slug + 'Text')}</p>
        </div>
        {demo && (
          <div className="lab-actions">
            <Chip size="small" variant="outlined" color="info" label={tr('demo')} />
            {(runs.length > 0 || mine) && (
              <Button size="small" disabled={busy} onClick={() => setReset(true)}>
                {tr('resetAll')}
              </Button>
            )}
          </div>
        )}
      </div>
      {problem && (
        <Alert sx={{ mb: 2 }} severity="error" onClose={clear}>
          {tr(problem === 'taken' ? 'claimError' : problem)}
        </Alert>
      )}
      {home ? (
        <>
          <div className="lab-cards">
            {(['solo', 'team'] as const).map((part) => {
              const shared = part === 'team';
              const count = shared ? tickets.length : steps.length;
              const n = progress(part);
              return (
                <button className="lab-project lab-panel" key={part} onClick={() => go(part)}>
                  <div className="lab-art">
                    <Illustration team={shared} />
                  </div>
                  <div className="lab-pad">
                    <div className="lab-row">
                      <strong className={'lab-tag ' + part}>{tr(part + 'Caption')}</strong>
                      <span className="lab-muted">
                        {count} {tr(shared ? 'tickets' : 'steps')}
                      </span>
                    </div>
                    <h2>{tr(part)}</h2>
                    <p>{tr(part + 'Text')}</p>
                    <div className="lab-actions lab-tools">
                      {(shared
                        ? ['Angular', 'GitHub', 'Jira']
                        : ['GitHub', 'AI', 'Playwright']
                      ).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <div className="lab-row lab-foot">
                      <span className={'lab-cta ' + part}>
                        {tr(shared ? 'board' : n ? 'continue' : 'start')} <span>→</span>
                      </span>
                      <span className="lab-muted">
                        {n}/{count} {tr('doneOf')}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <section className="lab-panel lab-pad lab-guide">
            <h3>{tr('how')}</h3>
            <div className="lab-columns">
              {[1, 2, 3].map((i) => (
                <div key={i} className="lab-guide-item">
                  <span className="lab-num">{i}</span>
                  <div>
                    <strong>{tr('guide' + i)}</strong>
                    <p>{tr('desc' + i)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          {history.length > 0 && (
            <section className="lab-panel lab-pad">
              <h3>{tr('history')}</h3>
              {history.map((run) => {
                const ticket = tickets.find((item) => item.key === run.task);
                return (
                  <button
                    key={run.id}
                    className="lab-history"
                    onClick={() => go(ticket ? 'team' : 'solo', run.task, run.id)}
                  >
                    <strong>{tr(ticket?.kind || run.task)}</strong>
                    <span className="lab-muted">
                      {new Date(run.created).toLocaleString(i18n.language, {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span className={'lab-status ' + run.state}>{tr(run.state)}</span>
                  </button>
                );
              })}
            </section>
          )}
        </>
      ) : (
        <div className="lab-workspace">
          <aside className="lab-panel lab-nav">
            <div className="lab-row">
              <h3>{tr(team ? 'board' : 'road')}</h3>
              <span className="lab-muted">
                {progress(slug)}/{team ? tickets.length : steps.length}
              </span>
            </div>
            {team ? (
              <>
                <div className="lab-actions lab-filter">
                  {['all', 'free', 'mine'].map((key) => (
                    <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                      {tr(key)}
                    </button>
                  ))}
                </div>
                {!filtered.length && <p>{tr('none')}</p>}
                {filtered.map((item) => (
                  <button
                    key={item.key}
                    aria-current={item.key === task}
                    className="lab-nav-item"
                    onClick={() => go('team', item.key)}
                  >
                    <span>
                      <span className="lab-row">
                        <span className="lab-muted">{item.key}</span>
                        <small className={'lab-status ' + badge(item)}>{tr(badge(item))}</small>
                      </span>
                      {tr(item.kind)}
                    </span>
                  </button>
                ))}
                {!demo && (
                  <Button
                    href={jira + '/jira/software/projects/OLD/boards/3/backlog'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {tr('jiraLink')} ↗
                  </Button>
                )}
              </>
            ) : (
              steps.map((key, i) => (
                <button
                  key={key}
                  aria-current={task === key}
                  className="lab-nav-item"
                  onClick={() => go('solo', key)}
                >
                  <span className={'lab-num ' + (completed.includes(key) ? 'completed' : '')}>
                    {completed.includes(key) ? '✓' : i + 1}
                  </span>
                  <span>{tr(key)}</span>
                </button>
              ))
            )}
          </aside>
          <article className="lab-panel lab-pad lab-detail">
            <div className="lab-row">
              <strong className={'lab-tag ' + slug}>
                {team ? task : tr('stage') + ' ' + (index + 1) + ' / ' + steps.length}
              </strong>
              {done ? (
                <span className="lab-status complete">{tr('complete')}</span>
              ) : team ? (
                <span className={'lab-status ' + badge(selected)}>{tr(badge(selected))}</span>
              ) : null}
            </div>
            <h2>{tr(label)}</h2>
            <p>{tr(label + 'Text')}</p>
            <div className="lab-actions">
              {sourceLink && (
                <Button size="small" href={sourceLink} target="_blank" rel="noreferrer">
                  {tr('sourceLink')} ↗
                </Button>
              )}
              {team && !demo && (
                <Button
                  size="small"
                  href={jira + '/browse/' + task}
                  target="_blank"
                  rel="noreferrer"
                >
                  {tr('jiraLink')} ↗
                </Button>
              )}
              {development && target && (
                <Button size="small" href={target} target="_blank" rel="noreferrer">
                  {tr('open')} ↗
                </Button>
              )}
            </div>
            <h3>{tr('acceptance')}</h3>
            <ul>
              {(team ? [label + 'Criteria'] : checks[task] || []).map((k) => (
                <li key={k}>{tr(k)}</li>
              ))}
            </ul>
            <details>
              <summary>{tr('hint')}</summary>
              <p>{tr('advice')}</p>
            </details>
            {locked && <Alert severity="info">{tr('locked')}</Alert>}
            {team && !done && (
              <div className="lab-claim">
                <p>{tr('claimHelp')}</p>
                {!demo && <p>{tr('reviewNotice')}</p>}
                {!selected.mine ? (
                  <Button
                    disabled={busy || selected.taken || !!mine}
                    variant="contained"
                    onClick={() => void send({ action: 'take', task })}
                  >
                    {tr(selected.taken ? 'taken' : 'claim')}
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    disabled={busy}
                    onClick={() => void send({ action: 'release', task })}
                  >
                    {tr('release')}
                  </Button>
                )}
                {mine && !selected.mine && (
                  <Button onClick={() => go('team', mine.key)}>
                    {tr('mine')} · {mine.key}
                  </Button>
                )}
              </div>
            )}
            {showForm && (
              <div className="lab-form">
                {demo ? (
                  <>
                    <p>{tr(development ? 'previewStep' : 'demoNote')}</p>
                    <TextField
                      fullWidth
                      select
                      label={tr('example')}
                      disabled={busy}
                      value={input}
                      onChange={(e) => (team ? setTeamSample : setSample)(e.target.value)}
                    >
                      {(team ? ['original', 'patch'] : ['classic', 'journey', 'broken']).map(
                        (name) => (
                          <MenuItem key={name} value={name}>
                            {tr(name)}
                          </MenuItem>
                        ),
                      )}
                    </TextField>
                  </>
                ) : (
                  <>
                    {!team && (
                      <p>{tr(linking ? 'connectHelp' : development ? 'deployHelp' : 'linkHelp')}</p>
                    )}
                    <TextField
                      disabled={busy}
                      fullWidth
                      label={tr(linking ? 'setup' : team ? 'prUrl' : 'commitUrl')}
                      placeholder={
                        repo +
                        (repoName || 'owner/repo') +
                        (linking ? '' : team ? '/pull/…' : '/commit/…')
                      }
                      value={url}
                      onChange={(e) => setUrls({ ...urls, [field]: e.target.value })}
                    />
                    {!team && <p>{tr('reviewNotice')}</p>}
                  </>
                )}
                <div className="lab-actions">
                  <Button
                    variant="contained"
                    disabled={busy || (!demo && !url.trim())}
                    onClick={() => {
                      if (params.has('run')) setParams({ project: slug, task }, { replace: true });
                      void send({
                        action: linking ? 'connect' : 'submit',
                        task,
                        ...(demo ? { sample: input } : { url }),
                      });
                    }}
                  >
                    {tr(linking ? 'connect' : latest ? 'retry' : 'check')}
                  </Button>
                  {done && next && <Button onClick={() => go('solo', next)}>{tr('next')} →</Button>}
                </div>
              </div>
            )}
            {latest && <Feedback key={latest.id} run={latest} />}
          </article>
        </div>
      )}
      <Dialog open={reset} onClose={() => setReset(false)}>
        <DialogTitle>{tr('resetAll')}</DialogTitle>
        <DialogContent>{tr('resetInfo')}</DialogContent>
        <DialogActions>
          <Button onClick={() => setReset(false)}>{tr('cancel')}</Button>
          <Button
            color="error"
            onClick={() => {
              setReset(false);
              void send({ action: 'reset' });
              go();
            }}
          >
            {tr('resetAll')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
