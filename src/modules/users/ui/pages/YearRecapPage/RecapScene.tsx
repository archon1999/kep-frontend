import { useNewYear } from 'shared/components/new-year/newYearPreferences';
import { pixelNumberPath } from './pixelNumberPath';

const yearPath = pixelNumberPath(2026);

export default function RecapScene() {
  const { effect } = useNewYear();
  return (
    <div className="yr-art" aria-hidden="true">
      <svg viewBox="0 0 330 206" className="yr-night" data-motion={Boolean(effect)} fill="none">
        <defs>
          <linearGradient id="ny27-ice" x1="0%" y1="0%" x2="100%" y2="75%">
            <stop stopColor="var(--gold)" />
            <stop offset=".9" stopColor="var(--ice)" />
          </linearGradient>
          <path
            id="ny27-pine"
            d="M-2 0h4v6h4v5h4v4H6v3h5v4h4v5H8v3h5v4h4v5h4v4H2v7h-4v-7h-19v-4h4v-5h4v-4h5v-3h-7v-5h4v-4h5v-3h-4v-4h4V6h4Z"
          />
          <path id="ny27-twinkle" d="M-1-8H1V-3H3V-1H8V1H3V3H1V8H-1V3H-3V1H-8V-1H-3V-3H-1Z" />
        </defs>
        <g className="yr-comet">
          <path stroke="var(--ice)" strokeWidth="1.5" strokeDasharray="4 3" d="M45 -9 0 0" />
          <use href="#ny27-twinkle" fill="var(--gold)" transform="scale(.55)" />
        </g>
        <g opacity=".28" stroke="var(--ice)" strokeDasharray="1 6">
          <path d="M27 28H301M27 128H301M27 28V144M301 28V144" />
        </g>
        <g className="yr-stars" fill="var(--gold)">
          <use href="#ny27-twinkle" x="267" y="27" />
          <use href="#ny27-twinkle" x="27" y="127" />
        </g>
        <g className="yr-stars" fill="var(--ice)">
          <use href="#ny27-twinkle" x="65" y="38" />
          <use href="#ny27-twinkle" x="300" y="105" />
        </g>
        <path
          className="yr-year"
          d={yearPath}
          fill="url(#ny27-ice)"
          transform="translate(44 53) scale(10.5)"
          shapeRendering="crispEdges"
        />
        <g fill="var(--ice)" opacity=".12">
          <path d="M0 190 40 155 57 165 98 134 128 160 146 150 185 174 223 134 242 148 280 119 330 156V206H0Z" />
        </g>
        <g fill="var(--ice)" opacity=".22">
          <path d="M0 202 55 178 94 177 126 162 156 164 209 172 273 152 330 158V206H0Z" />
          <use href="#ny27-pine" transform="translate(86 147) scale(.7)" />
          <use href="#ny27-pine" transform="translate(116 156) scale(.4)" />
          <use href="#ny27-pine" transform="translate(255 136) scale(.6)" />
          <use href="#ny27-pine" transform="translate(314 124) scale(.85)" />
        </g>
        <g>
          <path d="M0 161 330 128" stroke="var(--ice)" strokeWidth="1.25" opacity=".7" />
          <path
            fill="var(--ice)"
            opacity=".7"
            d="M65 154h3v31h-3zm-4-1h11v3H61zm190-18h3v37h-3zm-4-1h11v3h-11z"
          />
          <g className="yr-gondola">
            <path d="M-6 0h12m-6 0v7" stroke="var(--ice)" strokeWidth="2" />
            <path d="M-9 6H9v3h3v12H9v3H-9v-3h-3V9h3z" fill="var(--gold)" />
            <path d="M-8 10h7v7h-7zm10 0h7v7H2z" fill="var(--paper)" />
            <path d="M-8 19h17v2H-8z" fill="var(--paper)" opacity=".32" />
          </g>
        </g>
        <g fill="var(--ice)" opacity=".48">
          <path d="M0 206 32 193 106 183 146 188 207 172 248 166 299 177 330 175V206Z" />
          <use href="#ny27-pine" transform="translate(182 156) scale(.5)" />
          <use href="#ny27-pine" transform="translate(215 146) scale(.58)" />
          <use href="#ny27-pine" transform="translate(285 131) scale(1)" />
        </g>
        <g className="yr-smoke" fill="var(--muted)">
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x="154"
              y="151"
              width="4"
              height="4"
              style={{ animationDelay: `-${i * 1.35}s` }}
            />
          ))}
        </g>
        <g fill="var(--gold)">
          <path d="M128 173h39v21h-39zM122 174l23-17 27 17h-50Z" />
          <path d="M153 156h5v12h-5z" />
          <path
            fill="var(--paper)"
            d="M142 167h5v5h-5zm-8 12h5v5h-5zm20 0h5v5h-5zm-11 1h7v11h-7z"
          />
          <path className="yr-window" fill="#fff2bb" d="M134 179h5v5h-5zm20 0h5v5h-5z" />
        </g>
        <g fill="var(--ice)">
          <use href="#ny27-pine" transform="translate(52 141) scale(1.2)" />
          <use href="#ny27-pine" transform="translate(32 172) scale(.65)" />
          <use href="#ny27-pine" transform="translate(306 151) scale(1.1)" />
          <use href="#ny27-pine" transform="translate(266 163) scale(.64)" />
          <path d="M0 206 44 190 101 194 136 189 161 189 198 196 237 184 286 181 330 193V206Z" />
        </g>
        <path fill="var(--paper)" opacity=".7" d="m147 189 17 7-10 4 17 6h19l-25-6 7-4-21-7Z" />
        {effect && (
          <g className="yr-snow">
            {Array.from({ length: 24 }, (_, i) => (
              <rect
                key={i}
                x={(73 * i + 11) % 322}
                y={(i * 103 + 7) % 192}
                width={(i % 3) + 1}
                height={(i % 3) + 1}
                fill={i % 4 ? 'var(--ice)' : 'var(--gold)'}
                style={{ animationDelay: `-${i * 1.31}s` }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
