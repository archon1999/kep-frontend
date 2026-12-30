import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { Glyph, Status, type WorkProps, badge, useLabels } from './common';
import './map.css';

type Point = [number, number, number];
type Camera = { yaw: number; pitch: number; zoom: number };
const initialView: Camera = { yaw: -0.095, pitch: 0.21, zoom: 1 };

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

// Alternate the direction of each row so consecutive lessons stay adjacent.
function position(index: number, count: number, small: boolean): Point {
  const columns = small ? 2 : Math.ceil(count / 2);
  const rows = Math.ceil(count / columns);
  const row = Math.floor(index / columns);
  const length = Math.min(columns, count - row * columns);
  const offset = (index % columns) - (length - 1) / 2;
  const spacing = small ? 238 : columns === 4 ? 220 : 290;
  const x = offset * spacing * (row % 2 ? -1 : 1);
  const y = (row - (rows - 1) / 2) * (small ? 174 : 244);
  const depth = [32, -18, 12, -34, 22, -28, 34, -10];
  return [x, y, depth[index % depth.length]];
}

function project([x, y, z]: Point, { yaw, pitch, zoom }: Camera) {
  const u = x * Math.cos(yaw) - z * Math.sin(yaw);
  const v = x * Math.sin(yaw) + z * Math.cos(yaw);
  const depth = y * Math.sin(pitch) + v * Math.cos(pitch);
  const scale = (zoom * 1400) / (1400 - depth);
  return {
    x: 500 + u * scale,
    y: 293 + (y * Math.cos(pitch) - v * Math.sin(pitch)) * scale,
    depth,
    scale,
  };
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const hex = 'M0 -24 22 -12 22 12 0 24 -22 12 -22 -12Z';
const plane = Array.from({ length: 17 }, (_, i) => (i - 8) * 78);
type Props = WorkProps & { team: boolean; initial: string; close: () => void };

export default function LessonMap({ data, go, team, initial, close }: Props) {
  const { tr } = useLabels(data);
  const [params, setParams] = useSearchParams();
  const select = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('node', id);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const stacked = useMediaQuery('(max-width:1050px)');
  const [view, setView] = useState(initialView);
  const small = useMediaQuery('(max-width:650px)');
  const [hover, setHover] = useState('');
  const drag = useRef<{ x: number; y: number; id: number; start: Camera; target?: string } | null>(
    null,
  );
  const group = team ? 'team' : 'solo';
  const keys = team ? data.tickets.map((t) => t.key) : data.steps;
  const selected =
    keys.find((id) => id === params.get('node')) || keys.find((id) => id === initial) || keys[0];
  if (!selected) return null;

  const sectionNames: Record<string, string> = {
    'OLD-1': 'teamUploadBasics',
    'OLD-4': 'teamSearchBasics',
    'OLD-11': 'teamUploadMore',
    'OLD-17': 'teamListMore',
  };
  const groups = team
    ? ticketGroups(keys).map((m) => ({
        ...m,
        title: sectionNames[m.id] ? tr(sectionNames[m.id]) + ' · ' + m.title : m.title,
      }))
    : data.modules?.length
      ? data.modules
      : [{ id: 'launch', tasks: keys, title: tr('steps') }];
  const active = groups.find((m) => m.tasks.includes(selected)) || groups[0];
  const nodes = keys.map((id) => {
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
    return { id, ticket, label, locked, done, state, name };
  });
  const current = nodes.find((n) => n.id === selected) || nodes[0];
  const height = Math.ceil(active.tasks.length / 2) * 174 + 118;
  const visible = active.tasks.flatMap((id, index) => {
    const node = nodes.find((n) => n.id === id);
    if (!node) return [];
    const xyz = position(index, active.tasks.length, small);
    const foot = project([xyz[0], xyz[1], -220], view);
    return [{ ...node, foot, index: index + 1, ...project(xyz, view) }];
  });
  const ordered = [...visible].sort((a, b) => a.depth - b.depth);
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
  const show = (id: string) => {
    select(id);
    setHover('');
    if (!active.tasks.includes(id)) setView(initialView);
  };
  const zoom = (by: number) => setView((c) => ({ ...c, zoom: clamp(c.zoom + by, 0.8, 1.14) }));
  const groupLabel = tr(team ? 'board' : 'modules');
  const legend = team
    ? ['complete', 'free', 'assigned', 'taken']
    : ['complete', 'unlocked', 'waiting'];
  const selector = (
    <select
      className="lab-select"
      aria-label={tr(team ? 'task' : 'graphNav')}
      value={selected}
      onChange={(e) => show(e.target.value)}
    >
      {visible.map((n) => (
        <option value={n.id} key={n.id}>
          {(n.ticket ? n.id + ' · ' : '') + n.label}
        </option>
      ))}
    </select>
  );
  const open = (
    <Button
      variant="contained"
      onClick={() => go(group, selected)}
      endIcon={<Glyph name="arrow" />}
    >
      {tr(current.done ? 'results' : 'viewTask')}
    </Button>
  );
  return (
    <div className={'lab-map ' + group}>
      <header className="lab-map-head lab-row">
        <button className="lab-plain lab-back" aria-label={tr('close')} onClick={close}>
          <Glyph name="arrow" />
        </button>
        <h2>
          {tr(group)} · {tr('mapShort')}
        </h2>
      </header>
      <div className="map-subnav lab-between">
        <label className="lab-row" htmlFor="map-group">
          <Glyph name="layers" />
          {groupLabel}
        </label>
        <select
          id="map-group"
          className="lab-select"
          value={active.id}
          onChange={(e) => {
            const chosen = groups.find((m) => m.id === e.target.value);
            const choices = nodes.filter((n) => chosen?.tasks.includes(n.id));
            const next =
              choices.find((n) => !n.done && !n.locked && !n.ticket?.taken) ||
              choices.find((n) => !n.done) ||
              choices[0];
            if (next) show(next.id);
          }}
        >
          {groups.map((m, i) => (
            <option key={m.id} value={m.id}>
              {!team && String(i + 1).padStart(2, '0') + ' · '}
              {m.title} · {nodes.filter((n) => m.tasks.includes(n.id) && n.done).length}/
              {m.tasks.length}
            </option>
          ))}
        </select>
        <span>
          {nodes.filter((n) => n.done).length} / {nodes.length} {tr(team ? 'tickets' : 'steps')}
        </span>
      </div>
      <div className="lab-rule" />
      <div className="map-layout">
        {stacked && (
          <div className={'map-quick ' + group}>
            {selector}
            <div className="lab-between">
              <Status state={current.state} />
              {open}
            </div>
          </div>
        )}
        <div className="map-scene">
          <div className="map-legend lab-row">
            {legend.map((k) => (
              <Status state={k} key={k} />
            ))}
          </div>
          <svg
            className="map-canvas"
            viewBox={small ? '246 ' + (293 - height / 2) + ' 508 ' + height : '0 -7 1000 600'}
            aria-label={tr(group) + ' · ' + tr('mapShort')}
            role="group"
            onPointerDown={(e) => {
              if (!e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                start: view,
                id: e.pointerId,
                target:
                  (e.target as Element).closest('[data-node]')?.getAttribute('data-node') ||
                  undefined,
              };
            }}
            onPointerMove={(e) => {
              const p = drag.current;
              if (!p || p.id !== e.pointerId) return;
              const dx = e.clientX - p.x,
                dy = e.clientY - p.y;
              if (Math.abs(dx) + Math.abs(dy) < 5 && p.target) return;
              p.target = undefined;
              setView({
                ...p.start,
                yaw: clamp(p.start.yaw + dx * 0.006, -0.42, 0.42),
                pitch:
                  e.pointerType === 'touch'
                    ? p.start.pitch
                    : clamp(p.start.pitch + dy * 0.006, -0.28, 0.38),
              });
            }}
            onPointerUp={(e) => {
              const p = drag.current;
              if (p?.id !== e.pointerId) return;
              if (p.target) show(p.target);
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <defs>
              <radialGradient id="map-core">
                <stop stopColor="currentColor" stopOpacity=".32" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="map-grid" aria-hidden="true">
              {plane.map((d) => {
                const a = project([d, -580, -190], view),
                  b = project([d, 580, -190], view),
                  c = project([-680, d, -190], view),
                  e = project([680, d, -190], view);
                return (
                  <path
                    key={d}
                    d={
                      'M' +
                      a.x +
                      ' ' +
                      a.y +
                      'L' +
                      b.x +
                      ' ' +
                      b.y +
                      ' M' +
                      c.x +
                      ' ' +
                      c.y +
                      'L' +
                      e.x +
                      ' ' +
                      e.y
                    }
                  />
                );
              })}
            </g>
            <g className="map-depth" aria-hidden="true">
              {ordered.map((n) => (
                <g key={n.id} className={group}>
                  <path
                    d={'M' + n.foot.x + ' ' + n.foot.y + 'L' + n.x + ' ' + n.y}
                    strokeDasharray="3 5"
                  />
                  <ellipse
                    cx={n.foot.x}
                    cy={n.foot.y}
                    rx={n.id === selected ? 28 : 12}
                    ry={n.id === selected ? 14 : 6}
                  />
                </g>
              ))}
            </g>
            {edges.map((edge) => {
              const a = ordered.find((n) => n.id === edge.from),
                b = ordered.find((n) => n.id === edge.to);
              if (!a || !b) return null;
              const highlighted = selected === a.id || selected === b.id;
              const path =
                'M' +
                a.x +
                ' ' +
                a.y +
                ' Q' +
                ((a.x + b.x) / 2 - (b.y - a.y) * 0.11) +
                ' ' +
                ((a.y + b.y) / 2 + (b.x - a.x) * 0.11) +
                ' ' +
                b.x +
                ' ' +
                b.y;
              return (
                <g
                  key={edge.from + ':' + edge.to + ':' + edge.required}
                  className={'map-edge ' + group + (highlighted ? ' hot' : '')}
                  aria-hidden="true"
                >
                  <path d={path} strokeDasharray={edge.required ? undefined : '5 5'} />
                  {highlighted && <path d={path} className="lab-pulse" />}
                </g>
              );
            })}
            {ordered.map((n) => {
              const focused = n.id === selected;
              const size = clamp(n.scale, 0.8, 1.12) * (small ? 1.15 : 1.08);
              return (
                <g
                  key={n.id}
                  transform={'translate(' + n.x + ' ' + n.y + ') scale(' + size + ')'}
                  className={
                    'map-node ' +
                    group +
                    (n.done ? ' finished' : '') +
                    (focused ? ' focused' : '') +
                    (n.locked ? ' locked' : '') +
                    ' ' +
                    n.state
                  }
                  data-node={n.id}
                  onPointerEnter={() => {
                    if (!drag.current) setHover(n.label);
                  }}
                  onPointerLeave={() => setHover('')}
                  onFocus={() => setHover(n.label)}
                  onBlur={() => setHover('')}
                  role="button"
                  aria-pressed={focused}
                  tabIndex={0}
                  aria-label={n.name + ' · ' + n.label + ' · ' + tr(n.state)}
                  onClick={(e) => {
                    if (!e.detail) show(n.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      show(n.id);
                    }
                  }}
                >
                  <title>
                    {n.name} · {n.label}
                  </title>
                  <circle r="40" fill="transparent" />
                  <circle r={focused ? 81 : 47} fill="url(#map-core)" pointerEvents="none" />
                  {focused && (
                    <>
                      <circle r="38" stroke="currentColor" strokeDasharray="2 6" fill="none" />
                      <circle r="32" stroke="currentColor" strokeWidth="1.2" fill="none" />
                    </>
                  )}
                  <path
                    transform="translate(0 5)"
                    d={hex}
                    fill="var(--kep-bg)"
                    stroke="currentColor"
                    opacity=".76"
                  />
                  <path className="map-tile" d={hex} stroke="currentColor" strokeWidth="2" />
                  {n.done ? (
                    <path
                      d="m-8 0 5 6L9 -6"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      fill="none"
                    />
                  ) : n.locked ? (
                    <path
                      d="M-7 0h14v10H-7zM-4 0v-4a4 4 0 1 1 8 0v4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  ) : (
                    <text className="map-number" y="6">
                      {String(n.ticket ? n.id.split('-').pop() : n.index).padStart(2, '0')}
                    </text>
                  )}
                  <text className="map-label" y="57">
                    {n.name}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="lab-between map-footer">
            <small>{hover || tr(team ? 'teamMove' : 'move')}</small>
            <div className="lab-row">
              {(['smaller', 'center', 'bigger'] as const).map((k) => (
                <Tooltip title={tr(k)} key={k}>
                  <IconButton
                    aria-label={tr(k)}
                    size="small"
                    onClick={() =>
                      k === 'center' ? setView(initialView) : zoom(k === 'smaller' ? -0.1 : 0.1)
                    }
                  >
                    {k === 'smaller' ? '−' : <Glyph name={k === 'center' ? 'target' : 'plus'} />}
                  </IconButton>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
        <aside className={'map-info ' + group}>
          <div className="lab-between">
            <span className="lab-caption">
              <Glyph name={group} />
              {current.ticket?.key || tr('soloCaption')}
            </span>
            <Status state={current.state} />
          </div>
          {!stacked && selector}
          <h2>{current.label}</h2>
          <p>{tr((current.ticket?.kind || current.id) + 'Text')}</p>
          {current.ticket?.origin && <span className="lab-key">{current.ticket.origin}</span>}
          {!stacked && <div>{open}</div>}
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
                        {n.ticket && <small>{n.id} · </small>}
                        {n.label}
                      </span>
                      <Glyph name="arrow" size={15} />
                    </button>
                  ) : null;
                })}
              </section>
            ) : null,
          )}
        </aside>
      </div>
    </div>
  );
}
