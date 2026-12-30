import { useId } from 'react';
import { Glyph } from './common';
import './studio.css';

type HeadingProps = {
  task: string;
  team: boolean;
  kind: string;
  title: string;
  description: string;
  moduleId: string;
  tags: string[];
  done: boolean;
  locked: boolean;
};

type IllustrationProps = Omit<HeadingProps, 'title' | 'description' | 'tags'>;

function instrument({ task, team, kind, moduleId }: IllustrationProps) {
  if (['mobile', 'layout'].includes(kind)) return 'phone';
  if (
    team &&
    (kind.startsWith('upload') || ['format', 'size', 'emptyFile', 'removeUpload'].includes(kind))
  )
    return 'archive';
  if (team) return 'search';
  if (kind === 'test' || moduleId === 'qa') return 'test';
  if (moduleId === 'git') return 'branch';
  if (moduleId === 'auth') return 'shield';
  if (task === 'remember' || ['sql', 'api'].includes(moduleId)) return 'database';
  if (moduleId === 'deploy' || ['development', 'production'].includes(task)) return 'deploy';
  if (kind === 'docs') return 'document';
  return 'code';
}

const symbols = {
  shield: 'M0-13l11 4v8q0 9-11 14Q-11 8-11-1v-8zM-5-1l4 4 6-7',
  document: 'M-10-13H3l7 7v19h-20zM3-13v7h7M-5-1H5M-5 5H2',
  phone: 'M-8-13h16v26H-8zM-2 9h4M-8-8H8',
  archive: 'M-13-5h26v17h-26zM-14-5v-6h28v6M-3 1h6',
  search: 'M7-3a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l8 8',
  test: 'M-12-6l3 3 6-7M-12 6l3 3 6-7M2-6h10M2 6h10',
  branch:
    'M-9-6v13m0-3q0-5 9-5t9-5M-6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M-6-9a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12-9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  database: 'M-11-8a11 4 0 1 1 22 0a11 4 0 1 1-22 0v16a11 4 0 0 0 22 0V-8M-11 0a11 4 0 0 0 22 0',
  deploy: 'M0 6v-18M-8-4l8-8 8 8M-12 5v7h24V5',
  code: 'M-8-6l-6 6 6 6M8-6l6 6-6 6M3-11l-6 22',
};

// The editor, the floating tool and the socket share a 2:1 projection.
export function Workbench(props: IllustrationProps) {
  const id = useId();
  const metal = 'url(#' + id + '-edge)';
  const glass = 'url(#' + id + '-face)';
  const accent = props.team ? '#f6d6a1' : '#a4e4ea';
  const secondary = props.team ? '#a4e4ea' : '#f6d6a1';
  return (
    <svg
      className="lab-workbench"
      viewBox="0 0 224 164"
      fill="none"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={id + '-edge'}>
          <stop stopColor="#eac695" />
          <stop offset=".45" stopColor="#fff1ce" />
          <stop offset="1" stopColor="#7eddec" />
        </linearGradient>
        <linearGradient id={id + '-face'} x2=".8" y2="1">
          <stop stopColor="#405460" />
          <stop offset=".55" stopColor="#1d303c" />
          <stop offset="1" stopColor="#101c29" />
        </linearGradient>
      </defs>
      <g stroke="var(--accent)" strokeWidth=".8" opacity=".42">
        <path
          d="M4 92l130-65 86 43M4 104l138-69 78 39M29 142l172-86M56 154l162-81M16 78l159 79M24 62l165 82M82 19l136 68"
          strokeDasharray="2 4"
        />
        <path d="M4 68h15l58 29M9 81h12l43 21M217 114h-23l-80-40M216 121h-28l-69-35M154 9h8m-4-4v8M22 122h8m-4-4v8M179 141h8m-4-4v8" />
        <circle cx="19" cy="68" r="2.5" />
        <circle cx="194" cy="114" r="2.5" />
      </g>
      <path
        d="M28 116l120-60 60 30-120 60z"
        transform="translate(0 11)"
        stroke="var(--accent)"
        strokeDasharray="3 4"
        opacity=".5"
      />
      <path d="M30 114v7l58 29 116-58v-7" fill={glass} stroke={metal} />
      <path d="M30 114l116-58 58 29-116 58z" fill={glass} stroke={metal} />
      <path d="M46 114l100-50 42 21-100 50z" stroke={metal} opacity=".42" />
      {Array.from({ length: 8 }, (_, i) => (
        <path d={'M' + (43 + i * 5) + ' ' + (123 + i * 2.5) + 'v4'} key={i} stroke={secondary} />
      ))}
      <g transform="matrix(1 -.5 0 1 52 53)">
        <rect
          x="-8"
          y="-7"
          width="98"
          height="68"
          rx="5"
          stroke={metal}
          opacity=".42"
          fill={glass}
        />
        <rect x="-3" y="-2" width="98" height="68" rx="5" fill="#536573" stroke={metal} />
        <rect width="98" height="68" rx="5" fill={glass} stroke={metal} strokeWidth="1.5" />
        <path d="M0 13h98M19 13v55" stroke={accent} opacity=".48" />
        {[8, 14, 20].map((x) => (
          <circle key={x} cx={x} cy="7" r="1.6" fill={x === 8 ? secondary : accent} />
        ))}
        <path
          d="M8 22h4M8 30h4M8 38h4M8 46h4M8 54h4"
          stroke={accent}
          opacity=".6"
          strokeWidth="2"
        />
        <path
          d="M29 23h15m6 0h26M36 31h21M43 39h19m7 0h11M36 47h14M29 55h8"
          stroke={accent}
          strokeWidth="3"
        />
        <path d="M29 23h15M64 31h9M44 39h9M57 47h21" stroke={secondary} strokeWidth="3" />
      </g>
      <g transform="matrix(1 -.5 0 1 148 85)">
        <rect x="-26" y="-25" width="46" height="46" rx="6" fill="#44606d" stroke={metal} />
        <rect
          x="-23"
          y="-23"
          width="46"
          height="46"
          rx="6"
          fill={glass}
          stroke={metal}
          strokeWidth="1.5"
        />
        <path d={symbols[instrument(props)]} stroke={accent} strokeWidth="2.6" />
      </g>
      <g transform="matrix(1 -.5 0 1 90 118)">
        <rect x="-15" y="-12" width="29" height="21" rx="3" stroke={metal} fill={glass} />
        <g color={props.done ? '#8ee9c1' : secondary} transform="translate(-8 -9)">
          <Glyph name={props.done ? 'pass' : props.locked ? 'lock' : 'arrow'} size={15} />
        </g>
      </g>
    </svg>
  );
}

export default function StudioHeading(props: HeadingProps) {
  return (
    <div className="lab-studio">
      <h2>{props.title}</h2>
      <Workbench {...props} />
      <p className="lab-description">{props.description}</p>
      {props.tags.length > 0 && (
        <ul className="lab-tech">
          {props.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
