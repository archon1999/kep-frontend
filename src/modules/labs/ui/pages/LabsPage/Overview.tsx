import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Tooltip } from '@mui/material';
import MixedText from 'shared/components/common/MixedText';
import { PageHeroSurface } from 'shared/components/sections/common/PageHeader';
import { active, shortCommit } from '../../../domain';
import Illustration from './Illustration';
import Leaders from './Leaders';
import { Exercise } from './Practice';
import {
  External,
  Glyph,
  type Project,
  Status,
  type WorkProps,
  board,
  git,
  nextStep,
  nextTicket,
  useLabels,
} from './common';

function ProjectPane({ project, data, go }: WorkProps & { project: Project }) {
  const { tr } = useLabels(data);
  const team = project === 'team';
  const stages = team
    ? data.tickets.map((t) => ({ id: t.key, key: t.kind, done: t.done }))
    : data.steps.map((key) => ({ id: key, key, done: data.completed.includes(key) }));
  const done = stages.filter((s) => s.done).length;
  const next = team ? nextTicket(data).key : nextStep(data);
  const finished = done === stages.length;
  const focus = stages.find((step) => step.id === next);
  const repo = team ? data.teamRepository : data.repository;
  const milestones =
    !team && data.modules?.length
      ? data.modules.map((m) => ({
          id:
            m.tasks.find(
              (id) =>
                !data.completed.includes(id) &&
                (!data.requires[id] || data.completed.includes(data.requires[id])),
            ) ||
            m.tasks.find((id) => !data.completed.includes(id)) ||
            m.tasks[0],
          key: m.title,
          done: m.tasks.every((id) => data.completed.includes(id)),
        }))
      : stages;
  return (
    <article className={'lab-project ' + project}>
      <header className="lab-between">
        <span className="lab-caption">
          <Glyph name={project} size={22} />
          {tr(project + 'Caption')}
        </span>
        <span className="lab-meter" aria-label={tr(team ? 'teamProgress' : 'myProgress')}>
          <b>{done}</b>
          <span>/</span>
          {stages.length} <span>{tr(team ? 'tickets' : 'steps')}</span>
        </span>
      </header>
      <h2>
        <button className="lab-plain lab-project-title" onClick={() => go(project)}>
          {tr(project)}
          <Glyph name="arrow" size={22} />
        </button>
      </h2>
      <p className="lab-description">{tr(project + 'Text')}</p>
      <div className="lab-track">
        {milestones.map((step) => {
          const label =
            (team ? step.id + ' · ' : '') +
            (milestones === stages ? tr(step.key) : step.key) +
            (step.done ? ' · ' + tr('complete') : '');
          return (
            <Tooltip title={label} key={step.id} arrow>
              <button
                className={
                  'lab-plain ' + (step.done ? 'finished' : step.id === next ? 'current' : '')
                }
                onClick={() => go(project, step.id)}
                aria-label={label}
              >
                <i />
              </button>
            </Tooltip>
          );
        })}
      </div>
      {focus && (
        <button className="lab-plain lab-focus-row" onClick={() => go(project, next)}>
          <span>
            {tr(finished ? 'closed' : team && nextTicket(data).mine ? 'assigned' : 'ready')}
          </span>
          <b>
            {team ? focus.id + ' · ' : ''}
            {tr(focus.key)}
          </b>
          <Glyph name="arrow" size={15} />
        </button>
      )}
      <footer className="lab-between">
        <Button
          variant="outlined"
          size="small"
          onClick={() => go(project)}
          endIcon={<Glyph name="arrow" size={16} />}
        >
          {tr(team ? 'viewBoard' : finished ? 'results' : done ? 'continue' : 'start')}
        </Button>
        <div className="lab-row">
          {repo && <External href={git + repo}>GitHub</External>}
          {team
            ? !data.demo && <External href={board}>Jira</External>
            : data.production && <External href={data.production}>{tr('preview')}</External>}
          {data.demo && !repo && (
            <span className="lab-key">{team ? 'Angular · Jira' : 'GitHub · AI'}</span>
          )}
        </div>
      </footer>
    </article>
  );
}

function Activity({ data, go }: WorkProps) {
  const { tr, stamp } = useLabels(data);
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(5);
  const runs = data.runs
    .map((run) => ({ run, ticket: data.tickets.find((t) => t.key === run.task) }))
    .filter(({ ticket }) => filter === 'all' || (ticket ? 'team' : 'solo') === filter);
  return (
    <section>
      <div className="lab-between lab-activity-title">
        <h2>{tr('history')}</h2>
        <div className="lab-switch">
          {['all', 'solo', 'team'].map((key) => (
            <button
              className="lab-plain"
              key={key}
              aria-pressed={key === filter}
              onClick={() => {
                setFilter(key);
                setLimit(5);
              }}
            >
              {tr(key === 'all' ? key : key + 'Caption')}
            </button>
          ))}
        </div>
      </div>
      {!runs.length && <p className="lab-space">{tr('noHistory')}</p>}
      {runs.slice(0, limit).map(({ run: r, ticket }) => (
        <button
          key={r.id}
          className={'lab-plain lab-history ' + (ticket ? 'team' : 'solo')}
          onClick={() => go(ticket ? 'team' : 'solo', r.task, r.id)}
        >
          <span className="lab-row lab-run-title">
            <Glyph name={ticket ? 'team' : 'solo'} size={20} />
            <span>
              <small>
                #{r.id} {ticket?.key}
              </small>
              {tr(ticket?.kind || r.task)}
            </span>
          </span>
          <span className="lab-hash">{r.sample ? tr(r.sample) : shortCommit(r.commit)}</span>
          <span className="lab-row lab-shot-count">
            {r.shots.length > 0 && (
              <>
                <Glyph name="photo" size={16} />
                {r.shots.length}
              </>
            )}
          </span>
          <time dateTime={r.created}>{stamp(r.created)}</time>
          <Status state={r.state} />
          <Glyph name="arrow" size={16} />
        </button>
      ))}
      {runs.length > limit && (
        <div className="lab-more">
          <Button onClick={() => setLimit(limit + 5)} endIcon={<Glyph name="down" />}>
            {tr('more')}
          </Button>
        </div>
      )}
    </section>
  );
}

export default function Overview({
  data,
  go,
  onReset,
  openMap,
}: WorkProps & { onReset: () => void; openMap: () => void }) {
  const { tr } = useLabels();
  const [guide, setGuide] = useState(false);
  const activeRun = data.runs.find((r) => active(r.state));
  const ticket = nextTicket(data);
  const first = data.completed.length === 0 && !data.runs.length && !ticket.mine;
  const team = activeRun
    ? data.tickets.some((t) => t.key === activeRun.task)
    : (!ticket.done && ticket.mine) || data.completed.length === data.steps.length;
  const label = activeRun
    ? 'activeRun'
    : first
      ? 'start'
      : team
        ? ticket.mine && !ticket.done
          ? 'continue'
          : 'viewBoard'
        : 'continue';
  const open = () => go(team ? 'team' : 'solo', activeRun?.task, activeRun?.id);
  return (
    <>
      <PageHeroSurface className="lab-hero">
        <button className="lab-plain lab-artwork" onClick={openMap} aria-label={tr('map')}>
          <Illustration />
        </button>
        <div className="lab-intro">
          <div className="lab-row lab-intro-title">
            <h1>
              <MixedText>{tr('title')}</MixedText>
            </h1>
            <span className="lab-beta">
              <Glyph name="lock" size={14} />
              {tr(data.demo ? 'demo' : 'beta')}
            </span>
          </div>
          <p>
            {tr(data.demo ? 'demoStart' : 'subtitle')}
            {data.demo && (
              <>
                {' '}
                <External href="https://kep.uz/labs">{tr('realLabs')}</External>
              </>
            )}
          </p>
          <div className="lab-row lab-ctas">
            <Button variant="contained" endIcon={<Glyph name="arrow" />} onClick={open}>
              {tr(label)}
              {team && label === 'continue' ? ' · ' + ticket.key : ''}
            </Button>
            <Button variant="outlined" startIcon={<Glyph name="layers" />} onClick={openMap}>
              {tr('mapShort')}
            </Button>
            <button onClick={() => setGuide(true)} className="lab-plain lab-external">
              <Glyph name="question" size={17} />
              {tr('how')}
            </button>
          </div>
        </div>
      </PageHeroSurface>
      <div className="lab-rule" />
      <div className="lab-projects">
        <ProjectPane project="solo" data={data} go={go} />
        <ProjectPane project="team" data={data} go={go} />
      </div>
      <div className="lab-rule" />
      {data.runs.length ? (
        <Activity data={data} go={go} />
      ) : (
        <div className="lab-home-exercise">
          <Exercise kind="solve" intro />
        </div>
      )}
      <Leaders data={data} />
      {data.demo && (data.runs.length > 0 || ticket.mine) && (
        <footer className="lab-demo">
          <Button disabled={!!activeRun} size="small" onClick={onReset}>
            {tr('resetAll')}
          </Button>
        </footer>
      )}
      <Dialog open={guide} onClose={() => setGuide(false)} fullWidth maxWidth="sm">
        <DialogTitle>{tr('how')}</DialogTitle>
        <DialogContent>
          <div className="labs">
            {[1, 2, 3].map((n) => (
              <div className="lab-guide" key={n}>
                <b>0{n}</b>
                <div>
                  <h3>{tr('guide' + n)}</h3>
                  <p>{tr('desc' + n)}</p>
                </div>
              </div>
            ))}
            <p className="lab-note">{tr(data.demo ? 'demoNote' : 'reviewNotice')}</p>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGuide(false)}>{tr('close')}</Button>
          <Button variant="contained" onClick={open}>
            {tr(label)}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
