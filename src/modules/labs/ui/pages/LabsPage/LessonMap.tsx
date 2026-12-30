import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Autocomplete, Button, IconButton, TextField, Tooltip } from '@mui/material';
import { MapScene } from './MapScene';
import { Workbench } from './StudioHeading';
import {
  Glyph,
  Status,
  type WorkProps,
  badge,
  labPath,
  nextStep,
  nextTicket,
  useLabels,
} from './common';
import './map.css';

// Keep the connected starter issues together, then fit six tickets per scene.
function ticketGroups(keys: string[]) {
  const starters = ['OLD-1', 'OLD-2', 'OLD-3', 'OLD-10'].filter((id) => keys.includes(id));
  const rest = keys.filter((id) => !starters.includes(id));
  const title = starters.length === 4 ? 'OLD-1 – OLD-3, OLD-10' : starters.join(', ');
  const groups = starters.length ? [{ id: starters[0], tasks: starters, title }] : [];
  for (let i = 0; i < rest.length; i += 6) {
    const tasks = rest.slice(i, i + 6);
    const title = tasks.length === 1 ? tasks[0] : tasks[0] + ' – ' + tasks[tasks.length - 1];
    groups.push({ id: tasks[0], tasks, title });
  }
  return groups;
}

type Props = Pick<WorkProps, 'data'> & {
  team: boolean;
  initial: string;
  select: (id: string) => void;
};
const ordinal = (value: number) => String(value).padStart(2, '0');

export default function LessonMap({ data, team, initial: selected, select: show }: Props) {
  const { tr } = useLabels(data);
  const info = useRef<HTMLElement>(null);
  const surface = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  useLayoutEffect(() => {
    if (info.current) info.current.scrollTop = 0;
    const frame = surface.current;
    const focus = frame?.querySelector('[data-node][aria-pressed="true"]');
    if (!frame || !focus || frame.scrollHeight <= frame.clientHeight) return;
    const bounds = frame.getBoundingClientRect();
    const node = focus.getBoundingClientRect();
    if (node.top < bounds.top || node.bottom > bounds.bottom - 88)
      frame.scrollTop += (node.top + node.bottom - bounds.top - bounds.bottom + 88) / 2;
  }, [selected]);
  const group = team ? 'team' : 'solo';
  const keys = team ? data.tickets.map((t) => t.key) : data.steps;
  if (!selected || !keys.length) return null;
  const sectionNames: Record<string, string> = {
    'OLD-1': 'teamUploadBasics',
    'OLD-4': 'teamSearchBasics',
    'OLD-11': 'teamUploadMore',
    'OLD-17': 'teamListMore',
  };
  const groups = team
    ? ticketGroups(keys).map((m) => ({
        ...m,
        title: sectionNames[m.id] ? tr(sectionNames[m.id]) : m.title,
      }))
    : data.modules?.length
      ? data.modules
      : [{ id: 'launch', tasks: keys, title: tr('steps') }];
  const active = groups.find((m) => m.tasks.includes(selected)) || groups[0];
  const nodes = keys.map((id, index) => {
    const ticket = team ? data.tickets.find((t) => t.key === id) : undefined;
    const label = tr(ticket?.kind || id);
    const required = data.requires[id];
    const locked = !team && keys.includes(required) && !data.completed.includes(required);
    const done = ticket ? ticket.done : data.completed.includes(id);
    const state = ticket ? badge(ticket) : done ? 'complete' : locked ? 'waiting' : 'unlocked';
    const name = ticket
      ? id
      : data.lessons?.[id]
        ? id.toUpperCase()
        : tr('s' + id[0].toUpperCase() + id.slice(1));
    const number = ticket ? ticket.key.split('-').pop()!.padStart(2, '0') : ordinal(index + 1);
    return { id, ticket, label, locked, done, state, name, number };
  });
  const current = nodes.find((n) => n.id === selected) || nodes[0];

  const edges = [
    ...Object.entries(data.requires).map(([to, from]) => ({ from, to, required: true })),
    ...data.related.map(([from, to]) => ({ from, to, required: false })),
  ].filter(({ from, to }) => keys.includes(from) && keys.includes(to));
  const from = edges.find((edge) => edge.required && edge.to === selected)?.from;
  const connections = Array.from(
    new Set(
      edges
        .filter((e) => e.from === selected || e.to === selected)
        .map((e) => (e.from === selected ? e.to : e.from))
        .filter((id) => id !== from),
    ),
  );

  const index = groups.indexOf(active);
  const visible = nodes.filter((n) => active.tasks.includes(n.id));
  const done = nodes.filter((n) => n.done).length;
  const sections = groups.map((m, i) => {
    const list = nodes.filter((n) => m.tasks.includes(n.id));
    const count = list.filter((n) => n.done).length;
    const first =
      list.find((n) => n.ticket?.mine && !n.done) ||
      list.find((n) => !n.done && !n.locked && !n.ticket?.taken) ||
      list.find((n) => !n.done) ||
      list[0];
    return {
      ...m,
      first: first.id,
      count,
      caption: ordinal(i + 1) + ' · ' + m.title + ' · ' + count + '/' + list.length,
    };
  });
  const next = team ? nextTicket(data).key : nextStep(data);
  const openLabel = tr(current.done ? 'results' : 'viewTask');
  const open = (
    <Button
      component={Link}
      to={labPath(group, selected)}
      variant="contained"
      endIcon={<Glyph name="arrow" />}
    >
      {openLabel}
    </Button>
  );
  const sectionArrow = (delta: number) => {
    const section = sections[index + delta];
    const label = tr(delta < 0 ? 'prevSection' : 'nextSection');
    return (
      <IconButton
        size="small"
        title={section?.title}
        aria-label={label}
        disabled={!section}
        onClick={() => show(section.first)}
      >
        <Glyph name={delta < 0 ? 'prev' : 'forward'} />
      </IconButton>
    );
  };
  return (
    <main id="main-content" ref={surface} className={'lab-map ' + group}>
      <div className="map-layout">
        <div className="map-body">
          <header className="map-subnav">
            <div className="map-tools">
              <div className="map-section">
                <div className="map-caption">
                  {tr(team ? 'sections' : 'modules')}{' '}
                  <span>
                    {ordinal(index + 1)} / {ordinal(groups.length)}
                  </span>
                </div>
                <div className="map-select">
                  <h2>{active.title}</h2>
                  <Glyph name="down" />
                  <select
                    id="map-group"
                    aria-label={tr('chooseSection')}
                    value={active.id}
                    onChange={(e) => show(sections[e.target.selectedIndex].first)}
                  >
                    {sections.map((m) => (
                      <option value={m.id} key={m.id}>
                        {m.caption}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="map-arrows">
                {sectionArrow(-1)}
                {sectionArrow(1)}
              </div>
              <Autocomplete
                className="map-finder"
                size="small"
                value={null}
                inputValue={query}
                onInputChange={(_, text, reason) => setQuery(reason === 'input' ? text : '')}
                blurOnSelect
                options={nodes}
                getOptionLabel={(n) => n.name + ' · ' + n.label}
                getOptionKey={(n) => n.id}
                noOptionsText={tr('none')}
                forcePopupIcon={false}
                autoHighlight
                onChange={(_, item) => {
                  if (item) show(item.id);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={tr('findTask')}
                    slotProps={{
                      input: {
                        ...params.InputProps,
                        startAdornment: <Glyph name="search" size={17} />,
                      },
                      htmlInput: { ...params.inputProps, 'aria-label': tr('findTask') },
                    }}
                  />
                )}
              />
            </div>
            <nav className="map-sections" aria-label={tr(team ? 'sections' : 'modules')}>
              {sections.map((m) => (
                <Tooltip title={m.caption} arrow key={m.id}>
                  <button
                    className="lab-plain"
                    aria-current={m.id === active.id ? 'step' : undefined}
                    aria-label={m.caption}
                    onClick={() => show(m.first)}
                  >
                    <span>
                      <i style={{ width: (100 * m.count) / m.tasks.length + '%' }} />
                    </span>
                  </button>
                </Tooltip>
              ))}
            </nav>
          </header>
          <MapScene
            key={active.id}
            nodes={visible}
            selected={selected}
            edges={edges}
            team={team}
            show={show}
          />
        </div>
        <aside ref={info} className="map-info">
          <div className="map-completion">
            <div
              role="progressbar"
              aria-label={tr('progress')}
              aria-valuenow={done}
              aria-valuemax={keys.length}
            >
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="20" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  pathLength="100"
                  strokeDasharray={(100 * done) / keys.length + ' 100'}
                />
              </svg>
              <Glyph name={group} size={18} />
            </div>
            <div>
              <span className="map-caption">{tr(team ? 'teamProgress' : 'myProgress')}</span>
              <div className="map-total">
                <b>{done}</b> / {keys.length} {tr(team ? 'tickets' : 'steps')}
              </div>
            </div>
            {next !== selected && (
              <Tooltip title={tr('locateTask')}>
                <IconButton aria-label={tr('locateTask')} onClick={() => show(next)}>
                  <Glyph name="target" size={20} />
                </IconButton>
              </Tooltip>
            )}
          </div>
          <div aria-live="polite" className="map-summary">
            <div className="lab-between">
              <span className="lab-caption">{current.name}</span>
              <Status state={current.state} />
            </div>
            <Workbench
              team={team}
              task={selected}
              kind={current.ticket?.kind || selected}
              done={current.done}
              locked={current.locked}
              moduleId={active.id}
            />
            <h2>{current.label}</h2>
            <p>{tr((current.ticket?.kind || selected) + 'Text')}</p>
            {current.ticket?.origin && <span className="lab-key">{current.ticket.origin}</span>}
          </div>
          <div className="map-open">{open}</div>
          {[
            { title: 'needs', list: from ? [from] : [] },
            { title: 'related', list: connections },
          ].map(({ title, list }) =>
            list.length ? (
              <section key={title}>
                <h3>{tr(team && title === 'related' ? 'teamRelated' : title)}</h3>
                {list.map((id) => {
                  const n = nodes.find((item) => item.id === id);
                  return n ? (
                    <button key={id} className="lab-plain lab-between" onClick={() => show(n.id)}>
                      <span>
                        <small>{n.ticket ? n.id : n.number}</small>
                        {n.label}
                      </span>
                      <Glyph name={n.done ? 'pass' : 'arrow'} size={15} />
                    </button>
                  ) : null;
                })}
              </section>
            ) : null,
          )}
        </aside>
      </div>
      <div className="map-dock">
        <div>
          <Status state={current.state} />
          <strong>{current.label}</strong>
        </div>
        {open}
      </div>
    </main>
  );
}
