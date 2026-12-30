import { useRef, useState } from 'react';
import { IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { Glyph, Status, useLabels } from './common';

export type MapNode = {
  id: string;
  label: string;
  name: string;
  state: string;
  done: boolean;
  locked: boolean;
  number: string;
};
export type MapEdge = { from: string; to: string; required: boolean };

type SceneProps = {
  nodes: MapNode[];
  selected: string;
  edges: MapEdge[];
  team: boolean;
  show: (id: string) => void;
};

type Point = [number, number, number];
type Camera = { yaw: number; pitch: number; zoom: number };
const initialView: Camera = { yaw: -0.095, pitch: 0.21, zoom: 1 };

// Alternate the direction of each row so consecutive lessons stay adjacent.
function position(index: number, count: number, small: boolean): Point {
  const columns = small ? 2 : Math.ceil(count / 2);
  const rows = Math.ceil(count / columns);
  const row = Math.floor(index / columns);
  const length = Math.min(columns, count - row * columns);
  const offset = (index % columns) - (length - 1) / 2;
  const spacing = small ? 230 : columns === 4 ? 232 : columns === 3 ? 306 : 398;
  const x = offset * spacing * (row % 2 ? -1 : 1);
  const y = (row - (rows - 1) / 2) * (small ? 194 : 248) - 28;
  const depth = [32, -18, 12, -34, 22, -28, 34, -10];
  return [x, y, depth[index % depth.length]];
}

function project([x, y, z]: Point, { yaw, pitch, zoom }: Camera) {
  const u = x * Math.cos(yaw) - z * Math.sin(yaw);
  const v = x * Math.sin(yaw) + z * Math.cos(yaw);
  const depth = y * Math.sin(pitch) + v * Math.cos(pitch);
  const scale = (zoom * 2600) / (2600 - depth);
  return {
    x: 500 + u * scale,
    y: 293 + (y * Math.cos(pitch) - v * Math.sin(pitch)) * scale,
    depth,
    scale,
  };
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const hex = 'M0 -32 31 -16 31 16 0 32 -31 16 -31 -16Z';
const plane = Array.from({ length: 17 }, (_, i) => (i - 8) * 78);

type Anchor = { x: number; y: number };
// Spanning connections bow over siblings. Short connections stay close to the grid.
function connector(a: Anchor, b: Anchor) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const start = 'M' + a.x + ' ' + a.y;
  if (Math.abs(dy) < 90) {
    const lift = Math.abs(dx) > 375 ? 103 : 18;
    // Two smooth segments give SVG a midpoint for the direction marker.
    return (
      start +
      ' q' +
      [dx / 4, dy / 4 - lift / 2, dx / 2, dy / 2 - lift / 2].join(' ') +
      ' t' +
      [dx / 2, dy / 2 + lift / 2].join(' ')
    );
  }
  const bend = Math.abs(dx) < 110 ? (a.x < 500 ? -122 : 122) : 0;
  return (
    start +
    ' c' +
    [bend / 2, dy * 0.28, dx / 4 + bend * 0.75, dy * 0.39, dx / 2 + bend * 0.75, dy / 2].join(' ') +
    ' S' +
    [b.x + bend / 2, b.y - dy * 0.28, b.x, b.y].join(' ')
  );
}

export function MapScene({ nodes, selected, edges, team, show }: SceneProps) {
  const { tr } = useLabels();
  const [view, setView] = useState(initialView);
  const small = useMediaQuery('(max-width:650px)');
  const [hover, setHover] = useState('');
  const drag = useRef<{ x: number; y: number; id: number; start: Camera; target?: string } | null>(
    null,
  );
  const group = team ? 'team' : 'solo';

  const height = Math.ceil(nodes.length / 2) * 194 + 28;
  const ordered = nodes.map((node, index) => {
    const xyz = position(index, nodes.length, small);
    const point = project(xyz, view);
    const inset = small ? 118 : 378;
    const bottom = small ? height / 2 : 266;
    return {
      ...node,
      ...point,
      x: clamp(point.x, 500 - inset, 500 + inset),
      y: clamp(point.y, 293 - bottom + 60, 293 + bottom - 115),
    };
  });
  const zoom = (by: number) => setView((c) => ({ ...c, zoom: clamp(c.zoom + by, 0.8, 1.14) }));

  const legend = team
    ? ['complete', 'free', 'assigned', 'taken', ...(nodes.some((n) => n.locked) ? ['waiting'] : [])]
    : ['complete', 'unlocked', 'waiting'];

  return (
    <div className="map-scene">
      <div className="map-legend lab-row">
        {legend.map((k) => (
          <Status state={k} key={k} />
        ))}
      </div>
      <svg
        className="map-canvas"
        viewBox={small ? '258 ' + (293 - height / 2) + ' 484 ' + height : '0 27 1000 532'}
        aria-label={tr(group) + ' · ' + tr('mapShort')}
        role="group"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            start: view,
            id: e.pointerId,
            target:
              (e.target as Element).closest('[data-node]')?.getAttribute('data-node') || undefined,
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
          setHover('');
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
          <marker
            id="map-direction"
            viewBox="0 0 12 14"
            markerWidth="12"
            markerHeight="14"
            refX="6"
            refY="7"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d="M 2 1 L 10 7 L 2 13"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
          <radialGradient id="map-core">
            <stop stopColor="var(--accent)" stopOpacity=".38" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="map-bevel" x2="0" y2="1">
            <stop stopColor="white" stopOpacity=".14" />
            <stop offset="1" stopColor="black" stopOpacity=".12" />
          </linearGradient>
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

        {edges.map((edge) => {
          const a = ordered.find((n) => n.id === edge.from);
          const b = ordered.find((n) => n.id === edge.to);
          if (!a || !b) return null;
          const hot = a.id === selected || b.id === selected;
          const path = connector(a, b);
          return (
            <g
              key={edge.from + ':' + edge.to + ':' + edge.required}
              className={'map-edge' + (hot ? ' hot' : '')}
              aria-hidden="true"
            >
              <path
                d={path}
                markerMid={edge.required ? 'url(#map-direction)' : undefined}
                strokeDasharray={edge.required ? undefined : '6 7'}
              />
              {hot && <path d={path} className="lab-pulse" />}
            </g>
          );
        })}
        {ordered.map((n, i) => {
          const focused = n.id === selected;
          const size = clamp(n.scale, 0.86, 1.09);
          return (
            <g
              key={n.id}
              transform={'translate(' + n.x + ' ' + n.y + ')'}
              className={'map-node ' + n.state + (focused ? ' focused' : '')}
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
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const next =
                    (i + (e.key === 'ArrowRight' ? 1 : -1) + ordered.length) % ordered.length;
                  const targets =
                    e.currentTarget.ownerSVGElement?.querySelectorAll<SVGGElement>('[data-node]');
                  targets?.[next]?.focus();
                  show(ordered[next].id);
                }
              }}
            >
              <title>
                {n.name} · {n.label}
              </title>
              <g transform={'scale(' + size + ')'}>
                <circle r="52" fill="transparent" />
                {focused && (
                  <g className="map-halo">
                    <circle r="95" fill="url(#map-core)" pointerEvents="none" />
                    <path
                      d={hex}
                      transform="scale(1.48)"
                      stroke="currentColor"
                      fill="none"
                      strokeDasharray="1 4"
                    />
                    <path
                      d={hex}
                      transform="scale(1.28)"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="1.2"
                    />
                  </g>
                )}
                <path d={hex} transform="translate(0 9)" className="map-base" />
                <path d="M-31 16v9L0 41l31-16v-9L0 32z" className="map-rim" />
                <path d="M0 32v9" stroke="currentColor" />
                <path className="map-tile" d={hex} stroke="currentColor" strokeWidth="1.9" />
                <path d={hex} fill="url(#map-bevel)" />
                <text className="map-number" y="7">
                  {n.number}
                </text>
                {(n.done || n.locked || n.state === 'assigned') && (
                  <g transform="translate(27 -17)">
                    <circle r="13" fill="var(--kep-bg)" stroke="currentColor" strokeWidth="1.5" />
                    <g transform="translate(-8 -8)">
                      <Glyph name={n.done ? 'pass' : n.locked ? 'lock' : 'branch'} size={16} />
                    </g>
                  </g>
                )}
              </g>
              <foreignObject width="208" height="72" x="-104" y="50">
                <div className="map-label">{n.label}</div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
      <div className="lab-between map-footer">
        <small>{small ? tr('rotateMap') : hover || tr(team ? 'teamMove' : 'move')}</small>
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
  );
}
