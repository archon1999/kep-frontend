import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Tooltip, useMediaQuery } from '@mui/material';
import { searchText } from '../../../domain';
import { Glyph, Status, type WorkProps, badge, labPath, useLabels } from './common';

type RailProps = WorkProps & { task: string };

function LessonSearch({
  value,
  label,
  onChange,
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="lab-lesson-search">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      >
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
      />
    </label>
  );
}

function Lessons({ data, task, go }: RailProps) {
  const { tr } = useLabels();
  const { steps, completed, lessons } = data;
  const modules = data.modules?.length ? data.modules : [{ id: 'launch', title: '', tasks: steps }];
  const current = modules.find((item) => item.tasks.includes(task)) || modules[0];
  const [open, setOpen] = useState(current.id);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'all' | 'canStart' | 'complete'>('all');
  const list = useRef<HTMLDivElement>(null);
  const title = (id: string) => lessons?.[id]?.title || tr(id);
  const query = searchText(search.trim());
  const filtering = !!query || mode !== 'all';
  const available = (id: string) =>
    !completed.includes(id) && (!data.requires[id] || completed.includes(data.requires[id]));
  const groups = modules
    .map((item) => ({
      ...item,
      visible: filtering
        ? item.tasks.filter(
            (id) =>
              (mode === 'all' || (mode === 'canStart' ? available(id) : completed.includes(id))) &&
              searchText(
                [id, item.title, title(id), ...(lessons?.[id]?.tags || [])].join(' '),
              ).includes(query),
          )
        : item.tasks,
    }))
    .filter((item) => item.visible.length);

  // Move only the rail. Navigating to a deep lesson should leave the page header in view.
  useLayoutEffect(() => {
    const rail = list.current;
    if (!rail) return;
    if (filtering) rail.scrollTop = 0;
    else if (open) {
      const group = rail.querySelector<HTMLElement>('[aria-expanded="true"]');
      const active = rail.querySelector<HTMLElement>('[aria-current="step"]');
      rail.scrollTop = Math.max(
        group?.offsetTop || 0,
        active ? active.offsetTop + active.offsetHeight - rail.clientHeight : 0,
      );
    }
  }, [open, query, mode, filtering]);

  return (
    <>
      {modules.length > 1 && (
        <LessonSearch value={search} onChange={setSearch} label={tr('searchLessons')} />
      )}
      {modules.length > 1 && (
        <div className="lab-lesson-modes" role="group" aria-label={tr('filterLessons')}>
          {(['all', 'canStart', 'complete'] as const).map((key) => (
            <button
              className="lab-plain"
              key={key}
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
            >
              {tr(key)}
              {key === 'canStart' && <small>{steps.filter(available).length}</small>}
            </button>
          ))}
        </div>
      )}
      <div className="lab-lesson-list" ref={list}>
        {!groups.length && (
          <p className="lab-space" role="status">
            {tr('none')}{' '}
            <button
              className="lab-plain lab-external"
              onClick={() => {
                setSearch('');
                setMode('all');
              }}
            >
              {tr('clearFilters')}
            </button>
          </p>
        )}
        {groups.map(({ id, title: name, tasks, visible }) => {
          const expanded = filtering || open === id;
          return (
            <div key={id} className="lab-module">
              {name && (
                <button
                  className="lab-plain lab-module-title"
                  aria-expanded={expanded}
                  disabled={filtering}
                  onClick={() => setOpen(expanded ? '' : id)}
                >
                  <span>{name}</span>
                  <span className="lab-num">
                    {tasks.filter((key) => completed.includes(key)).length}/{tasks.length}
                  </span>
                  {!filtering && <Glyph name="down" size={14} />}
                </button>
              )}
              {expanded &&
                visible.map((step) => {
                  const done = completed.includes(step);
                  const locked = data.requires[step] && !completed.includes(data.requires[step]);
                  return (
                    <button
                      key={step}
                      className="lab-plain lab-nav-item lab-step"
                      aria-current={task === step ? 'step' : undefined}
                      onClick={() => {
                        setOpen(id);
                        setSearch('');
                        setMode('all');
                        go('solo', step);
                      }}
                    >
                      <span
                        className={'lab-step-index ' + (done ? 'passed' : '')}
                        aria-label={done ? tr('complete') : locked ? tr('locked') : undefined}
                      >
                        {done ? (
                          <Glyph name="pass" size={15} />
                        ) : locked ? (
                          <Glyph name="lock" size={14} />
                        ) : (
                          String(steps.indexOf(step) + 1).padStart(2, '0')
                        )}
                      </span>
                      <span>{title(step)}</span>
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>
    </>
  );
}

function QuickSteps({ data, team, task }: Omit<RailProps, 'go'> & { team: boolean }) {
  const { tr, ticketLabel } = useLabels(data);
  const project = team ? 'team' : 'solo';
  const keys = team ? data.tickets.map((t) => t.key) : data.steps;
  const at = keys.indexOf(task);
  const steps = team ? keys : data.modules?.find((m) => m.tasks.includes(task))?.tasks || keys;
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const nav = list.current;
    const item = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (
      nav &&
      item &&
      (item.offsetTop < nav.scrollTop ||
        item.offsetTop + item.offsetHeight > nav.scrollTop + nav.clientHeight)
    )
      nav.scrollTop = item.offsetTop - (nav.clientHeight - item.offsetHeight) / 2;
  }, [task]);
  return (
    <nav className="lab-quick" aria-label={tr(team ? 'board' : 'road')}>
      <div ref={list}>
        {steps.map((id) => {
          const ticket = team ? data.tickets.find((t) => t.key === id) : undefined;
          const state = ticket
            ? badge(data, ticket)
            : data.completed.includes(id)
              ? 'complete'
              : data.requires[id] && !data.completed.includes(data.requires[id])
                ? 'waiting'
                : 'unlocked';
          const number = String(ticket ? id.split('-').pop() : data.steps.indexOf(id) + 1).padStart(
            2,
            '0',
          );
          const label =
            (ticket ? ticketLabel(ticket) : number + ' · ' + tr(id)) + ' · ' + tr(state);
          return (
            <Tooltip key={id} title={label} placement="right" arrow>
              <Link
                className={'lab-quick-step ' + state}
                aria-label={label}
                aria-current={id === task ? 'step' : undefined}
                to={labPath(project, id)}
              >
                <span>{number}</span>
                {state === 'complete' || state === 'waiting' ? (
                  <Glyph name={state === 'complete' ? 'pass' : 'lock'} size={14} />
                ) : (
                  <i />
                )}
              </Link>
            </Tooltip>
          );
        })}
      </div>
      <footer>
        {([-1, 1] as const).map((delta) => {
          const id = keys[at + delta];
          const icon = <Glyph name={delta < 0 ? 'prev' : 'forward'} size={16} />;
          const label = tr(delta < 0 ? 'prevTask' : 'nextTask');
          return id ? (
            <Tooltip title={label} key={delta} placement="right">
              <Link to={labPath(project, id)} aria-label={label}>
                {icon}
              </Link>
            </Tooltip>
          ) : (
            <span key={delta}>{icon}</span>
          );
        })}
      </footer>
    </nav>
  );
}

export function TaskNav({ data, team, task, go }: RailProps & { team: boolean }) {
  const { tr, ticketCopy } = useLabels(data);
  const [filter, setFilter] = useState('all');
  const [origin, setOrigin] = useState('');
  const [search, setSearch] = useState('');
  const board = useRef<HTMLDivElement>(null);
  const mobile = useMediaQuery('(max-width:960px)');
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const expanded = mobile ? mobileOpen : desktopOpen;
  const nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const work = nav.current?.closest('.lab-work');
    if (work) work.scrollTop = 0;
  }, [task]);
  const { steps, completed, tickets } = data;
  const progress = team ? tickets.filter((t) => t.done).length : completed.length;
  const markers = team
    ? tickets.map((t) => Number(t.done))
    : data.modules?.length
      ? data.modules.map(
          ({ tasks }) => tasks.filter((id) => completed.includes(id)).length / tasks.length,
        )
      : steps.map((step) => Number(completed.includes(step)));
  const rows = tickets.filter(
    (t) =>
      (filter === 'all' || (filter === 'free' ? badge(data, t) === 'free' : t.mine)) &&
      (!origin || origin === t.origin) &&
      (!search.trim() ||
        searchText(
          [
            t.key,
            ticketCopy(t).title,
            t.origin,
            t.site?.route,
            t.site && 'Angular ' + t.site.version,
          ].join(' '),
        ).includes(searchText(search.trim()))),
  );
  useLayoutEffect(() => {
    const list = board.current;
    if (!list) return;
    const active = list.querySelector<HTMLElement>('[aria-current="step"]');
    if (!active || search || filter !== 'all' || origin) {
      list.scrollTop = 0;
    } else if (
      active.offsetTop < list.scrollTop ||
      active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
    }
  }, [task, expanded, search, filter, origin, mobile]);
  const origins = [...new Set(tickets.map((t) => t.origin).filter(Boolean))];
  const title = (
    <>
      <span className="lab-rail-heading">{tr(team ? 'board' : 'road')}</span>
      <span className="lab-row lab-num">
        {progress}/{team ? tickets.length : steps.length}
        {mobile && <Glyph name="down" size={15} />}
      </span>
    </>
  );
  return (
    <aside ref={nav} className={'lab-nav' + (!expanded && !mobile ? ' lab-compact' : '')}>
      {mobile ? (
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-controls="lab-steps"
          aria-expanded={expanded}
          className="lab-plain lab-between lab-rail-title"
        >
          {title}
        </button>
      ) : (
        <div className="lab-between lab-rail-title">
          {expanded && title}
          <Tooltip title={tr(expanded ? 'hideTasks' : 'showTasks')} placement="right">
            <button
              className="lab-plain lab-toggle"
              aria-expanded={expanded}
              aria-controls="lab-steps"
              aria-label={tr(expanded ? 'hideTasks' : 'showTasks')}
              onClick={() => setDesktopOpen(!expanded)}
            >
              <Glyph name={expanded ? 'closePanel' : 'panel'} size={21} />
            </button>
          </Tooltip>
        </div>
      )}
      {(expanded || mobile) && (
        <div className="lab-module-meter" aria-hidden="true">
          {markers.map((amount, i) => (
            <span key={i}>
              <i style={{ width: (amount || 0) * 100 + '%' }} />
            </span>
          ))}
        </div>
      )}
      {!mobile && !expanded && <QuickSteps {...{ data, team, task }} />}
      <nav id="lab-steps" hidden={!expanded} aria-label={tr(team ? 'board' : 'road')}>
        {expanded &&
          (team ? (
            <>
              <LessonSearch value={search} onChange={setSearch} label={tr('searchIssues')} />
              <div className="lab-filters">
                <div className="lab-switch">
                  {['all', 'free', 'mine'].map((key) => (
                    <button
                      key={key}
                      className="lab-plain"
                      aria-pressed={filter === key}
                      onClick={() => setFilter(key)}
                    >
                      {tr(key === 'mine' ? 'mineOnly' : key)}
                    </button>
                  ))}
                </div>
                {origins.length > 1 && (
                  <select
                    className="lab-select"
                    aria-label={tr('origin')}
                    onChange={(e) => setOrigin(e.target.value)}
                    value={origin}
                  >
                    <option value="">{tr('allSources')}</option>
                    {origins.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )}
              </div>
              <div className="lab-lesson-list lab-ticket-list" ref={board}>
                {!rows.length && (
                  <p className="lab-space" role="status">
                    {tr('none')}{' '}
                    <button
                      className="lab-plain lab-external"
                      onClick={() => {
                        setSearch('');
                        setOrigin('');
                        setFilter('all');
                      }}
                    >
                      {tr('clearFilters')}
                    </button>
                  </p>
                )}
                {rows.map((t) => (
                  <button
                    className="lab-plain lab-nav-item"
                    key={t.key}
                    aria-current={task === t.key ? 'step' : undefined}
                    onClick={() => {
                      setMobileOpen(false);
                      setSearch('');
                      go('team', t.key);
                    }}
                  >
                    <span className="lab-between">
                      <span className="lab-key">{t.key}</span>
                      <Status state={badge(data, t)} />
                    </span>
                    {t.site && <span>{ticketCopy(t).title}</span>}
                    {t.site && (
                      <small className="lab-key">
                        {t.origin} · Angular {t.site.version}
                      </small>
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <Lessons
              key={task}
              data={data}
              task={task}
              go={(project, id) => {
                setMobileOpen(false);
                go(project, id);
              }}
            />
          ))}
      </nav>
    </aside>
  );
}
