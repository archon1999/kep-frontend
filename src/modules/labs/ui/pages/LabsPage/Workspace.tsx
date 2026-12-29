import { useState } from 'react';
import { Button, MenuItem, TextField } from '@mui/material';
import { resources } from 'app/routes/resources';
import PageHeader from 'shared/components/sections/common/PageHeader';
import { useAttempts } from '../../../application';
import { sampleChoices, submissionUrl, suggestedCommit } from '../../../domain';
import Coach from './Coach';
import { Practice } from './Practice';
import { Review } from './Review';
import { TaskNav } from './TaskNav';
import {
  type Actions,
  External,
  Glyph,
  Status,
  type WorkProps,
  badge,
  board,
  git,
  jira,
  useLabels,
} from './common';

const checks: Record<string, string[]> = {
  solve: ['found', 'rejectsWrong', 'acceptsRight'],
  remember: ['saved', 'rejectsWrong', 'acceptsRight'],
  mobile: ['fits', 'visual', 'acceptsRight'],
  development: ['versionCheck', 'acceptsRight', 'fits'],
  production: ['versionCheck', 'acceptsRight', 'fits'],
};
type Props = WorkProps &
  Actions & { team: boolean; task: string; runId: number; openMap: () => void };

export default function Workspace({ data, go, busy, send, task, team, runId, openMap }: Props) {
  const { tr } = useLabels();
  const [samples, setSamples] = useState<Record<string, string>>({});
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState('');
  const { tickets, completed, steps, demo } = data;
  const selected = tickets.find((t) => t.key === task) || tickets[0];
  const slug = team ? 'team' : 'solo';
  const kind = team ? selected.kind : task;
  const mine = tickets.find((t) => t.mine && !t.done);
  const done = team ? selected.done : completed.includes(task);
  const requires = data.requires[task];
  const locked = !team && requires && !completed.includes(requires);
  const history = useAttempts(data, task, runId);
  const { runs, current } = history;
  const latest = runs[0];
  const repo = team ? data.teamRepository : data.repository;
  const source = repo ? git + repo : '';
  const deployment = !team && ['production', 'development'].includes(task);
  const target = task === 'production' ? data.production : data.development;
  const linking = !team && !demo && !repo;
  const field = linking ? 'repository' : task;
  const url = urls[field] || '';
  const { options, selected: input } = sampleChoices(data, task, team, samples[slug]);
  const cleaned = submissionUrl(url, repo, team);
  const previous = !team && !demo && suggestedCommit(data, task);
  const missingTarget = deployment && !linking && !demo && !target;
  const blocked = busy || (demo ? !input : !cleaned || missingTarget);
  const available = steps.filter(
    (k) => !completed.includes(k) && (!data.requires[k] || completed.includes(data.requires[k])),
  );
  const open = tickets.find((t) => !t.done && !t.taken);
  const showForm = team
    ? selected.mine && !done
    : !locked && (!done || editing === task || latest?.state !== 'passed');
  const criteria = team
    ? tr(kind + 'Criteria').split(/(?<=[.!?])\s+/)
    : checks[kind]?.map(tr) || [];
  const original = selected.origin || 'old.kep.uz';
  const reference =
    source +
    (original === 'old.kep.uz'
      ? '/tree/main/reference'
      : '/blob/main/reference/' + original + '/project-sidebar.component.ts');
  return (
    <div className={'lab-work ' + slug}>
      <PageHeader
        variant="detail"
        title={tr(slug)}
        backTo={resources.Labs}
        backLabel={tr('title')}
        actionComponent={
          <div className="lab-row">
            <Button
              onClick={openMap}
              startIcon={<Glyph name="layers" />}
              size="small"
              variant="outlined"
            >
              {tr('mapShort')}
            </Button>
            {source && <External href={source}>GitHub</External>}
            {!demo && team && <External href={board}>{tr('boardLink')}</External>}
            {demo && <span className="lab-beta">{tr('demo')}</span>}
          </div>
        }
      />
      <div className="lab-workspace">
        <TaskNav {...{ data, team, task, go }} />
        <article className="lab-detail" key={task}>
          <header className="lab-between">
            <div className="lab-caption">
              {team && !demo ? (
                <External href={jira + '/browse/' + task}>{task}</External>
              ) : team ? (
                task
              ) : (
                tr('stage') + ' ' + (steps.indexOf(task) + 1) + ' / ' + steps.length
              )}
            </div>
            {team || done || locked ? (
              <Status state={team ? badge(selected) : done ? 'complete' : 'waiting'} />
            ) : (
              <span className="lab-key">{deployment ? task : 'local'}</span>
            )}
          </header>
          <h2>{tr(kind)}</h2>
          <p className="lab-description">{tr(kind + 'Text')}</p>
          {team && (
            <div className="lab-row lab-origin">
              <Glyph name="code" />
              <span>{original}</span>
              {source && <External href={reference}>{tr('sourceVersion')}</External>}
            </div>
          )}
          {deployment && target && !demo && (
            <div className="lab-origin">
              <External href={target}>{target}</External>
            </div>
          )}
          {!demo && (
            <details className="lab-howto">
              <summary>{tr(team ? 'teamGuide' : 'soloGuide')}</summary>
              {team ? (
                <>
                  <ol>
                    <li>{tr('claimHelp')}</li>
                    <li>{tr('forkHelp')}</li>
                    <li>
                      {tr('branchHelp')}{' '}
                      <code>
                        {task} · {tr(kind)}
                      </code>
                    </li>
                  </ol>
                  {source && <External href={source + '#readme'}>README · GitHub</External>}
                </>
              ) : (
                <>
                  <p>{tr('soloBrief')}</p>
                  <p>{tr('linkHelp')}</p>
                  {deployment && (
                    <p>
                      {tr('deployHelp')}{' '}
                      <code>{'{"commit":"' + (previous ? previous.slice(-40) : '…') + '"}'}</code>
                    </p>
                  )}
                  {source && <External href={source + '/commits'}>{tr('commits')}</External>}
                </>
              )}
            </details>
          )}
          <section className="lab-requirements">
            <h3>{tr('acceptance')}</h3>
            <ol>
              {criteria.map((item, i) => (
                <li key={item}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {item}
                </li>
              ))}
            </ol>
          </section>
          <Practice />
          {locked && (
            <div className="lab-dependency">
              <Glyph name="lock" />
              {tr('needs')}{' '}
              <button className="lab-plain lab-external" onClick={() => go('solo', requires)}>
                {tr(requires)} <Glyph name="arrow" />
              </button>
            </div>
          )}
          {team && !done && !selected.mine && (
            <div className="lab-form">
              <p>{tr('claimHelp')}</p>
              <div className="lab-row">
                <Button
                  variant="contained"
                  disabled={busy || selected.taken || !!mine}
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
                    {tr('nextIssue')} · {open.key}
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
                <button className="lab-plain lab-external" onClick={() => setEditing(task)}>
                  {tr('retryTask')}
                </button>
              )}
            </div>
          )}
          {showForm && (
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
                  <p>{tr(deployment ? 'previewStep' : 'demoNote')}</p>
                  {!team && requires && (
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
                    onChange={(e) => setSamples({ ...samples, [slug]: e.target.value })}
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
                      {tr('prTitle')} ·{' '}
                      <code>
                        {task} {tr(kind)}
                      </code>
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
                        onClick={() => setUrls({ ...urls, [field]: previous })}
                      >
                        {tr('useCommit')} · {previous.slice(-8)}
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
                      git + (repo || 'owner/repo') + (linking ? '' : team ? '/pull/…' : '/commit/…')
                    }
                    disabled={busy}
                    value={url}
                    onChange={(e) => setUrls({ ...urls, [field]: e.target.value })}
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
              key={task + '-' + (current?.id || 0)}
              task={task}
              run={current?.id}
              data={data}
              go={go}
            />
          )}
        </article>
        <Review
          key={task}
          kind={kind}
          history={history}
          pinned={!!runId}
          choose={(id) => go(slug, task, id)}
          completed={done}
          pr={team ? selected.pr : undefined}
        />
      </div>
    </div>
  );
}
