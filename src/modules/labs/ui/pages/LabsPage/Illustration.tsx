import { useId } from 'react';

// The KEP mark sits on an exploded processor, on the same oblique grid as the copper traces.
const tile =
  'M-116 -6 -10 -62 Q0 -67 10 -62 L116 -6 Q127 0 116 6 L10 62 Q0 67 -10 62 L-116 6 Q-127 0 -116 -6Z';
const traces = [
  'M-54 0 -174 -64 -258 -64 -322 -98',
  'M-72 0 -165 -50 -287 -50 -340 -78',
  'M-74 14 -209 -58 -209 -100',
  'M-45 35 -140 -16 -263 -16 -367 -71',
  'M-85 24 -148 -9 -250 -9 -302 -37 -363 -37',
  'M-50 80 -150 26 -288 26 -363 66',
  'M-30 98 -156 33 -240 33 -285 57 -360 57',
  'M-20 112 -152 42 -185 42 -281 93 -350 93',
  'M-98 92 -165 56 -224 88 -312 135',
  'M-192 -119 -164 -104 -164 -86 -60 -30',
  'M-124 -123 -151 -109 -151 -91 -38 -31',
  'M-278 3 -329 3 -360 -13',
  'M-234 -78 -261 -92 -315 -92',
  'M-28 33 -28 95 -100 133',
  'M-43 31 -43 94 -109 129',
  'M-60 40 -60 94 -121 126',
  'M-170 7 -217 7 -243 20 -326 20',
];
const pins = Array.from({ length: 13 }, (_, i) => i + 1);
export default function Illustration() {
  const id = 'kep-circuit-' + useId().replace(/:/g, '');
  const paint = (key: string) => 'url(#' + id + key + ')';
  return (
    <svg className="lab-circuit" aria-hidden="true" viewBox="0 0 740 260" fill="none">
      <defs>
        <linearGradient id={id + 'metal'} x1="0" y1="0.2" x2="1" y2="0.7">
          <stop stopColor="var(--kep-logo-sand)" />
          <stop offset=".45" stopColor="var(--kep-logo-mid)" />
          <stop offset="1" stopColor="var(--kep-logo-ice)" />
        </linearGradient>
        <linearGradient id={id + 'glass'} x1="0" y1="0" x2=".76" y2="1">
          <stop stopColor="#41525b" />
          <stop offset=".48" stopColor="#202e37" />
          <stop offset="1" stopColor="#111d29" />
        </linearGradient>
        <linearGradient id={id + 'side'} x1="0" y1=".3" x2="1" y2=".3">
          <stop stopColor="#354852" />
          <stop offset=".47" stopColor="#18232d" />
          <stop offset=".5" stopColor="#394751" />
          <stop offset=".53" stopColor="#111e27" />
          <stop offset="1" stopColor="#233845" />
        </linearGradient>
        <pattern id={id + 'lattice'} width="44" height="23.4" patternUnits="userSpaceOnUse">
          <path
            d="M0 0 44 23.4 M44 0 0 23.4"
            stroke="var(--kep-logo-ice)"
            strokeWidth=".65"
            opacity=".18"
          />
          <path d="M21 11.7h2" stroke="var(--kep-text)" strokeWidth="1.5" opacity=".36" />
        </pattern>
        <radialGradient id={id + 'mist'}>
          <stop stopColor="var(--kep-logo-ice)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--kep-bg)" stopOpacity="0" />
        </radialGradient>
        <filter id={id + 'glow'} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect width="740" height="260" fill={paint('lattice')} />
      <ellipse cx="375" cy="142" rx="328" ry="142" fill={paint('mist')} />
      <g transform="translate(376 127)" strokeLinejoin="round">
        {[-1, 1].map((sign) => (
          <g
            transform={'scale(' + sign + ' 1)'}
            key={sign}
            stroke={sign > 0 ? 'var(--kep-logo-sand)' : 'var(--kep-logo-ice)'}
          >
            {traces.map((line, i) => (
              <path
                d={line}
                key={line}
                opacity={i % 3 === 1 ? 0.55 : 0.28}
                strokeWidth={i % 3 === 0 ? 1.5 : 1}
              />
            ))}
            {[1, 3, 6, 9, 13].map((i) => (
              <path
                key={i}
                d={traces[i]}
                className="lab-pulse"
                style={{ animationDelay: -(i * 2.3 + sign) + 's' }}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            ))}
            {[
              [164, -50],
              [287, -50],
              [261, -92],
              [140, -16],
              [302, -37],
              [250, -9],
              [288, 26],
              [185, 42],
              [240, 33],
              [165, 56],
              [281, 93],
              [164, -86],
              [151, -109],
              [329, 3],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle
                  cx={-x}
                  cy={y}
                  r={i % 3 === 0 ? 3.3 : 2.15}
                  fill="var(--kep-bg)"
                  strokeWidth="1.3"
                />
                {i % 3 === 0 && <circle cx={-x} cy={y} r="1.1" fill="currentColor" stroke="none" />}
              </g>
            ))}
            {[
              [102, -90],
              [310, 78],
              [100, 103],
              [255, -32],
            ].map(([x, y], i) => (
              <path key={i} d={'M' + (-x - 4) + ' ' + y + 'h8m-4 -4v8'} strokeWidth="1.2" />
            ))}
          </g>
        ))}
        <g transform="translate(0 28)">
          <path
            d={tile}
            transform="scale(1.26)"
            stroke={paint('metal')}
            opacity=".36"
            strokeDasharray="3 5"
          />
          <path
            d={tile}
            transform="scale(1.1)"
            stroke={paint('metal')}
            strokeWidth="2"
            opacity=".36"
          />
          {[-1, 1].map((dir) => (
            <g key={dir} transform={'scale(' + dir + ' 1)'}>
              {pins.map((i) => (
                <g key={i} transform={'translate(' + (-112 + i * 8) + ' ' + (i * 4.25 + 1) + ')'}>
                  <path
                    d="M2 -6l-18 9v4l-9 5 4 2 10-5v-4l16-8Z"
                    stroke="#536d73"
                    strokeWidth=".7"
                    fill={i % 4 === 0 ? '#f6d596' : '#839f9e'}
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
        {[18, -2, -22].map((y, i) => (
          <g key={y} transform={'translate(0 ' + y + ')'}>
            <path
              d="M-121.5 0v10q0 3 6 6L-10 72q10 5 20 0l106-56q5.5-3 5.5-6V0"
              fill={paint('side')}
              stroke="#74949c"
              strokeWidth=".85"
            />
            <path
              d={tile}
              transform="translate(0 11)"
              stroke={paint('metal')}
              strokeWidth={i === 1 ? 2 : 1.3}
              opacity={i === 0 ? 0.5 : 1}
            />
            {i === 1 && (
              <path
                d={tile}
                transform="translate(0 11)"
                stroke={paint('metal')}
                strokeWidth="5"
                filter={paint('glow')}
              />
            )}
            <path d={tile} fill={paint('glass')} stroke={paint('metal')} strokeWidth="1.2" />
            <path
              d={tile}
              transform="scale(.92)"
              stroke={paint('metal')}
              strokeWidth=".8"
              opacity=".55"
            />
            {i !== 0 &&
              [-1, 1].map((dir) => (
                <g key={dir} transform={'scale(' + dir + ' 1)'}>
                  {pins.map((j) => (
                    <path
                      key={j}
                      d={'M' + (18 + j * 6.55) + ' ' + (57 - j * 3.5) + 'v5'}
                      stroke={j % 4 === i ? '#c2e5df' : '#708b93'}
                      strokeWidth="2"
                    />
                  ))}
                </g>
              ))}
          </g>
        ))}
        <g transform="translate(0 -25)">
          <path
            d={tile}
            transform="scale(.74)"
            stroke="#a7dcd6"
            opacity=".25"
            strokeDasharray="2 3"
          />
          <path d={tile} transform="scale(.7)" fill="#111c26" opacity=".4" />
          <image
            href="/logo.svg"
            x="-56"
            y="-37"
            width="112"
            height="74"
            preserveAspectRatio="none"
            opacity=".65"
            filter={paint('glow')}
          />
          <image
            href="/logo.svg"
            x="-56"
            y="-38"
            width="112"
            height="74"
            preserveAspectRatio="none"
          />
        </g>
        {[-1, 1].map((dir) => (
          <g key={dir} transform={'translate(' + 199 * dir + ' ' + (dir < 0 ? 6 : -9) + ')'}>
            <path d={tile} transform="scale(.45)" stroke={paint('metal')} opacity=".56" />
            <path
              d={tile}
              transform="translate(0 -4) scale(.36)"
              stroke={paint('metal')}
              fill="#203540"
              strokeWidth="3"
            />
            <path
              d={tile}
              transform="translate(0 -10) scale(.36)"
              stroke={paint('metal')}
              fill={paint('glass')}
              strokeWidth="3"
            />
            <g
              transform="translate(0 -11) scale(1 .8)"
              stroke={dir < 0 ? '#f1d3a1' : '#a7ece5'}
              strokeLinecap="round"
              strokeWidth="2.4"
            >
              {dir < 0 ? (
                <path d="M-8 -6 -16 0 -8 6 M8 -6 16 0 8 6 M3 -10 -3 10" />
              ) : (
                <>
                  <path d="M-8 8v-15m0 13q0-5 10-5t9-8" />
                  <circle cx="-8" cy="9" r="3" />
                  <circle cx="-8" cy="-9" r="3" />
                  <circle cx="11" cy="-8" r="3" />
                </>
              )}
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
