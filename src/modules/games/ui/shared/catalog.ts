import { generatePath } from 'react-router';
import { resources } from 'app/routes/resources';
import type { GameId } from '../../domain';

export type GameCardData = {
  id: GameId;
  icon: string;
};

export const gamesCatalog: readonly GameCardData[] = [
  { id: 'keppy-world', icon: 'mdi:compass-outline' },
  { id: 'code-islands', icon: 'mdi:code-braces' },
  { id: 'bug-hunt', icon: 'mdi:bug-outline' },
  { id: 'logic-circuit', icon: 'mdi:source-branch' },
  { id: 'memory-grid', icon: 'mdi:grid' },
  { id: 'math-compare', icon: 'mdi:compare-horizontal' },
  { id: 'quick-math', icon: 'mdi:calculator-variant-outline' },
  { id: 'number-sequence', icon: 'mdi:ray-start-arrow' },
  { id: 'number-hunt', icon: 'mdi:gesture-tap' },
  { id: 'memory-matrix', icon: 'mdi:table-large' },
];

export const gamePreviewSrc = (id: GameId | 'world') =>
  `${import.meta.env.BASE_URL}games/covers/${id}.webp`;

export const gamePath = (id: GameId) => generatePath(resources.Game, { gameId: id });
