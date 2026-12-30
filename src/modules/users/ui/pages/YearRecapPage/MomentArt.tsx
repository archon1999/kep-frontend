export default function MomentArt({ kind }: { kind: 'solve' | 'contest' }) {
  return (
    <svg className="yr-moment-art" viewBox="0 0 108 72" fill="currentColor" aria-hidden="true">
      <path opacity=".22" d="M6 63h96v2H6zm13 5h12v2H19zm63 0h9v2h-9z" />
      <g className="yr-sparks">
        <path d="M8 24h3v4h4v3h-4v4H8v-4H4v-3h4zm85-11h3v4h4v3h-4v4h-3v-4h-4v-3h4z" />
        <path fill="var(--gold)" d="M87 46h3v3h-3zM20 10h3v3h-3zm74 44h4v4h-4z" />
      </g>
      {kind === 'solve' ? (
        <>
          <path opacity=".24" d="M39 54h30v8H39zM22 15h63v37H22z" />
          <path d="M21 12h65v4H21zM18 16h4v32h-4zm67 0h4v32h-4zM21 48h65v5H21zm11 12h44v4H32z" />
          <path fill="var(--paper)" d="M25 19h57v26H25z" />
          <path fill="var(--muted)" d="M29 23h4v3h-4zm5 4h4v3h-4zm-5 4h4v3h-4zm10 2h7v2h-7z" />
          <path
            className="yr-check"
            stroke="var(--green)"
            strokeWidth="4"
            fill="none"
            pathLength="1"
            d="m51 32 8 8L75 24"
          />
          <path fill="var(--gold)" d="M77 49h4v2h-4z" />
        </>
      ) : (
        <>
          <path fill="var(--ice)" opacity=".38" d="M15 63V49h19v14zm59 0V54h19v9z" />
          <path d="M37 64V47h34v17H37z" />
          <path fill="var(--paper)" d="M50 52h3v-2h3v9h3v2h-9v-2h3v-5h-3z" />
          <g className="yr-cup">
            <path d="M35 5h38v5h-3v14h-4v6h-5v4h-4v6h8v4H43v-4h8v-6h-4v-4h-5v-6h-4V10h-3Z" />
            <path
              d="M38 12H27v9h4v4h7v3h5m27-16h11v9h-4v4h-7v3h-5"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
            />
            <path
              fill="var(--paper)"
              opacity=".65"
              d="M43 11h4v11h-4zm10 2h3v4h4v3h-4v4h-3v-4h-4v-3h4z"
            />
          </g>
        </>
      )}
    </svg>
  );
}
