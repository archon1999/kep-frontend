import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { Glyph, Status, type WorkProps, badge, useLabels } from './common';
import './map.css';

// World positions, not screen coordinates. The five milestones and three issue
// clusters share a perspective camera. Depth sorting keeps near controls clickable.
type Point = [number, number, number];
type Camera = { yaw: number; pitch: number; zoom: number };
const positions: Record<string, Point> = {
  solve: [-302, -40, 40],
  remember: [-394, -187, -15],
  mobile: [-151, -190, 50],
  development: [-376, 120, -36],
  production: [-206, 193, 36],
  'OLD-1': [-17, 1, 60],
  'OLD-2': [-100, 119, -85],
  'OLD-3': [37, 174, 22],
  'OLD-4': [268, -8, 5],
  'OLD-5': [398, -127, 23],
  'OLD-6': [407, 89, -40],
  'OLD-7': [278, 147, 32],
  'OLD-8': [151, 212, -15],
  'OLD-9': [225, -174, -35],
  'OLD-10': [36, -177, 55],
};
const initialView: Camera = { yaw: -0.095, pitch: 0.21, zoom: 1 };
const soloPlane: Record<string, Point> = {
  solve: [-340, 0, 35],
  remember: [-63, -176, 60],
  mobile: [-40, 12, -38],
  development: [45, 183, 55],
  production: [339, 90, -36],
};
const phone: Record<string, Point> = {
  solve: [0, -312, 22],
  remember: [-218, -305, -28],
  mobile: [210, -294, -9],
  development: [-202, -160, 30],
  production: [-218, -10, -12],
  'OLD-1': [0, -135, 38],
  'OLD-2': [-108, 41, -24],
  'OLD-3': [46, 1, 43],
  'OLD-4': [60, 157, 0],
  'OLD-5': [218, 164, 36],
  'OLD-6': [-70, 291, -10],
  'OLD-7': [86, 279, 27],
  'OLD-8': [227, 289, -16],
  'OLD-9': [207, 8, -10],
  'OLD-10': [210, -150, 5],
};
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
type Props = WorkProps & { initial: string; close: () => void };

export default function LessonMap({ data, go, initial, close }: Props) {
  const { tr } = useLabels(data);
  const [params, setParams] = useSearchParams();
  const select = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('node', id);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const stacked = useMediaQuery('(max-width:1050px)');
  const [view, setView] = useState(initialView);
  const [filter, setFilter] = useState('all');
  const small = useMediaQuery('(max-width:650px)');
  const [hover, setHover] = useState('');
  const drag = useRef<{ x: number; y: number; id: number; start: Camera; target?: string } | null>(
    null,
  );
  const keys = [...data.steps, ...data.tickets.map((t) => t.key)];
  const selected = keys.find((id) => id === params.get('node')) || initial;
  const module = data.modules?.find((m) => m.tasks.includes(selected));
  const path = module?.id !== 'launch' && module ? module : undefined;
  const mode = path ? 'solo' : filter;
  const widePath: Point[] = [
    [-356, -128, 32],
    [-130, -162, 0],
    [115, -133, -44],
    [344, -153, 15],
    [343, 112, -30],
    [118, 152, 25],
    [-129, 120, -18],
    [-352, 156, 38],
  ];
  const thinPath: Point[] = [
    [-158, -276, 0],
    [143, -272, 30],
    [147, -90, -40],
    [-142, -85, 0],
    [-146, 86, 21],
    [148, 99, -30],
    [143, 263, 33],
    [-146, 265, 0],
  ];
  const nodes = keys.map((id, i) => {
    const ticket = data.tickets.find((t) => t.key === id);
    const group: 'team' | 'solo' = ticket ? 'team' : 'solo';
    const label = tr(ticket?.kind || id);
    const locked = data.requires[id] && !data.completed.includes(data.requires[id]);
    const done = ticket ? ticket.done : data.completed.includes(id);
    const state = ticket ? badge(ticket) : done ? 'complete' : locked ? 'waiting' : 'unlocked';
    const extended = data.lessons?.[id];
    const name = ticket
      ? id
      : extended
        ? id.toUpperCase()
        : tr('s' + id[0].toUpperCase() + id.slice(1));
    const unitIndex = path?.tasks.indexOf(id) ?? -1;
    const point = positions[id] || [Math.cos(i) * 235, Math.sin(i) * 235, i * 7];
    const xyz: Point =
      unitIndex >= 0
        ? (small ? thinPath : widePath)[unitIndex] || point
        : filter === 'solo' && soloPlane[id]
          ? small
            ? [soloPlane[id][1], soloPlane[id][0] * 0.8, soloPlane[id][2]]
            : soloPlane[id]
          : filter === 'team' && ticket && phone[id]
            ? small
              ? [phone[id][0], (phone[id][1] - 70) * 1.27, phone[id][2]]
              : [(point[0] - 152) * 1.47, point[1], point[2]]
            : small
              ? phone[id] || point
              : point;
    const foot = project([xyz[0], xyz[1], -220], view);
    return {
      id,
      group,
      ticket,
      label,
      locked,
      done,
      state,
      name,
      foot,
      index: unitIndex >= 0 ? unitIndex + 1 : i + 1,
      ...project(xyz, view),
    };
  });
  const current = nodes.find((n) => n.id === selected) || nodes[0];
  const edges = [
    ...Object.entries(data.requires).map(([to, from]) => ({ from, to, required: true })),
    ...data.related.map(([from, to]) => ({ from, to, required: false })),
  ];
  const near = edges
    .filter((e) => e.from === selected || e.to === selected)
    .map((e) => (e.from === selected ? e.to : e.from));
  const show = (id: string) => {
    select(id);
    if (data.lessons?.[id] || path) setView(initialView);
    if (filter !== 'all' && nodes.find((n) => n.id === id)?.group !== filter) setFilter('all');
  };
  const zoom = (by: number) => setView((c) => ({ ...c, zoom: clamp(c.zoom + by, 0.64, 1.65) }));
  const ordered = nodes
    .filter((n) =>
      path
        ? path.tasks.includes(n.id)
        : !data.lessons?.[n.id] && (filter === 'all' || n.group === filter),
    )
    .sort((a, b) => a.depth - b.depth);
  const from = data.requires[current.id];
  const connections = near
    .filter((k) => k !== from)
    .sort((a, b) => Number(!!data.lessons?.[a]) - Number(!!data.lessons?.[b]));
  const selector = (
    <select
      className="lab-select"
      aria-label={tr('graphNav')}
      value={selected}
      onChange={(e) => show(e.target.value)}
    >
      {nodes
        .filter((n) => n.ticket || (module ? module.tasks.includes(n.id) : !data.lessons?.[n.id]))
        .map((n) => (
          <option value={n.id} key={n.id}>
            {(n.ticket ? n.id + ' · ' : '') + n.label}
          </option>
        ))}
    </select>
  );
  const open = (
    <Button
      variant="contained"
      onClick={() => go(current.group, selected)}
      endIcon={<Glyph name="arrow" />}
    >
      {tr(current.done ? 'results' : 'viewTask')}
    </Button>
  );
  return (
    <div className="lab-map">
      <header className="lab-between lab-map-head">
        <div className="lab-row">
          <button className="lab-plain lab-back" aria-label={tr('close')} onClick={close}>
            <Glyph name="arrow" />
          </button>
          <h2>{tr('map')}</h2>
        </div>
        <div className="lab-switch">
          {['all', 'solo', 'team'].map((f) => (
            <button
              className="lab-plain"
              aria-pressed={mode === f}
              key={f}
              onClick={() => {
                setFilter(f);
                setView(initialView);
                if (f === 'all' && path) select(data.steps[0]);
                if (f !== 'all' && f !== current.group)
                  select(nodes.find((n) => n.group === f)!.id);
              }}
            >
              {tr(f === 'all' ? 'coreMap' : f + 'Caption')}
            </button>
          ))}
        </div>
      </header>
      {data.modules && (
        <div className="map-subnav lab-between">
          <label className="lab-row">
            <Glyph name="layers" />
            {tr('modules')}
          </label>
          <select
            aria-label={tr('modules')}
            className="lab-select"
            value={module?.id || 'team'}
            onChange={(e) => {
              const chosen = data.modules?.find((m) => m.id === e.target.value);
              setView(initialView);
              setFilter(chosen ? 'solo' : 'team');
              if (chosen) {
                select(
                  chosen.tasks.find(
                    (k) =>
                      !data.completed.includes(k) &&
                      (!data.requires[k] || data.completed.includes(data.requires[k])),
                  ) ||
                    chosen.tasks.find((k) => !data.completed.includes(k)) ||
                    chosen.tasks[0],
                );
              } else select(data.tickets.find((t) => !t.done)?.key || data.tickets[0].key);
            }}
          >
            {data.modules.map((m, i) => (
              <option key={m.id} value={m.id}>
                {String(i + 1).padStart(2, '0')} · {m.title} ·{' '}
                {m.tasks.filter((id) => data.completed.includes(id)).length}/{m.tasks.length}
              </option>
            ))}
            <option value="team">
              {tr('team')} · {data.tickets.filter((t) => t.done).length}/{data.tickets.length}
            </option>
          </select>
          <span>
            {data.completed.length} / {data.steps.length} {tr('steps')}
          </span>
        </div>
      )}
      <div className="lab-rule" />
      <div className="map-layout">
        {stacked && (
          <div className={'map-quick ' + current.group}>
            {selector}
            <div className="lab-between">
              <Status state={current.state} />
              {open}
            </div>
          </div>
        )}
        <div className="map-scene">
          <div className="map-legend lab-row">
            {['complete', 'unlocked', 'waiting'].map((k) => (
              <Status state={k} key={k} />
            ))}
          </div>
          <svg
            className="map-canvas"
            viewBox={small ? '170 -87 660 760' : '0 0 1000 600'}
            aria-label={tr('map')}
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
                yaw: p.start.yaw + dx * 0.006,
                pitch:
                  e.pointerType === 'touch'
                    ? p.start.pitch
                    : clamp(p.start.pitch + dy * 0.006, -1.23, 1.23),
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
                <g key={n.id} className={n.group}>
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
                  key={edge.from + edge.to}
                  className={'map-edge ' + a.group + (highlighted ? ' hot' : '')}
                  aria-hidden="true"
                >
                  <path d={path} strokeDasharray={edge.required ? undefined : '5 5'} />
                  {highlighted && <path d={path} className="lab-pulse" />}
                </g>
              );
            })}
            {ordered.map((n) => {
              const focused = n.id === selected;
              const size = clamp(n.scale, 0.8, 1.16) * (small ? 1.26 : 1.07);
              return (
                <g
                  key={n.id}
                  transform={'translate(' + n.x + ' ' + n.y + ') scale(' + size + ')'}
                  className={
                    'map-node ' +
                    n.group +
                    (n.done ? ' finished' : '') +
                    (focused ? ' focused' : '') +
                    (n.locked ? ' locked' : '')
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
                  aria-label={n.label}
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
                  <title>{n.label}</title>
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
                      {String(n.ticket ? n.id.slice(4) : n.index).padStart(2, '0')}
                    </text>
                  )}
                  <text className="map-label" y="56">
                    {n.name}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="lab-between map-footer">
            <small>{hover || tr('move')}</small>
            <div className="lab-row">
              {(['smaller', 'center', 'bigger'] as const).map((k) => (
                <Tooltip title={tr(k)} key={k}>
                  <IconButton
                    aria-label={tr(k)}
                    size="small"
                    onClick={() =>
                      k === 'center' ? setView(initialView) : zoom(k === 'smaller' ? -0.14 : 0.14)
                    }
                  >
                    {k === 'smaller' ? '−' : <Glyph name={k === 'center' ? 'target' : 'plus'} />}
                  </IconButton>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
        <aside className={'map-info ' + current.group}>
          <div className="lab-between">
            <span className="lab-caption">
              <Glyph name={current.group} />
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
                <h3>{tr(title)}</h3>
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
