import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  Autocomplete,
  Button,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Tooltip,
} from '@mui/material';
import { type Ticket, missingIssues, prerequisites, searchText } from '../../../domain';
import { siteFor } from './LegacySites';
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

// Keep each scene within one site and at most six issues.
function ticketGroups(tickets: Ticket[]) {
  const groups = [];
  for (const origin of new Set(tickets.map((t) => t.origin))) {
    const matching = tickets.filter((t) => t.origin === origin);
    for (let i = 0; i < matching.length; i += 6) {
      const tasks = matching.slice(i, i + 6).map((t) => t.key);
      const version = matching[i].site?.version;
      const title = version ? 'Angular ' + version : origin || tasks[0];
      groups.push({
        id: tasks[0],
        tasks,
        title: matching.length > 6 && title !== tasks[0] ? title + ' · ' + tasks[0] : title,
      });
    }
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
  const { tr, ticketCopy, ticketLabel } = useLabels(data);
  const info = useRef<HTMLElement>(null);
  const surface = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLButtonElement | null>(null);
  const finder = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (searchOpen) finder.current?.focus();
  }, [searchOpen]);
  const closeSearch = () => {
    setQuery('');
    setSearchOpen(false);
    toggle.current?.focus({ preventScroll: true });
  };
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
  const live = team && data.tickets.some((t) => t.site);
  const groups = team
    ? ticketGroups(data.tickets)
    : data.modules?.length
      ? data.modules
      : [{ id: 'launch', tasks: keys, title: tr('steps') }];
  const active = groups.find((m) => m.tasks.includes(selected)) || groups[0];
  const nodes = keys.map((id, index) => {
    const ticket = team ? data.tickets.find((t) => t.key === id) : undefined;
    const label = ticket ? ticketCopy(ticket).title : tr(id);
    const required = data.requires[id];
    const done = ticket ? ticket.done : data.completed.includes(id);
    const waiting = !done && keys.includes(required) && !data.completed.includes(required);
    const state = ticket
      ? badge(data, ticket)
      : done
        ? 'complete'
        : waiting
          ? 'waiting'
          : 'unlocked';
    const locked = state === 'waiting';
    const site = ticket && siteFor(data, id);
    const name = ticket
      ? id
      : data.lessons?.[id]
        ? id.toUpperCase()
        : tr('s' + id[0].toUpperCase() + id.slice(1));
    const number = ticket ? ticket.key.split('-').pop()!.padStart(2, '0') : ordinal(index + 1);
    const section = groups.find((m) => m.tasks.includes(id))?.title;
    const searchable = searchText(
      [
        id,
        name,
        label,
        section,
        ticket?.origin,
        ticket?.site?.route,
        site ? 'Angular ' + site.version : '',
        ...(data.lessons?.[id]?.tags ?? []),
      ].join(' '),
    );
    return { id, ticket, site, label, locked, done, state, name, number, section, searchable };
  });
  const current = nodes.find((n) => n.id === selected) || nodes[0];

  const edges = [
    ...(live
      ? data.tickets.flatMap((ticket) =>
          (ticket.site?.requires ?? []).map((from) => ({ from, to: ticket.key, required: true })),
        )
      : Object.entries(data.requires).map(([to, from]) => ({ from, to, required: true }))),
    ...data.related.map(([from, to]) => ({ from, to, required: false })),
  ].filter(({ from, to }) => keys.includes(from) && keys.includes(to));
  const required = edges.filter((e) => e.required && e.to === selected).map((e) => e.from);
  const needed = current.locked
    ? current.ticket
      ? missingIssues(data, current.ticket)
      : prerequisites(data, selected)
    : [];
  const activeSite = current.site;
  const start = nodes.find((node) => node.id === needed[0]);
  const unlocks = edges.filter((edge) => edge.required && edge.from === selected).map((e) => e.to);
  const connections = Array.from(
    new Set(
      edges
        .filter((e) => e.from === selected || e.to === selected)
        .map((e) => (e.from === selected ? e.to : e.from))
        .filter((id) => !required.includes(id) && !unlocks.includes(id)),
    ),
  );

  const index = groups.indexOf(active);
  const visible = nodes.filter((n) => active.tasks.includes(n.id));
  const done = nodes.filter((n) => n.done).length;
  const sections = groups.map((m, i) => {
    const list = nodes.filter((n) => m.tasks.includes(n.id));
    const count = list.filter((n) => n.done).length;
    const first =
      list.find((n) => n.ticket?.mine && !n.done && !n.locked) ||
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
  const shortcut = start && (
    <Link to={labPath(group, start.id)} className="map-start">
      <Glyph name="lock" size={15} />
      <span>
        {tr('startHere')} · {start.ticket ? ticketLabel(start.ticket) : start.label}
      </span>
      <Glyph name="arrow" size={16} />
    </Link>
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
            <div className={'map-tools' + (searchOpen ? ' finding' : '')}>
              <div className="map-section">
                <div className="map-caption">
                  {tr(team ? 'sections' : 'modules')}{' '}
                  <span>
                    {ordinal(index + 1)} / {ordinal(groups.length)}
                  </span>
                </div>
                <h2>
                  <button
                    type="button"
                    className="lab-plain map-select"
                    id="map-group"
                    aria-label={tr('chooseSection') + ' · ' + active.title}
                    aria-haspopup="menu"
                    aria-expanded={Boolean(menuAnchor)}
                    aria-controls={menuAnchor ? 'map-group-menu' : undefined}
                    onClick={(event) => {
                      // Safari does not focus buttons on click. Give Menu a stable return target.
                      event.currentTarget.focus({ preventScroll: true });
                      setMenuAnchor(event.currentTarget);
                    }}
                  >
                    <span>{active.title}</span>
                    <Glyph name="down" />
                  </button>
                </h2>
                <Menu
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={() => setMenuAnchor(null)}
                  slotProps={{
                    paper: { className: 'map-menu ' + group },
                    list: { id: 'map-group-menu', 'aria-label': tr(team ? 'sections' : 'modules') },
                    transition: {
                      onEntered: (paper) =>
                        paper.querySelector('.Mui-selected')?.scrollIntoView({ block: 'nearest' }),
                    },
                  }}
                >
                  {sections.map((m, i) => (
                    <MenuItem
                      key={m.id}
                      selected={m.id === active.id}
                      role="menuitemradio"
                      aria-checked={m.id === active.id}
                      onClick={() => {
                        setMenuAnchor(null);
                        show(m.first);
                      }}
                    >
                      <span className="map-menu-number">{ordinal(i + 1)}</span>
                      <span>{m.title}</span>
                      <span className="map-menu-progress" aria-label={tr('progress')}>
                        {m.count}/{m.tasks.length}
                        <i aria-hidden="true">
                          <i style={{ width: (100 * m.count) / m.tasks.length + '%' }} />
                        </i>
                      </span>
                      {m.id === active.id && <Glyph name="pass" size={16} />}
                    </MenuItem>
                  ))}
                </Menu>
              </div>
              <div className="map-arrows">
                {sectionArrow(-1)}
                {sectionArrow(1)}
              </div>
              <Autocomplete
                className="map-finder"
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && searchOpen) closeSearch();
                }}
                size="small"
                value={null}
                inputValue={query}
                onInputChange={(_, text, reason) => setQuery(reason === 'input' ? text : '')}
                blurOnSelect
                options={nodes}
                getOptionLabel={(n) => n.name + ' · ' + n.label}
                getOptionKey={(n) => n.id}
                filterOptions={(options, state) => {
                  const value = searchText(state.inputValue);
                  if (!value) return options;
                  return options
                    .filter((n) => n.searchable.includes(value))
                    .sort(
                      (a, b) =>
                        Number(searchText(b.id) === value) - Number(searchText(a.id) === value),
                    );
                }}
                renderOption={({ key, ...props }, node) => (
                  <li key={key} {...props}>
                    <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <strong>{node.name}</strong> · {node.label}
                      <div>
                        <small>
                          {node.section} · {tr(node.state)}
                        </small>
                      </div>
                    </div>
                  </li>
                )}
                noOptionsText={tr('none')}
                forcePopupIcon={false}
                autoHighlight
                onChange={(_, item) => {
                  if (item) {
                    show(item.id);
                    if (searchOpen) closeSearch();
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    inputRef={finder}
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
              <IconButton
                ref={toggle}
                className="map-find-toggle"
                size="small"
                aria-label={tr(searchOpen ? 'close' : 'findTask')}
                aria-expanded={searchOpen}
                onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
              >
                <Glyph name={searchOpen ? 'cross' : 'search'} />
              </IconButton>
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
              kind={team ? 'code' : selected}
              done={current.done}
              locked={current.locked}
              moduleId={active.id}
            />
            <h2>{current.label}</h2>
            <p>{current.ticket ? ticketCopy(current.ticket).description : tr(selected + 'Text')}</p>
            {activeSite && (
              <span className="map-source">
                {'Angular ' + activeSite.version + ' · ' + activeSite.host + activeSite.route}
              </span>
            )}
          </div>
          {shortcut}
          <div className="map-open">{open}</div>
          {[
            { title: 'needs', list: required.filter((id) => id !== start?.id) },
            { title: 'unlocks', list: unlocks },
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
                      <Glyph name={n.done ? 'pass' : n.locked ? 'lock' : 'arrow'} size={15} />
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
          <strong>{current.ticket ? ticketLabel(current.ticket) : current.label}</strong>
        </div>
        {open}
        {shortcut}
      </div>
    </main>
  );
}
