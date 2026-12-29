import { useId } from 'react';

export default function Illustration({ team }: { team: boolean }) {
  const id = useId().replace(/:/g, '');
  const color = team ? '#17dbbf' : '#49b3ff';
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 490 195"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + 'a'} x1="0" x2="1" y1="0" y2="0.8">
          <stop stopColor={team ? '#12394a' : '#123585'} />
          <stop offset="1" stopColor={team ? '#087c76' : '#236ee9'} />
        </linearGradient>
        <pattern id={id + 'b'} width="23" height="23" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.15" fill="white" opacity=".22" />
        </pattern>
      </defs>
      <rect width="490" height="195" fill={'url(#' + id + 'a)'} />
      <rect width="490" height="195" fill={'url(#' + id + 'b)'} />
      {[210, 171, 132].map((r) => (
        <circle key={r} cx="257" cy="98" r={r} stroke={color} strokeOpacity=".24" />
      ))}
      <g transform="translate(120 28)">
        <rect x="7" y="9" width="247" height="146" rx="13" fill="#061938" opacity=".24" />
        <rect
          width="247"
          height="142"
          rx="13"
          fill="#0d223f"
          stroke="#ffffff"
          strokeOpacity=".52"
        />
        <path d="M0 26h247" stroke="#fff" opacity=".22" />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={15 + i * 10}
            cy="13.5"
            r="2.6"
            fill={['#fd9077', '#fcda81', '#54e5c6'][i]}
          />
        ))}
        <rect x="97" y="10" width="53" height="6" rx="3" fill="#325079" />
        {team ? (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={'translate(' + (13 + 75 * i) + ' 38)'}>
                <rect width="43" height="5" rx="2.5" fill={['#769bbc', '#ffce75', '#46e0bf'][i]} />
                {[0, 1].map((j) => (
                  <g
                    key={j}
                    transform={'translate(0 ' + (14 + j * 39) + ')'}
                    opacity={i === 1 && j === 0 ? 0.22 : 1}
                  >
                    <rect width="68" height="33" fill="#264462" rx="5" />
                    <rect x="7" y="8" width={j ? 37 : 48} height="4" rx="2" fill="#aac7de" />
                    <rect x="7" y="20" width="15" height="5" rx="2" fill={color} />
                    <circle cx="55" cy="22" r="5" fill={i === 2 ? '#f7c372' : '#829cf1'} />
                  </g>
                ))}
              </g>
            ))}
            <g transform="translate(81 52) rotate(-8)">
              <rect width="93" height="48" rx="7" fill="#efffff" />
              <rect x="10" y="10" width="57" height="6" rx="3" fill="#355477" />
              <rect x="10" y="28" width="22" height="8" rx="4" fill="#0ab794" />
              <circle cx="76" cy="33" r="7" fill="#f2b660" />
            </g>
            <path
              d="M142 78l4 29 7-8 8 12 6-4-8-12 11-2Z"
              fill="#fff"
              stroke="#0d2844"
              strokeWidth="2"
            />
          </g>
        ) : (
          <g>
            <rect x="13" y="38" width="96" height="91" rx="6" fill="#173967" />
            <path
              d="M24 55h53m-53 11h71m-71 10h35"
              stroke="#83aff8"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect x="22" y="95" width="74" height="23" fill="#2f73e8" rx="5" />
            <path d="M45 107h28" stroke="white" strokeWidth="4" strokeLinecap="round" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i} transform={'translate(126 ' + (47 + i * 14) + ')'}>
                <circle r="2.5" fill="#48648c" />
                <path
                  d={'M' + (i % 3 === 0 ? 11 : 19) + ' 0h' + [25, 37, 24, 55, 18, 41][i]}
                  stroke={['#46bbfb', '#7ce2da', '#ffcf78'][i % 3]}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d={'M' + [45, 65, 51, 75, 47, 69][i] + ' 0h' + [31, 16, 22, 17, 26, 20][i]}
                  stroke="#859ecc"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>
        )}
      </g>
      <g transform="translate(350 127) rotate(7)">
        <rect x="-25" y="-23" width="57" height="55" rx="16" fill="#041c36" opacity=".3" />
        <rect x="-28" y="-28" width="56" height="56" rx="15" fill={team ? '#ffd47c' : '#52e7bb'} />
        {team ? (
          <g stroke="#7a4a15" strokeWidth="3.5" strokeLinecap="round">
            <path d="M-9 -8v17M-8 6q17 0 17-13" />
            {[
              [-9, -11],
              [-9, 11],
              [9, -10],
            ].map(([x, y]) => (
              <circle key={x + ',' + y} cx={x} cy={y} r="3.5" fill="#ffd47c" />
            ))}
          </g>
        ) : (
          <path
            d="M-12 0l8 9L13 -9"
            stroke="#0e4052"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
      <g transform="translate(107 64) rotate(-9)">
        <rect x="-24" y="-21" width="48" height="42" rx="10" fill="#f1faff" />
        <path
          d={team ? 'M-10 -8h20m-20 8h15m-15 8h11' : 'M-7 -6l-7 6 7 6m14 -12 7 6-7 6m-4 -15-6 18'}
          stroke={team ? '#008c84' : '#2765cd'}
          strokeWidth="3.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
