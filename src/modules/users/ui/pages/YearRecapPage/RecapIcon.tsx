const strokes = {
  attempts: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  activeDays: 'M5 4h14v2h2v14H3V6h2zM7 2v5m10-5v5M3 9h18M8 14l3 3 5-5',
  contests: 'M6 3h12v6a6 6 0 0 1-12 0zm0 2H2v3q0 4 5 4m11-7h4v3q0 4-5 4m-5 3v5m-5 1h10',
  streak: 'M13 2 5 12h6l-1 10 9-13h-6z',
  solve: 'M21 10v8h-3v3H6v-3H3V6h3V3h10M8 11l4 4L22 4',
  peak: 'M2 20 11 7l4 6 2-3 6 10zM11 7V2h6v3h-6M8 12l3 2 2-2',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  arrow: 'M5 19 19 5M6 5h13v13',
  back: 'M20 12H4m7-7-7 7 7 7',
  first: 'M5 22V3h9l1 3h6v10h-9l-1-3H5',
  share: 'M12 15V2M6 8l6-6 6 6M4 13v8h16v-8',
  close: 'M5 5l14 14M5 19 19 5',
  link: 'M10 13a5 5 0 0 0 7 .1l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.1l-3 3a5 5 0 0 0 7 7l2-2',
  download: 'M12 2v13m-5-5 5 5 5-5M4 14v7h16v-7',
};

export default function RecapIcon({ name }: { name: keyof typeof strokes }) {
  return (
    <svg
      className="yr-icon"
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d={strokes[name]}
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
