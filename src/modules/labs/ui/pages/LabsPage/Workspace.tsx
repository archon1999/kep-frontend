import { type ReactNode, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Button, MenuItem, TextField, useMediaQuery } from '@mui/material';
import { useAttempts } from '../../../application';
import {
  missingIssues,
  prerequisites,
  sampleChoices,
  shortCommit,
  submissionUrl,
  suggestedCommit,
} from '../../../domain';
import Coach from './Coach';
import DeploymentPanel from './DeploymentPanel';
import { SiteSource, siteFor } from './LegacySites';
import { Practice } from './Practice';
import ProofForm from './ProofForm';
import { Review } from './Review';
import StudioHeading from './StudioHeading';
import { TaskNav } from './TaskNav';
import { TeamAccess } from './TeamAccess';
import {
  type Actions,
  External,
  Glyph,
  Status,
  type WorkProps,
  badge,
  git,
  jira,
  nextTicket,
  useLabels,
} from './common';
import { type LabDrafts, useDraftField } from './drafts';

const checks: Record<string, string[]> = {
  solve: ['found', 'rejectsWrong', 'acceptsRight'],
  remember: ['saved', 'rejectsWrong', 'acceptsRight'],
  mobile: ['fits', 'visual', 'acceptsRight'],
  development: ['versionCheck', 'acceptsRight', 'fits'],
  production: ['versionCheck', 'acceptsRight', 'fits'],
};
type Props = WorkProps &
  Actions & {
    team: boolean;
    task: string;
    runId: number;
    drafts: LabDrafts;
  };

export default function Workspace({ data, go, busy, send, task, team, runId, drafts }: Props) {
  const { tr, ticketCopy } = useLabels(data);
  const lesson = data.lessons?.[task];
  const unit = data.modules?.find((m) => m.tasks.includes(task));
  const [editing, setEditing] = useState<number>();
  const { tickets, completed, steps, demo } = data;
  const selected = tickets.find((t) => t.key === task) || tickets[0];
  const slug = team ? 'team' : 'solo';
  const kind = team ? selected.kind : task;
  const copy = team ? ticketCopy(selected) : undefined;
  const title = copy?.title ?? tr(kind);
  const description = copy?.description ?? tr(kind + 'Text');
  const prTitle = selected?.site ? task + ' ' + title : task;
  const site = team ? siteFor(data, task) : undefined;
  const mine = tickets.find((t) => t.mine && !t.done);
  const done = team ? selected.done : completed.includes(task);
  const requires = data.requires[task];
  const needed = team ? missingIssues(data, selected) : prerequisites(data, task);
  const locked = !done && (team ? needed.length > 0 : !!requires && !completed.includes(requires));
  const history = useAttempts(data, task, runId);
  const { runs, current } = history;
  const reported = current?.report.checks;
  const latest = runs[0];
  const repo = team ? data.teamRepository : data.repository;
  const needsAccess = team && !demo && !!data.teamAccess && data.teamAccess !== 'ready';
  const source = repo && !needsAccess ? git + repo : '';
  const deployment = !team && ['production', 'development'].includes(task);
  const target = task === 'production' ? data.production : data.development;
  const linking = !team && !demo && !repo;
  const field = linking ? 'repository' : task;
  const [url, setUrl] = useDraftField(drafts, 'url:' + field);
  const [sample, setSample] = useDraftField(drafts, 'sample:' + task);
  const { options, selected: input } = sampleChoices(data, task, team, sample);
  const cleaned = submissionUrl(url, repo, team);
  const previous = !team && !demo && suggestedCommit(data, task);
  const missingTarget = deployment && !linking && !demo && !target;
  const blocked = busy || locked || (team && demo) || (demo ? !input : !cleaned || missingTarget);
  const available = steps
    .filter(
      (k) => !completed.includes(k) && (!data.requires[k] || completed.includes(data.requires[k])),
    )
    .sort((a, b) => Number(data.requires[b] === task) - Number(data.requires[a] === task))
    .slice(0, 3);
  const next = team ? nextTicket(data) : undefined;
  const open = next && ['assigned', 'free'].includes(badge(data, next)) ? next : undefined;
  const showForm = team
    ? !needsAccess && selected.mine && !done && !demo
    : !locked && (!done || editing === latest?.id || latest?.state !== 'passed');
  const criteria = copy?.criteria ?? lesson?.criteria ?? checks[kind]?.map(tr) ?? [];
  return (
    <main className={'lab-work ' + slug} id="main-content">
      <div className="lab-workspace">
        <TaskNav {...{ data, team, task, go }} />
        <TaskPanes>
          <article
            className="lab-detail"
            id="lab-current-lesson"
            tabIndex={-1}
            key={'lesson-' + task}
          >
            <header className="lab-between">
              <div className="lab-caption">
                {team && !demo ? (
                  <External href={jira + '/browse/' + task}>{task}</External>
                ) : team ? (
                  task
                ) : unit ? (
                  unit.title + ' · ' + (unit.tasks.indexOf(task) + 1) + ' / ' + unit.tasks.length
                ) : (
                  tr('stage') + ' ' + (steps.indexOf(task) + 1) + ' / ' + steps.length
                )}
              </div>
              {team || done || locked ? (
                <Status state={team ? badge(data, selected) : done ? 'complete' : 'waiting'} />
              ) : (
                <span className="lab-key">
                  {lesson ? task.toUpperCase() : deployment ? task : 'local'}
                </span>
              )}
            </header>
            <StudioHeading
              task={task}
              team={team}
              kind={team ? 'code' : lesson?.kind || kind}
              title={title}
              description={description}
              moduleId={unit?.id || 'team'}
              tags={
                lesson?.tags ||
                (team
                  ? [site ? 'Angular ' + site.version : 'Angular', 'GitHub', 'Jira']
                  : deployment
                    ? ['HTTPS', 'GitHub', 'Playwright']
                    : ['HTML', 'JavaScript', 'Playwright'])
              }
              done={done}
              locked={!!locked}
            />
            {locked && team && (
              <div className="lab-dependency">
                <div className="lab-row">
                  <Glyph name="lock" size={16} />
                  {tr('issuePrerequisites')}
                </div>
                <ul>
                  {needed.map((id) => {
                    const issue = tickets.find((t) => t.key === id);
                    return (
                      <li key={id}>
                        {issue ? (
                          <button className="lab-plain lab-external" onClick={() => go('team', id)}>
                            {id} · {ticketCopy(issue).title} <Glyph name="arrow" />
                          </button>
                        ) : (
                          id
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {site && <SiteSource data={data} task={task} />}
            {deployment && !demo && data.deploymentProof && (
              <DeploymentPanel
                key={task}
                task={task as 'development' | 'production'}
                target={target}
                proof={data.deploymentProof}
                busy={busy}
                send={send}
              />
            )}
            {deployment && target && !demo && !data.deploymentProof && (
              <div className="lab-origin">
                <External href={target}>{target}</External>
              </div>
            )}
            {criteria.length > 0 && (
              <section className="lab-requirements">
                <div className="lab-between">
                  <h3 className="lab-row">
                    <Glyph name="target" size={19} />
                    {tr('acceptance')}
                  </h3>
                  <button
                    className="lab-plain lab-report-link"
                    onClick={() => {
                      const el = document.getElementById('lab-report-start');
                      el?.focus({ preventScroll: true });
                      el?.scrollIntoView({ block: 'start' });
                    }}
                  >
                    {current ? tr('jumpReport') + ' #' + current.id : tr('feedback')}{' '}
                    <Glyph name="down" size={14} />
                  </button>
                </div>
                <ol>
                  {criteria.map((item, i) => {
                    const status =
                      !team && reported?.[lesson ? 'criterion' + (i + 1) : checks[kind]?.[i]];
                    const checked = !team && typeof status === 'boolean';
                    return (
                      <li key={i}>
                        {checked ? (
                          <span
                            className={status ? 'passed' : 'failed'}
                            aria-label={
                              tr(status ? 'successCheck' : 'failedCheck') + ' #' + current?.id
                            }
                            role="img"
                          >
                            <Glyph name={status ? 'pass' : 'cross'} size={16} />
                          </span>
                        ) : (
                          <span>{String(i + 1).padStart(2, '0')}</span>
                        )}
                        {item}
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}
            {needsAccess && !done && <TeamAccess {...{ data, task, busy, send }} />}
            <div className="lab-tools">
              {!demo && !(team && (done || locked)) && (
                <details className="lab-howto">
                  <summary>
                    <Glyph name="branch" />
                    {tr(team ? 'teamGuide' : 'soloGuide')}
                    <Glyph name="down" size={15} />
                  </summary>
                  {team ? (
                    <>
                      <ol>
                        <li>{tr('claimHelp')}</li>
                        <li>{tr('forkHelp')}</li>
                        {site && (
                          <li>
                            {tr('siteInstructions')} <code>sites/{site.host}</code>
                          </li>
                        )}
                        <li>
                          {tr('branchHelp')} <code>{prTitle}</code>
                        </li>
                      </ol>
                      {source && (
                        <div className="lab-row">
                          <External
                            href={source + (site ? '/tree/main/sites/' + site.host : '#readme')}
                          >
                            README · GitHub
                          </External>
                          <External href={source + '/fork'}>{tr('makeFork')}</External>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p>{tr(lesson ? 'proofReal' : 'soloBrief')}</p>
                      <p>{tr('linkHelp')}</p>
                      {deployment && (
                        <p>
                          {tr('deployHelp')}{' '}
                          <code>
                            {'{"commit":"' + (previous ? previous.slice(-40) : '…') + '"}'}
                          </code>
                        </p>
                      )}
                      {source && <External href={source + '/commits'}>{tr('commits')}</External>}
                    </>
                  )}
                </details>
              )}
              {(!team || (site && !done && !locked && !demo)) && (
                <Practice
                  drafts={drafts}
                  task={task}
                  title={title}
                  detail={description}
                  criteria={criteria}
                  scope={
                    site
                      ? [
                          task,
                          'https://' + site.host + site.route,
                          'sites/' + site.host,
                          ...(site.area ? [site.area] : []),
                        ]
                      : undefined
                  }
                />
              )}
            </div>
            {locked && !team && needed.length > 0 && (
              <div className="lab-dependency">
                <div className="lab-row">
                  <Glyph name="lock" size={16} />
                  {tr('needs')} · {needed.length}
                </div>
                <button className="lab-plain lab-external" onClick={() => go('solo', needed[0])}>
                  {tr('startHere')} · {tr(needed[0])} <Glyph name="arrow" />
                </button>
                {needed.length > 1 && (
                  <details>
                    <summary>{tr('unlockRoute')}</summary>
                    <ol>
                      {needed.map((id) => (
                        <li key={id}>
                          <button className="lab-plain" onClick={() => go('solo', id)}>
                            {tr(id)}
                          </button>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            )}
            {team && demo && <p role="status">{tr('private')}</p>}
            {team && !demo && !needsAccess && !done && !selected.mine && (
              <div className="lab-form">
                {!locked && <p>{tr('claimHelp')}</p>}
                <div className="lab-row">
                  <Button
                    variant="contained"
                    disabled={busy || locked || selected.taken || !!mine}
                    onClick={() => void send({ action: 'take', task })}
                    endIcon={<Glyph name="arrow" />}
                  >
                    {tr(selected.taken ? 'taken' : 'claim')}
                  </Button>
                  {mine && (
                    <Button onClick={() => go('team', mine.key)}>
                      {tr('mineOnly')} · {mine.key}
                    </Button>
                  )}
                </div>
              </div>
            )}
            {done && (
              <div className="lab-next">
                {team ? (
                  open && (
                    <Button
                      variant="contained"
                      endIcon={<Glyph name="arrow" />}
                      onClick={() => go('team', open.key)}
                    >
                      {tr(open.mine ? 'mineOnly' : 'nextIssue')} · {open.key}
                    </Button>
                  )
                ) : available.length > 0 ? (
                  <>
                    <h3>{tr('choosePath')}</h3>
                    {available.map((step) => (
                      <button
                        key={step}
                        className="lab-plain lab-between"
                        onClick={() => go('solo', step)}
                      >
                        {tr(step)}
                        <Glyph name="arrow" />
                      </button>
                    ))}
                  </>
                ) : (
                  <Button
                    variant="contained"
                    endIcon={<Glyph name="arrow" />}
                    onClick={() => go('team')}
                  >
                    {tr('team')}
                  </Button>
                )}
                {!team && !showForm && (
                  <button className="lab-plain lab-external" onClick={() => setEditing(latest.id)}>
                    {tr('retryTask')}
                  </button>
                )}
              </div>
            )}
            {showForm && lesson && !linking && (
              <ProofForm
                drafts={drafts.proofs}
                previousFiles={latest?.report.files}
                lesson={lesson}
                task={task}
                repo={repo}
                options={options}
                initial={input}
                busy={busy}
                demo={demo}
                submit={(action) => {
                  if (runId) go(slug, task);
                  return send(action);
                }}
              />
            )}
            {showForm && (!lesson || linking) && (
              <form
                className="lab-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (blocked) return;
                  if (runId) go(slug, task);
                  void send({
                    action: linking ? 'connect' : 'submit',
                    task,
                    ...(demo ? { sample: input } : { url: cleaned }),
                  });
                }}
              >
                <div className="lab-between">
                  <h3>{tr(linking ? 'connect' : 'submitTitle')}</h3>
                  {team && (
                    <Button
                      size="small"
                      disabled={busy}
                      onClick={() => void send({ action: 'release', task })}
                    >
                      {tr('release')}
                    </Button>
                  )}
                </div>
                {demo ? (
                  <>
                    <p>{tr(deployment ? 'previewStep' : 'samplesIntro')}</p>
                    {requires && (
                      <small className="lab-note">
                        {tr('qualifiedSample')} · {tr(requires)}
                      </small>
                    )}
                    <TextField
                      size="small"
                      fullWidth
                      select
                      label={tr('example')}
                      disabled={busy}
                      value={input}
                      onChange={(e) => setSample(e.target.value)}
                    >
                      {options.map((name) => (
                        <MenuItem key={name} value={name}>
                          {tr(name)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </>
                ) : (
                  <>
                    {team && (
                      <p>
                        {tr('prTitle')} · <code>{prTitle}</code>
                      </p>
                    )}
                    <p>
                      {tr(
                        team
                          ? 'mergeInfo'
                          : linking
                            ? 'connectHelp'
                            : deployment
                              ? 'deployHelp'
                              : 'linkHelp',
                      )}
                    </p>
                    {missingTarget && <p role="status">{tr('missingTarget')}</p>}
                    {previous && previous !== cleaned && (
                      <div>
                        <Button
                          variant="outlined"
                          size="small"
                          disabled={busy}
                          onClick={() => setUrl(previous)}
                        >
                          {tr('useCommit')} · {shortCommit(previous)}
                        </Button>
                      </div>
                    )}
                    <TextField
                      size="small"
                      fullWidth
                      type="url"
                      required
                      error={!!url.trim() && !cleaned}
                      helperText={
                        !!url.trim() && !cleaned
                          ? tr(linking ? 'invalidRepo' : team ? 'invalidPr' : 'invalidCommit')
                          : undefined
                      }
                      label={tr(linking ? 'setup' : team ? 'prUrl' : 'commitUrl')}
                      placeholder={
                        git +
                        (repo || 'owner/repo') +
                        (linking ? '' : team ? '/pull/…' : '/commit/…')
                      }
                      disabled={busy || locked}
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                    <small className="lab-note">{tr('reviewNotice')}</small>
                  </>
                )}
                <div>
                  <Button
                    variant="contained"
                    type="submit"
                    disabled={blocked}
                    endIcon={<Glyph name="arrow" />}
                  >
                    {tr(linking ? 'connect' : latest ? 'retry' : 'check')}
                  </Button>
                </div>
              </form>
            )}
            {data.ai && (!runId || current) && (
              <Coach
                drafts={drafts}
                key={task + '-' + (current?.id || 0)}
                task={task}
                run={current?.id}
                data={data}
                go={go}
              />
            )}
          </article>
          <Review
            key={'review-' + task}
            kind={kind}
            issueTitle={team ? title : undefined}
            lesson={lesson}
            history={history}
            pinned={!!runId}
            choose={(id) => go(slug, task, id)}
            completed={done}
            pr={team ? selected.pr : undefined}
          />
        </TaskPanes>
      </div>
    </main>
  );
}

// Keep a continuous reading order on phones, including the in-page report links.
function TaskPanes({ children }: { children: [ReactNode, ReactNode] }) {
  const { tr } = useLabels();
  const stacked = useMediaQuery('(max-width:960px)');
  const narrow = useMediaQuery('(max-width:1200px)');
  if (stacked) return <>{children}</>;
  return (
    <PanelGroup direction="horizontal" className="lab-split">
      <Panel defaultSize={narrow ? 60 : 65} minSize={45}>
        {children[0]}
      </Panel>
      <PanelResizeHandle
        aria-label={tr('resize')}
        className="lab-resize"
        hitAreaMargins={{ fine: 8, coarse: 15 }}
      />
      <Panel defaultSize={narrow ? 40 : 35} minSize={narrow ? 38 : 28}>
        {children[1]}
      </Panel>
    </PanelGroup>
  );
}
