// One set of coordinates for the animated skyline and the PNG preview.
type Layer = { path: string; tone: 'ice' | 'gold' | 'paper'; opacity: number; burst?: number };
const dot = (x: number, y: number, w: number, h = w) =>
  `M${Math.round(x)} ${Math.round(y)}h${w}v${h}h-${w}Z`;
const row = (length: number, fn: (index: number) => string) =>
  Array.from({ length }, (_, i) => fn(i)).join('');

function firework(x: number, y: number, radius: number, burst: number): Layer {
  return {
    burst,
    tone: burst === 1 ? 'ice' : 'gold',
    opacity: 1,
    path:
      row(16, (i) => {
        const angle = (Math.PI * 2 * i) / 16;
        const r = i % 2 ? radius * 0.72 : radius;
        return row(4, (j) => {
          const step = 0.39 + j * 0.2;
          return dot(
            x + Math.cos(angle) * r * step,
            y + Math.sin(angle) * r * step + j * j * 0.48,
            j === 3 ? 4 : 2,
          );
        });
      }) +
      dot(x - 6, y - 1, 14, 3) +
      dot(x - 1, y - 6, 3, 14),
  };
}

const roofs = [
  184, 168, 182, 156, 169, 132, 119, 155, 173, 149, 177, 154, 171, 167, 180, 160, 174, 166, 146,
  127, 166, 151, 160, 180, 151, 177, 156, 163, 136, 154, 175, 164,
];
const blocks = roofs.map((y, i) => dot(i * 20, y, 19, 228 - y)).join('');
const windows = roofs
  .map((y, i) =>
    row(9, (j) =>
      (i * 5 + j * 3) % 7 < 3
        ? dot(4 + i * 20 + (j % 3) * 5, y + 5 + Math.floor(j / 3) * 8, 2, 4)
        : '',
    ),
  )
  .join('');
const pines = row(47, (i) => {
  const x = i * 14;
  const y = 188 + ((i * 23) % 27) - (i < 6 || i > 39 ? 18 : 0);
  return row(7, (j) => dot(x - 2 * j, y + 6 * j, 4 + j * 4, 7));
});

export const skylineArt: Layer[] = [
  {
    tone: 'ice',
    opacity: 0.6,
    path: row(85, (i) => dot(9 + ((i * 139) % 620), 8 + ((i * i * 71) % 159), i % 4 ? 1 : 2)),
  },
  firework(150, 57, 47, 0),
  firework(507, 68, 63, 1),
  firework(382, 84, 31, 2),
  {
    tone: 'ice',
    opacity: 0.12,
    path: 'M0 113l70 33 90-45 58 26 77-36 67 45 72-24 82 32 65-46 59 20v114H0Z',
  },
  { tone: 'ice', opacity: 0.32, path: blocks },
  { tone: 'paper', opacity: 0.5, path: row(47, (i) => dot(i * 14, 169 + ((i * 31) % 32), 14, 70)) },
  { tone: 'gold', opacity: 0.9, path: windows },
  {
    tone: 'ice',
    opacity: 0.88,
    path: 'M288 201h8l22-88h-6v-7h-7V94h9V77h5V65h3V24h3v41h3v12h5v17h9v12h-7v7h-6l22 88h8v5h-16l-18-74v71h-4v-71l-18 74h-15Z',
  },
  { tone: 'paper', opacity: 1, path: 'M308 97h31v6h-31zM318 80h11v12h-11z' },
  {
    tone: 'gold',
    opacity: 1,
    path: row(6, (i) => dot(310 + i * 5, 98, 3, 4)) + dot(321, 18, 5) + dot(322, 52, 3),
  },
  {
    tone: 'ice',
    opacity: 0.63,
    path: 'M210 198v-34h7v-10h9v-14h3v14h9v10h7v34zM61 202v-41h10v-21h8v-14h4v14h8v21h7v41z',
  },
  { tone: 'paper', opacity: 1, path: pines + 'M0 191l126 24 101-12 110 13 142-18 161-6v40H0Z' },
  {
    tone: 'ice',
    opacity: 0.72,
    path: 'M0 192l108 24 39-2 78 8-77-2-42 1L0 202zm640-5-107 19-87 5-47 11 72-9 72-2 97-17z',
  },
];
